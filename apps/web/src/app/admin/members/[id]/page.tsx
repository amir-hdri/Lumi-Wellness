"use client";

import { USER_STATUS } from "../../_components/admin-data";

import { useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Phone, Mail, Calendar, Award, CreditCard, ChevronRight, IdCard } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { formatPersianNumber, formatCurrency, formatDate, formatDateTime, getInitials } from "@/lib/utils";
import { Loading, ErrorDisplay } from "@/components/ui/DataState";
import { useUser, useMemberships, useMembershipPlans, useTrainingPrograms, useUsers, useGoals, usePayments } from "@/hooks/use-api";
import { PageShell, SectionTitle } from "@/components/twilight/Page";
import { StatCard, TwilightCard } from "@/components/twilight/controls";
import { UserRowActions } from "../../_components/UserRowActions";
import { MembershipFormSheet, FreezeSheet, useUnfreezeMembershipAction } from "../../_components/MembershipSheets";
import { useAuth } from "@/components/auth/AuthProvider";
import { MembershipApproval } from "../../_components/MembershipApproval";
import { PAYMENT_METHOD, PAYMENT_STATUS } from "../../_components/admin-data";

const statusMap = USER_STATUS;

function InfoRow({ icon, label, value, ltr }: { icon: ReactNode; label: string; value: ReactNode; ltr?: boolean }) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5 hover:bg-secondary">
      <span className="flex items-center gap-3">
        <span className="text-muted-foreground">{icon}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </span>
      <span dir={ltr ? "ltr" : undefined} className="text-sm text-foreground">{value}</span>
    </div>
  );
}

const thClass = "px-4 py-3 text-right text-[11px] font-semibold text-muted-foreground";
const tdClass = "px-4 py-3 text-muted-foreground";

export default function MemberProfilePage() {
  const { user: actor } = useAuth();
  const [membershipForm, setMembershipForm] = useState<"new" | "edit" | null>(null);
  const [freezing, setFreezing] = useState(false);
  const unfreeze = useUnfreezeMembershipAction();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { data, isLoading, isError } = useUser(params.id);
  const { data: membershipsData, isLoading: membershipsLoading } = useMemberships();
  const { data: plansData } = useMembershipPlans();
  const { data: programsData } = useTrainingPrograms();
  const { data: usersData } = useUsers();
  const { data: goalsData } = useGoals(data?.data?.id);
  const { data: paymentsData } = usePayments(data?.data?.id);
  if (isLoading) return <Loading />;
  if (isError) return <ErrorDisplay />;
  const member = data?.data;
  if (!member) return <ErrorDisplay message="کاربر یافت نشد" />;
  const goals = goalsData?.data ?? [];
  const payments = paymentsData?.data ?? [];

  // The user row carries no membership/plan/coach fields — resolve them from
  // their own sources instead of rendering literal "undefined".
  const membership = (membershipsData?.data ?? [])
    .filter((m) => m.userId === member.id)
    .sort((a, b) => (b.endDate ?? "").localeCompare(a.endDate ?? ""))[0];
  const planName = plansData?.data?.find((p) => p.id === membership?.planId)?.name;
  const coachId = (programsData?.data ?? []).find((p) => p.athleteId === member.id)?.coachId;
  const coach = (usersData?.data ?? []).find((u) => u.id === coachId);
  const coachName = coach ? `${coach.firstName} ${coach.lastName}` : null;
  // "عضویت از" is the day the term starts. The account's creation date is the
  // fallback for a member with no term on file, not a stand-in for this field.
  const membershipStart = formatDate(membership?.startDate ?? member.createdAt);

  return (
    <PageShell>
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-2">
          <Link href="/admin/members">
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            بازگشت به لیست اعضا
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-gradient-to-br from-secondary to-card">
          <span className="font-serif text-2xl text-primary">
            {getInitials(`${member.firstName} ${member.lastName}`)}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-2xl font-normal text-foreground">{member.firstName} {member.lastName}</h1>
            <Badge variant={statusMap[member.status].variant}>{statusMap[member.status].label}</Badge>
          </div>
        </div>
        <UserRowActions user={member} noun="عضو" onDeleted={() => router.push("/admin/members")} />
      </div>

      {membership && <MembershipApproval key={membership.id} membership={membership} />}
      <div className="flex flex-wrap gap-3">
        {!membership && <Button disabled={membershipsLoading} onClick={() => setMembershipForm("new")}>تخصیص پلن اشتراک</Button>}
        {membership && actor?.role === "admin" && <Button variant="outline" onClick={() => setMembershipForm("edit")}>ویرایش اشتراک</Button>}
        {membership?.status === "active" && <Button variant="outline" onClick={() => setFreezing(true)}>توقف اشتراک</Button>}
        {membership?.status === "frozen" && <Button disabled={unfreeze.isPending} onClick={() => unfreeze.run(membership)}>فعال‌سازی دوباره اشتراک</Button>}
      </div>
      <MembershipFormSheet open={membershipForm !== null} onOpenChange={(open) => { if (!open) setMembershipForm(null); }} userId={member.id} membership={membershipForm === "edit" ? membership : undefined} />
      {membership && <FreezeSheet open={freezing} onOpenChange={setFreezing} membership={membership} />}

      <div className="overflow-hidden rounded-2xl border border-border bg-card divide-y divide-border">
        <InfoRow icon={<Phone className="h-4 w-4" strokeWidth={1.75} />} label="تلفن" value={member.phone} ltr />
        <InfoRow icon={<Mail className="h-4 w-4" strokeWidth={1.75} />} label="ایمیل" value={member.email} ltr />
        <InfoRow
          icon={<IdCard className="h-4 w-4" strokeWidth={1.75} />}
          label="کد ملی"
          value={member.nationalId || "ثبت نشده"}
          ltr
        />
        <InfoRow icon={<Award className="h-4 w-4" strokeWidth={1.75} />} label="طرح اشتراک" value={planName ?? "—"} />
        <InfoRow icon={<Calendar className="h-4 w-4" strokeWidth={1.75} />} label="عضویت از" value={membershipStart} />
        {/* The amount actually charged for the term (after discount) — the plan
            list shows the sticker price, so the profile is where staff check
            what this member was billed. */}
        <InfoRow
          icon={<CreditCard className="h-4 w-4" strokeWidth={1.75} />}
          label="مبلغ نهایی"
          value={membership ? formatCurrency(membership.finalPrice) : "—"}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard tone="blush" label="اشتراک" value={planName ?? "—"} suffix={membershipStart} />
        <StatCard tone="blush" label="مربی" value={coachName ?? "—"} />
        <TwilightCard className="col-span-2 border-blush-solid/30 bg-blush/10">
          <span className="text-[11px] font-semibold text-muted-foreground">جلسات</span>
          <div className="mt-3">
            <span className="font-sans text-2xl font-normal tabular-nums tracking-tight text-foreground">
              {/* "از" rather than a slash: bidi renders "۰ / ۲۰" as "۲۰ / ۰". */}
              {formatPersianNumber(membership?.sessionsUsed ?? 0)} از {formatPersianNumber(membership?.sessionsTotal ?? 0)}
            </span>
            <Progress
              value={((membership?.sessionsUsed || 0) / (membership?.sessionsTotal || 1)) * 100}
              className="mt-3"
              indicatorClassName="bg-none bg-blush-solid"
            />
          </div>
        </TwilightCard>
      </div>

      <Tabs defaultValue="goals" dir="rtl">
        <TabsList>
          <TabsTrigger value="goals">اهداف</TabsTrigger>
          <TabsTrigger value="payments">پرداخت‌ها</TabsTrigger>
        </TabsList>

        <TabsContent value="goals" className="space-y-3">
          {goals.length === 0 && (
            <p className="rounded-2xl border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
              هدفی برای این عضو ثبت نشده است.
            </p>
          )}
          {goals.map((goal) => (
            <TwilightCard key={goal.id}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{goal.title}</span>
                <span className="text-xs text-muted-foreground">{formatPersianNumber(goal.currentValue)} از {formatPersianNumber(goal.targetValue)} {goal.unit}</span>
              </div>
              <Progress value={goal.targetValue > 0 ? (goal.currentValue / goal.targetValue) * 100 : 0} indicatorClassName="bg-none bg-blush-solid" />
            </TwilightCard>
          ))}
        </TabsContent>

        <TabsContent value="payments">
          <SectionTitle className="mb-3">تاریخچه پرداخت‌ها</SectionTitle>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr>
                  <th scope="col" className={thClass}>مبلغ</th>
                  <th scope="col" className={thClass}>روش پرداخت</th>
                  <th scope="col" className={thClass}>وضعیت</th>
                  <th scope="col" className={thClass}>تاریخ</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-sm text-muted-foreground">
                      پرداختی برای این عضو ثبت نشده است.
                    </td>
                  </tr>
                )}
                {payments.map((p) => (
                  <tr key={p.id} className="border-t border-border hover:bg-secondary">
                    <td className={`${tdClass} font-medium text-foreground`}>{formatCurrency(p.amount)}</td>
                    <td className={tdClass}>{PAYMENT_METHOD[p.method] ?? p.method}</td>
                    <td className={tdClass}>
                      <Badge variant={PAYMENT_STATUS[p.status]?.variant ?? "secondary"}>
                        {PAYMENT_STATUS[p.status]?.label ?? p.status}
                      </Badge>
                    </td>
                    <td className={tdClass}>{formatDateTime(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}
