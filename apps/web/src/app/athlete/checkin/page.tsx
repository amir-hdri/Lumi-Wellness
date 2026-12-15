"use client";

import { QRCodeSVG } from "qrcode.react";
import { useState, useEffect, useMemo } from "react";
import { LogIn, LogOut, Timer } from "lucide-react";
import { formatDate, formatElapsedClock, formatPersianNumber, formatWorkoutMinutes, parseApiDate } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiErrorMessage } from "@/components/auth/auth-helpers";
import { useCheckIns, useCheckIn, useCheckOut, useCheckOutAt, useBranches, useMemberQrCode } from "@/hooks/use-api";
import { toast } from "sonner";
import { Input } from "@/components/ui/Input";
import { Loading, ErrorDisplay, EmptyState } from "@/components/ui/DataState";
import { PageShell, PageHeader, MicroLabelFa, SectionTitle } from "@/components/twilight/Page";
import { TwilightCard, CtaButton } from "@/components/twilight/controls";
import { soundEngine } from "@/services/soundEngine";

/** Formats a Date as a `datetime-local` value in the device's local timezone. */
function toLocalInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function CheckinPage() {
  const { user } = useAuth();
  const athleteId = user?.id;
  const { data, isLoading, isError, error } = useCheckIns(athleteId);
  const { data: branchesData } = useBranches();
  const checkInMutation = useCheckIn();
  const checkOutMutation = useCheckOut();
  const checkOutAtMutation = useCheckOutAt();

  const [currentTime, setCurrentTime] = useState(new Date());
  const qr = useMemberQrCode(!!athleteId);
  const pass = qr.data?.data;
  const validCode = pass && +parseApiDate(pass.expiresAt) > +currentTime ? pass.code : null;
  const [correctionTime, setCorrectionTime] = useState("");
  const [correctionError, setCorrectionError] = useState<string | null>(null);
  const branches: { id: string; name: string }[] = useMemo(() => {
    const d = branchesData as unknown;
    if (d && typeof d === "object" && "data" in (d as Record<string, unknown>)) return ((d as { data: { id: string; name: string }[] }).data) || [];
    if (Array.isArray(d)) return d as { id: string; name: string }[];
    return [];
  }, [branchesData]);

  const recentCheckins = useMemo(() => {
    const raw = (data as unknown as { data?: unknown })?.data;
    return Array.isArray(raw) ? raw as { id: string; checkInTime: string; checkOutTime?: string | null; durationMinutes?: number }[] : [];
  }, [data]);
  const openCheckin = useMemo(
    () => recentCheckins.find((c) => !c.checkOutTime),
    [recentCheckins]
  );
  const checkedIn = !!openCheckin;
  // API datetimes are naive UTC strings; `new Date()` would read them as local
  // time and shift the entry by the device's offset.
  const checkinTime = openCheckin
    ? parseApiDate(openCheckin.checkInTime).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })
    : null;
  const statusMessage = checkedIn
    ? `جلسه از ساعت ${checkinTime} در حال انجام است`
    : "جلسه بازی وجود ندارد — آماده ثبت ورود";

  // Live workout clock: the running session's elapsed time, and today's total
  // (closed sessions plus the one in progress). Both tick once a second with
  // `currentTime`, so the timer moves on its own instead of only after a
  // refetch.
  const elapsed = openCheckin ? formatElapsedClock(openCheckin.checkInTime, currentTime) : null;
  const todayMinutes = useMemo(
    () =>
      recentCheckins.reduce((total, checkin) => {
        const start = parseApiDate(checkin.checkInTime);
        if (start.toDateString() !== currentTime.toDateString()) return total;
        const end = checkin.checkOutTime ? parseApiDate(checkin.checkOutTime) : currentTime;
        return total + Math.max(0, (end.getTime() - start.getTime()) / 60_000);
      }, 0),
    [recentCheckins, currentTime]
  );

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Single-branch product: the athlete's own branch, or the gym's only branch.
  const effectiveBranchId = user?.branchId || branches[0]?.id || "";
  const effectiveBranchName = branches.find((b) => b.id === effectiveBranchId)?.name || user?.branchName || "";

  const todayPersian = formatDate(new Date(), { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const fullName = `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim();

  const handleCheckin = () => {
    if (!checkedIn) {
      if (!athleteId || !effectiveBranchId) {
        toast.error("شعبه شما مشخص نیست؛ با پذیرش باشگاه تماس بگیرید");
        return;
      }
      soundEngine.playBell(528);
      checkInMutation.mutate(
        { userId: athleteId, branchId: effectiveBranchId },
        {
          onSuccess: () => toast.success("ورود شما با موفقیت ثبت شد"),
          onError: (e) => toast.error(apiErrorMessage(e, "ثبت ورود ناموفق بود")),
        }
      );
    } else {
      const targetId = openCheckin?.id;
      if (!targetId) return;
      soundEngine.playBell(440);
      checkOutMutation.mutate(targetId, {
        onSuccess: () => {
          toast.success("جلسه با موفقیت به پایان رسید");
          setCorrectionTime("");
          setCorrectionError(null);
        },
        onError: (e) => toast.error(apiErrorMessage(e, "ثبت خروج ناموفق بود")),
      });
    }
  };

  const handleCorrection = () => {
    const targetId = openCheckin?.id;
    if (!targetId) return;
    setCorrectionError(null);
    if (!correctionTime) {
      setCorrectionError("ساعت پایان را وارد کنید");
      return;
    }
    const picked = new Date(correctionTime);
    if (Number.isNaN(picked.getTime())) {
      setCorrectionError("زمان واردشده معتبر نیست");
      return;
    }
    if (picked.getTime() <= parseApiDate(openCheckin.checkInTime).getTime()) {
      setCorrectionError("ساعت پایان باید بعد از ساعت ورود باشد");
      return;
    }
    if (picked.getTime() > Date.now()) {
      setCorrectionError("ساعت پایان نمی‌تواند در آینده باشد");
      return;
    }
    checkOutAtMutation.mutate(
      { id: targetId, checkOutTime: picked.toISOString() },
      {
        onSuccess: () => {
          toast.success("ساعت پایان جلسه اصلاح شد");
          setCorrectionTime("");
        },
        onError: (e) => toast.error(apiErrorMessage(e, "اصلاح ساعت پایان ناموفق بود")),
      }
    );
  };

  if (isLoading) return <Loading />;
  if (isError) return <ErrorDisplay message={(error as Error)?.message} />;

  return (
    <PageShell className="mx-auto max-w-xl">
      <PageHeader
        title="چک‌این و ورود به باشگاه"
        subtitle="ثبت ورود خودکار با اسکن QR و مدیریت زمان تمرین"
      />

      {/* Digital pass card */}
      <div className="relative flex flex-col items-center gap-4 overflow-hidden rounded-[26px] border border-border bg-card p-6 shadow-2xl">
        <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-primary/5 blur-2xl" />

        <div className="flex w-full items-center justify-between text-xs">
          <MicroLabelFa className="text-primary">کارت عضویت دیجیتال</MicroLabelFa>
          <span className="rounded-full border border-blush/40 bg-blush/10 px-2.5 py-0.5 text-[10px] font-semibold text-blush">
            {checkedIn ? "جلسه در حال انجام" : "آماده ثبت"}
          </span>
        </div>

        <div className="my-2 flex min-h-48 min-w-48 items-center justify-center rounded-2xl border border-border bg-card p-3">
          {validCode ? (
            <QRCodeSVG value={validCode} size={160} level="M" marginSize={4} title="کد موقت عضویت" />
          ) : qr.isFetching ? (
            <span className="text-sm text-muted-foreground">در حال دریافت کد…</span>
          ) : (
            <button type="button" className="min-h-11 text-sm text-primary underline underline-offset-4" onClick={() => void qr.refetch()}>دریافت کد تازه</button>
          )}
        </div>
        <p className="text-center text-xs text-muted-foreground">کد موقت را در پذیرش نمایش دهید؛ پس از انقضا خودکار تازه می‌شود.</p>
        <div className="text-center">
          <h2 className="text-sm font-semibold text-foreground">{fullName || "ورزشکار"}</h2>
          <p className="mt-0.5 font-sans text-[11px] text-muted-foreground">
            {effectiveBranchName || todayPersian}
          </p>
        </div>

        <CtaButton
          variant={checkedIn ? "outline" : "cream"}
          onClick={handleCheckin}
          disabled={checkInMutation.isPending || checkOutMutation.isPending || (!checkedIn && !effectiveBranchId)}
        >
          {checkedIn ? (
            <>
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
              <span>پایان جلسه</span>
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" strokeWidth={1.75} />
              <span>ثبت ورود</span>
            </>
          )}
        </CtaButton>
        <div role="status" aria-live="polite" className="text-center text-xs text-muted-foreground">
          {checkInMutation.isPending
            ? "در حال ثبت ورود…"
            : checkOutMutation.isPending
              ? "در حال پایان جلسه…"
              : statusMessage}
        </div>
        {(checkInMutation.isError || checkOutMutation.isError) && (
          <p className="text-center text-sm text-destructive">
            {(checkInMutation.error as Error)?.message || (checkOutMutation.error as Error)?.message || "خطایی رخ داد"}
          </p>
        )}
      </div>

      {/* Session timer box */}
      <TwilightCard className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blush/30 bg-blush/10 text-blush">
            <Timer className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <span className="text-xs font-semibold text-foreground">
              {checkedIn ? "مدت این جلسه" : "جمع حضور امروز"}
            </span>
            <p className="text-[10px] text-muted-foreground">
              {checkedIn && checkinTime ? `ورود: ${checkinTime}` : todayPersian}
            </p>
          </div>
        </div>
        <span
          dir="ltr"
          role="timer"
          aria-label={checkedIn ? "مدت جلسهٔ در حال انجام" : "جمع حضور امروز"}
          className="font-sans text-xl font-bold tabular-nums text-blush"
        >
          {checkedIn && elapsed ? formatPersianNumber(elapsed) : formatWorkoutMinutes(todayMinutes)}
        </span>
      </TwilightCard>

      {/* Checkout-time correction for the open session */}
      {openCheckin && (
        <TwilightCard className="flex flex-col gap-3">
          <div>
            <MicroLabelFa>اصلاح ساعت پایان جلسه باز</MicroLabelFa>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              اگر خروج را فراموش کرده‌اید ثبت کنید، ساعت واقعی پایان را وارد کنید
            </p>
          </div>
          {/* overflow-x-auto: Chromium sizes a native datetime control from a
              locale-format minimum that can exceed a narrow card; keep that
              overflow inside the card as a swipe instead of an escape. */}
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1 overflow-x-auto">
              <Input
                type="datetime-local"
                label="ساعت پایان"
                value={correctionTime}
                min={toLocalInputValue(parseApiDate(openCheckin.checkInTime))}
                max={toLocalInputValue(new Date())}
                onChange={(e) => {
                  setCorrectionTime(e.target.value);
                  setCorrectionError(null);
                }}
                error={correctionError ?? undefined}
                className="min-h-11"
              />
            </div>
            <CtaButton
              variant="outline"
              onClick={handleCorrection}
              disabled={checkOutAtMutation.isPending}
              className="min-h-11 sm:w-auto sm:shrink-0"
            >
              {checkOutAtMutation.isPending ? "در حال ثبت…" : "ثبت اصلاح"}
            </CtaButton>
          </div>
        </TwilightCard>
      )}

      {/* Recent checkins */}
      <div className="flex flex-col gap-3">
        <SectionTitle>تاریخچه چک‌این‌های اخیر</SectionTitle>
        {recentCheckins.length === 0 ? (
          <EmptyState title="هیچ چک‌اینی ثبت نشده" description="هنوز ورودی ثبت نکرده‌اید" />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[11px] text-muted-foreground">
                    <th scope="col" className="whitespace-nowrap py-3 pr-4 text-right font-medium">تاریخ</th>
                    <th scope="col" className="whitespace-nowrap py-3 text-right font-medium">ورود</th>
                    <th scope="col" className="whitespace-nowrap py-3 text-right font-medium">خروج</th>
                    <th scope="col" className="whitespace-nowrap py-3 pl-4 text-right font-medium">مدت زمان</th>
                  </tr>
                </thead>
                <tbody>
                  {recentCheckins.map((checkin) => (
                    <tr key={checkin.id} className="border-t border-border transition-colors hover:bg-secondary">
                      <td className="whitespace-nowrap py-2.5 pr-4 text-foreground">{formatDate(checkin.checkInTime)}</td>
                      <td className="whitespace-nowrap py-2.5 tabular-nums text-muted-foreground">{parseApiDate(checkin.checkInTime).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })}</td>
                      <td className="whitespace-nowrap py-2.5 tabular-nums text-muted-foreground">{checkin.checkOutTime ? parseApiDate(checkin.checkOutTime).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                      <td className="whitespace-nowrap py-2.5 pl-4 tabular-nums text-muted-foreground">{checkin.durationMinutes != null ? formatPersianNumber(`${Math.floor(checkin.durationMinutes / 60)}:${String(checkin.durationMinutes % 60).padStart(2, "0")}`) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
