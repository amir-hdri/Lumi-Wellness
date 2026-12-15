"use client";

import { Menu, Bell } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { useNotifications } from "@/hooks/use-api";
import { Avatar, AvatarFallback } from "@/components/ui/Avatar";
import { LumiLogo } from "@/components/ui/LumiLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { formatPersianNumber } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";

interface HeaderProps {
  onMenuToggle?: () => void;
}

/**
 * Twilight portal header: cream dot + wordmark, hairline bottom border, bell
 * with real unread badge, theme toggle, avatar menu.
 */
export function Header({ onMenuToggle }: HeaderProps) {
  const { user, logout } = useAuth();
  const { data: notificationsData } = useNotifications(user?.id);

  const fullName = `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() || user?.email || "کاربر";
  const initials = `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}` || "ک";
  const adminPortal = user?.role === "admin" || user?.role === "receptionist";
  const notifications =
    notificationsData && !Array.isArray(notificationsData) ? (notificationsData.data ?? []) : [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const notificationHref =
    adminPortal
      ? "/admin/notifications"
      : user?.role === "coach"
        ? "/coach/messages"
        : "/athlete/notifications";
  const profileHref =
    adminPortal ? "/admin/profile" : user?.role === "coach" ? "/coach/profile" : "/athlete/profile";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur-xl pt-[env(safe-area-inset-top)]">
      <div className="flex h-14 items-center justify-between px-4 md:px-7 lg:px-10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuToggle}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-secondary text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
            aria-label="باز کردن منو"
            aria-controls="portal-sidebar"
          >
            <Menu className="h-[20px] w-[20px]" strokeWidth={1.75} />
          </button>
          <LumiLogo
            variant="auto"
            size="xs"
            showSubtitle={false}
            ariaLabel="Lumi Wellness"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggle className="h-11 w-11 rounded-xl" />
          <Link
            href={notificationHref}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-secondary text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`اعلان‌ها${unreadCount > 0 ? `، ${unreadCount} خوانده‌نشده` : ""}`}
          >
            <Bell className="h-[20px] w-[20px]" strokeWidth={1.75} />
            {unreadCount > 0 && (
              <span className="absolute -left-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 font-sans text-[10px] font-bold leading-none text-primary-foreground shadow-[0_2px_8px_color-mix(in_srgb,var(--color-primary)_50%,transparent)]">
                {unreadCount > 99 ? "۹۹+" : formatPersianNumber(unreadCount)}
              </span>
            )}
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label={`منوی حساب ${fullName}`} className="flex min-h-11 min-w-11 items-center gap-2 rounded-xl border border-border bg-secondary p-1 pe-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Avatar className="h-8 w-8 ring-1 ring-border">
                  <AvatarFallback className="bg-gradient-to-br from-secondary to-card font-serif text-xs font-bold text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-[120px] truncate font-sans text-sm font-medium text-foreground md:block">
                  {fullName}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 border-border bg-popover text-foreground">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-foreground">{fullName}</span>
                  <span className="text-xs text-muted-foreground">{user?.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-border" />
              <DropdownMenuItem asChild className="focus:bg-secondary focus:text-foreground">
                <Link href={profileHref}>پروفایل</Link>
              </DropdownMenuItem>
              {user?.role === "admin" && (
                <DropdownMenuItem asChild className="focus:bg-secondary focus:text-foreground">
                  <Link href="/admin/settings">تنظیمات</Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator className="bg-border" />
              <DropdownMenuItem
                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                onClick={logout}
              >
                خروج از همه دستگاه‌ها
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
