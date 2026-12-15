"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Sheet } from "@/components/ui/Sheet";
import { formatPersianNumber, formatDate, getInitials } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import { PASSWORD_HINT } from "@/components/auth/auth-helpers";
import { useAthleteDashboard, useBranches, useCheckIns } from "@/hooks/use-api";
import { useProfileForm } from "@/hooks/use-profile-form";
import { Loading, ErrorDisplay } from "@/components/ui/DataState";
import { PageShell, PageHeader, SectionTitle } from "@/components/twilight/Page";
import { CtaButton } from "@/components/twilight/controls";
import { User, Mail, Phone, CheckCircle2, Sparkles, CalendarDays, Clock, Lock, Pencil } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();
  const form = useProfileForm();
  const [editOpen, setEditOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const athleteId = user?.id;
  const { data: dashData, isLoading: dashLoading } = useAthleteDashboard(athleteId);
  const { data: checkinsData } = useCheckIns(athleteId);
  const { data: branchesData } = useBranches();
  const branchList: { id: string; name: string }[] = (() => {
    const d = branchesData as unknown;
    if (d && typeof d === "object" && "data" in (d as Record<string, unknown>))
      return (d as { data: { id: string; name: string }[] }).data || [];
    if (Array.isArray(d)) return d as { id: string; name: string }[];
    return [];
  })();
  const branchName =
    user?.branchName || branchList.find((b) => b.id === user?.branchId)?.name;

  if (!user) return <ErrorDisplay message="کاربری یافت نشد — لطفا دوباره وارد شوید." />;
  if (dashLoading) return <Loading />;

  const dashboard = dashData?.data;
  const membership = dashboard?.membership;
  const stats = dashboard?.stats;
  // Contact details come from the profile query, not the small cached copy in
  // the auth context — that one deliberately keeps the email and phone out of
  // browser storage, so reading `user.email` here showed blanks on a reload.
  const contactEmail = form.profile.email || user.email;
  const contactPhone = form.profile.phone || user.phone;
  const fullName = `${user.firstName} ${user.lastName}`.trim() || contactEmail;
  const totalSessions = stats?.totalSessions ?? ((checkinsData as unknown as { data?: unknown[] })?.data?.length ?? 0);
  const completedSessions = stats?.completedSessions ?? (((checkinsData as unknown as { data?: unknown[] })?.data as { checkOutTime?: string | null }[] | undefined)?.filter((c)=>c.checkOutTime)?.length ?? 0);

  const statsRow = [
    { value: formatPersianNumber(totalSessions), label: "کل جلسات" },
    { value: formatPersianNumber(completedSessions), label: "جلسات انجام شده" },
    { value: membership ? formatPersianNumber(membership.sessionsRemaining ?? 0) : "—", label: "جلسات باقی‌مانده" },
  ];

  return (
    <PageShell>
      <PageHeader
        title="پروفایل"
        subtitle="اطلاعات شخصی شما"
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="me-1.5 h-4 w-4" strokeWidth={1.75} />
              ویرایش
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/athlete/membership">مشاهده عضویت</Link>
            </Button>
          </div>
        }
      />

      {/* Profile header — reference avatar pattern */}
      <div className="flex flex-col items-center pt-2">
        <div className="relative">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-gradient-to-br from-secondary to-card shadow-xl">
            <span className="font-serif text-2xl font-bold text-primary">{getInitials(fullName)}</span>
          </div>
          <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
            <Sparkles className="h-3.5 w-3.5 fill-current" />
          </div>
        </div>
        <h2 className="mt-3.5 font-serif text-2xl font-normal tracking-tight text-foreground">{fullName}</h2>
        <Badge className="mt-2" variant="secondary">{user.role === "athlete" ? "ورزشکار" : user.role}</Badge>
        <p className="mt-2 text-xs text-muted-foreground">
          <span dir="ltr">{contactEmail}</span> · {contactPhone || "بدون تلفن"}
        </p>
        {user.branchId && <p className="mt-1 text-xs text-muted-foreground">شعبه: {branchName || user.branchId}</p>}
      </div>

      {/* Stats row with dividers */}
      <div className="flex items-center justify-around border-y border-border px-2 py-3">
        {statsRow.map((s, i) => (
          <div key={s.label} className="flex items-center">
            {i > 0 && <div className="h-7 w-[1px] bg-border mx-4" />}
            <div className="flex flex-col items-center">
              <span className="font-sans text-xl font-medium tabular-nums text-foreground">{s.value}</span>
              <span className="mt-0.5 text-[10px] font-semibold text-muted-foreground">{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Membership card */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-lg shadow-scrim/20">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blush/30 bg-blush/10 text-blush">
            <Sparkles className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">{membership?.plan?.name || "بدون اشتراک فعال"}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {membership
                ? `اعتبار تا ${formatDate(membership.endDate)} · ${formatPersianNumber(membership.sessionsRemaining ?? 0)} جلسه باقی‌مانده`
                : "اشتراک فعالی ثبت نشده است."}
            </p>
          </div>
        </div>
        {/* Nested interactive elements (Link > button) break keyboard/SR
            semantics — a single button navigating programmatically. */}
        <CtaButton asChild><Link href="/athlete/membership">مدیریت و تمدید اشتراک باشگاه</Link></CtaButton>
      </div>

      {/* Personal info — settings list pattern */}
      <div className="flex flex-col gap-3">
        <SectionTitle>اطلاعات شخصی</SectionTitle>
        <div className="overflow-hidden rounded-2xl border border-border bg-card divide-y divide-border">
          <ProfileRow icon={<User className="h-4 w-4" strokeWidth={1.75} />} label="نام" value={user.firstName} />
          <ProfileRow icon={<User className="h-4 w-4" strokeWidth={1.75} />} label="نام خانوادگی" value={user.lastName} />
          <ProfileRow icon={<Mail className="h-4 w-4" strokeWidth={1.75} />} label="ایمیل">
            <span className="break-all text-left text-sm text-foreground" dir="ltr">{contactEmail}</span>
          </ProfileRow>
          <ProfileRow icon={<Phone className="h-4 w-4" strokeWidth={1.75} />} label="تلفن">
            <span className="text-sm text-foreground" dir="ltr">{contactPhone || "—"}</span>
          </ProfileRow>
          <ProfileRow icon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />} label="وضعیت">
            <Badge variant={user.status === "active" ? "success" : "secondary"}>
              {user.status === "active" ? "فعال" : user.status === "inactive" ? "غیرفعال" : user.status === "suspended" ? "تعلیق شده" : user.status === "pending" ? "در انتظار تأیید" : user.status}
            </Badge>
          </ProfileRow>
        </div>
      </div>

      {/* Security — the athlete's own password. The API has allowed
          `POST /auth/change-password` for every role since the account
          endpoints landed; this page was the one place it was not offered. */}
      <div className="flex flex-col gap-3">
        <SectionTitle>امنیت حساب</SectionTitle>
        <div className="overflow-hidden rounded-2xl border border-border bg-card divide-y divide-border">
          <button
            type="button"
            onClick={() => setSecurityOpen(true)}
            className="ring-focus flex w-full items-center justify-between px-4 py-3.5 text-start transition-colors hover:bg-secondary"
          >
            <span className="flex items-center gap-3">
              <Lock className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />
              <span className="text-xs font-medium text-foreground">تغییر رمز عبور</span>
            </span>
            <span className="text-xs text-muted-foreground">برای امنیت بیشتر، رمز را دوره‌ای عوض کنید</span>
          </button>
        </div>
      </div>

      {/* Membership details — settings list pattern */}
      <div className="flex flex-col gap-3">
        <SectionTitle>اشتراک</SectionTitle>
        <div className="overflow-hidden rounded-2xl border border-border bg-card divide-y divide-border">
          {!membership ? (
            <p className="px-4 py-3.5 text-sm text-muted-foreground">اشتراک فعالی ثبت نشده است.</p>
          ) : (
            <>
              <ProfileRow icon={<Sparkles className="h-4 w-4" strokeWidth={1.75} />} label="طرح" value={membership.plan?.name || "—"} />
              <ProfileRow icon={<CalendarDays className="h-4 w-4" strokeWidth={1.75} />} label="تاریخ شروع" value={membership.startDate ? formatDate(membership.startDate) : "—"} />
              <ProfileRow icon={<CalendarDays className="h-4 w-4" strokeWidth={1.75} />} label="تاریخ پایان" value={membership.endDate ? formatDate(membership.endDate) : "—"} />
              <ProfileRow icon={<Clock className="h-4 w-4" strokeWidth={1.75} />} label="جلسات باقی‌مانده" value={formatPersianNumber(membership.sessionsRemaining ?? (membership.sessionsTotal - membership.sessionsUsed))} />
            </>
          )}
        </div>
      </div>

      <Sheet
        open={editOpen}
        onOpenChange={setEditOpen}
        title="ویرایش اطلاعات شخصی"
        description="نام و شماره تماس خود را به‌روز کنید. ایمیل و کد ملی فقط توسط پذیرش باشگاه تغییر می‌کند."
      >
        <div className="flex flex-col gap-4 pb-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="نام"
              value={form.profile.firstName}
              onChange={(event) => form.setProfile({ ...form.profile, firstName: event.target.value })}
            />
            <Input
              label="نام خانوادگی"
              value={form.profile.lastName}
              onChange={(event) => form.setProfile({ ...form.profile, lastName: event.target.value })}
            />
          </div>
          <Input label="ایمیل" value={form.profile.email} readOnly dir="ltr" hint="تغییر ایمیل فقط از طریق پذیرش باشگاه" />
          <Input
            label="تلفن"
            value={form.profile.phone}
            onChange={(event) => form.setProfile({ ...form.profile, phone: event.target.value })}
            dir="ltr"
            inputMode="tel"
          />
          <div className="flex justify-end pt-1">
            <Button
              onClick={async () => {
                const saved = await form.handleSaveProfile();
                if (saved) setEditOpen(false);
              }}
              loading={form.isSaving}
            >
              ذخیره تغییرات
            </Button>
          </div>
        </div>
      </Sheet>

      <Sheet
        open={securityOpen}
        onOpenChange={setSecurityOpen}
        title="تغییر رمز عبور"
        description="پس از تغییر رمز، از همه دستگاه‌ها خارج می‌شوید و باید با رمز تازه وارد شوید."
      >
        <div className="flex flex-col gap-4 pb-2">
          <Input
            label="رمز عبور فعلی"
            type="password"
            value={form.password.current}
            onChange={(event) => form.setPassword({ ...form.password, current: event.target.value })}
            autoComplete="current-password"
          />
          <Input
            label="رمز عبور جدید"
            type="password"
            value={form.password.newPass}
            onChange={(event) => form.setPassword({ ...form.password, newPass: event.target.value })}
            hint={PASSWORD_HINT}
            autoComplete="new-password"
          />
          <Input
            label="تکرار رمز عبور جدید"
            type="password"
            value={form.password.confirm}
            onChange={(event) => form.setPassword({ ...form.password, confirm: event.target.value })}
            autoComplete="new-password"
          />
          <div className="flex justify-end pt-1">
            <Button
              onClick={async () => {
                const changed = await form.handleChangePassword();
                if (changed) setSecurityOpen(false);
              }}
              loading={form.isChangingPassword}
            >
              تغییر رمز عبور
            </Button>
          </div>
        </div>
      </Sheet>
    </PageShell>
  );
}

function ProfileRow({
  icon,
  label,
  value,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  value?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="group flex items-center justify-between px-4 py-3.5 transition-colors hover:bg-secondary">
      <div className="flex items-center gap-3">
        <span className="text-muted-foreground transition-colors group-hover:text-primary">{icon}</span>
        <span className="text-xs font-medium text-foreground">{label}</span>
      </div>
      {children ?? <span className="text-sm text-foreground">{value}</span>}
    </div>
  );
}
