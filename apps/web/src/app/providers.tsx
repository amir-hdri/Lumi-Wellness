"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, ReactNode, lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import { useTheme } from "next-themes";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "sonner";
import { RouteTitle } from "@/components/layout/RouteTitle";

// Devtools are dev-only: keep them out of the production chunk graph.
const ReactQueryDevtools =
  process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_SHOW_DEVTOOLS !== "true"
    ? () => null
    : lazy(() =>
        import("@tanstack/react-query-devtools").then((m) => ({ default: m.ReactQueryDevtools }))
      );

function ThemedToaster() {
  // Sonner ships a light-styled default stylesheet that outranks the Tailwind
  // classes passed below (equal specificity; sonner's stylesheet is injected
  // last). Without an explicit theme the toast stays white in the dark theme;
  // passing the resolved theme flips sonner's built-in dark palette instead.
  // It lives inside <ThemeProvider>, so useTheme sees the real value.
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      theme={resolvedTheme === "light" ? "light" : "dark"}
      dir="rtl"
      position="bottom-center"
      expand
      visibleToasts={5}
      toastOptions={{
        classNames: {
          toast:
            "rounded-2xl border border-border bg-popover/95 text-foreground shadow-2xl shadow-scrim/50 backdrop-blur-md",
          description: "text-muted-foreground",
          actionButton: "bg-primary-solid text-primary-foreground",
          cancelButton: "bg-muted text-foreground",
          closeButton: "text-muted-foreground",
        },
      }}
    />
  );
}

export function Providers({ children, nonce }: Readonly<{ children: ReactNode; nonce?: string }>) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            gcTime: 5 * 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange nonce={nonce}>
      {/* Reduced-motion users get no transform/layout animation from any
          framer-motion component (WCAG 2.3.3); CSS is covered by globals.css. */}
      <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
          <AuthProvider>{children}</AuthProvider>
          <RouteTitle />
          <ThemedToaster />
          <Suspense fallback={null}>
            <ReactQueryDevtools initialIsOpen={false} />
          </Suspense>
        </QueryClientProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
