"use client";

import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { USE_MOCK, mockService } from "@/hooks/api-source";
import type { User, UserRole } from "@/lib/types";
import { httpStatusOf, isValidStoredUser } from "./auth-helpers";

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  nationalId?: string;
  branchId?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<User>;
  register: (data: RegisterData) => Promise<User>;
  logout: () => Promise<boolean>;
  updateUser: (user: Partial<User>) => void;
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const USER_KEY = "auth_user";
type StoreKind = "local" | "session";
const storeKinds = ["local", "session"] as const;

function storeFor(kind: StoreKind) {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function readStored() {
  for (const kind of storeKinds) {
    try {
      const store = storeFor(kind);
      const user = JSON.parse(store?.getItem(USER_KEY) || "null") as User | null;
      if (isValidStoredUser(user)) return { user, kind };
    } catch { /* Storage may be disabled or corrupt. */ }
  }
  return null;
}

export function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const userRef = useRef<User | null>(null);
  const storeRef = useRef<StoreKind>("session");
  const generation = useRef(0);
  const closing = useRef<Promise<boolean> | null>(null);

  const applyUser = useCallback((next: User | null, kind = storeRef.current) => {
    if (userRef.current?.id !== next?.id) queryClient.clear();
    userRef.current = next;
    storeRef.current = kind;
    setUser(next);
    for (const storageKind of storeKinds) {
      try {
        const store = storeFor(storageKind);
        store?.removeItem("auth_tokens"); // Discard pre-cookie browser credentials.
        if (next && storageKind === kind) {
          // This is only a rendering hint, never authentication. Keep sensitive
          // identity/contact data out of persistent browser storage.
          const { id, role, firstName, lastName, branchId, status } = next;
          store?.setItem(USER_KEY, JSON.stringify(USE_MOCK ? next : { id, role, firstName, lastName, branchId, status }));
        } else {
          store?.removeItem(USER_KEY);
        }
      } catch { /* The current page works without storage. */ }
    }
  }, [queryClient]);

  useEffect(() => {
    let disposed = false;
    const current = generation.current;
    const cached = readStored();
    for (const kind of storeKinds) {
      try { storeFor(kind)?.removeItem("auth_tokens"); } catch { /* Storage is optional. */ }
    }
    void Promise.resolve().then(async () => {
      if (disposed || current !== generation.current) return;
      if (cached) {
        applyUser(cached.user, cached.kind);
        setIsLoading(false); // Start page queries in parallel with profile revalidation.
      }
      if (!USE_MOCK && (cached || /^\/(athlete|admin|coach)(\/|$)/.test(window.location.pathname))) {
        const response = await api.getProfile();
        if (!disposed && current === generation.current && isValidStoredUser(response.data)) {
          applyUser(response.data, cached?.kind);
        }
      }
    }).catch((error: unknown) => {
      if (!disposed && current === generation.current && [401, 403].includes(httpStatusOf(error) ?? 0)) applyUser(null);
    }).finally(() => {
      if (!disposed && current === generation.current) setIsLoading(false);
    });
    return () => { disposed = true; };
  }, [applyUser]);

  const login = useCallback(async (email: string, password: string, rememberMe = false) => {
    generation.current++;
    await closing.current;
    const response = USE_MOCK ? await mockService.login(email, password) : await api.login({ email, password, rememberMe });
    if (!response.success || !response.data) throw new Error(response.error || "ورود ناموفق بود");
    applyUser(response.data.user, rememberMe ? "local" : "session");
    setIsLoading(false);
    return response.data.user;
  }, [applyUser]);

  const register = useCallback(async (data: RegisterData) => {
    generation.current++;
    await closing.current;
    const response = USE_MOCK ? await mockService.register(data) : await api.register(data);
    if (!response.success || !response.data) throw new Error(response.error || "ثبت‌نام ناموفق بود");
    applyUser(response.data.user, "local");
    setIsLoading(false);
    return response.data.user;
  }, [applyUser]);

  const logout = useCallback(() => {
    if (closing.current) return closing.current;
    generation.current++;
    closing.current = (async () => {
      try {
        if (!USE_MOCK) await api.logout();
        applyUser(null);
        setIsLoading(false);
        return true;
      } catch {
        toast.error("خروج انجام نشد؛ اتصال را بررسی و دوباره تلاش کنید");
        return false;
      }
    })().finally(() => { closing.current = null; });
    return closing.current;
  }, [applyUser]);

  const updateUser = useCallback((fields: Partial<User>) => {
    if (userRef.current) {
      generation.current++;
      applyUser({ ...userRef.current, ...fields });
    }
  }, [applyUser]);
  const hasRole = useCallback((roles: UserRole[]) => !!user && roles.includes(user.role), [user]);
  const value = useMemo(() => ({ user, isLoading, isAuthenticated: !!user, login, register, logout, updateUser, hasRole }),
    [user, isLoading, login, register, logout, updateUser, hasRole]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}