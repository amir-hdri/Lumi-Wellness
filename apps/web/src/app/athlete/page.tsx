"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Dumbbell,
  Calendar,
  Trophy,
  TrendingUp,
  Flame,
  QrCode,
  History,
  Wind,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Progress } from "@/components/ui/Progress";
import { formatPersianNumber, formatDate, calculateProgress } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import { useAthleteDashboard, useCompleteProgramExercise } from "@/hooks/use-api";
import { Loading, ErrorDisplay } from "@/components/ui/DataState";
import { WorkoutExerciseRow } from "./WorkoutExerciseRow";
import { ReadinessWidget } from "./_components/ReadinessWidget";
import { SessionDurationChart } from "@/components/analytics/Charts";
import { PageShell, MicroLabelFa, SectionTitle } from "@/components/twilight/Page";
import { TwilightCard, RowCard, CtaButton } from "@/components/twilight/controls";
import { GymWorkoutPlayerModal } from "@/components/twilight/GymWorkoutPlayerModal";
import { BreathingModal } from "@/components/twilight/BreathingModal";

const categories: { id: string; label: string; icon: LucideIcon; href?: string; isBreathing?: boolean }[] = [
  { id: "checkin", label: "چک‌این", icon: QrCode, href: "/athlete/checkin" },
  { id: "programs", label: "برنامه‌ها", icon: Dumbbell, href: "/athlete/programs" },
  { id: "recovery", label: "تنفس و ریکاوری", icon: Wind, isBreathing: true },
  { id: "calendar", label: "تقویم", icon: Calendar, href: "/athlete/calendar" },
  { id: "history", label: "تاریخچه", icon: History, href: "/athlete/history" },
];

export default function AthleteDashboard() {
  const { user } = useAuth();
  const athleteId = user?.id;
  const { data, isLoading, isError, error } = useAthleteDashboard(athleteId);

  const [exerciseOverrides, setExerciseOverrides] = useState<Record<string, boolean>>({});
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [isBreathingOpen, setIsBreathingOpen] = useState(false);
  const completeMutation = useCompleteProgramExercise();

  const name = user?.firstName;
  const today = new Date();
  // Composed manually: Intl's fa-IR full-date emits "۱۴۰۵ آذر ۱۰, سه‌شنبه" —
  // year-first with a Latin comma, which reads backwards in Persian.
  const weekdayFa = new Intl.DateTimeFormat("fa-IR", { weekday: "long" }).format(today);
  const todayPersian = `${weekdayFa}، ${formatDate(today)}`;

  if (isLoading) return <Loading />;
  if (isError) return <ErrorDisplay message={error?.message} />;

  const dashboardData = data?.data;
  const currentProgramId = (dashboardData as { currentProgram?: { id: string } } | undefined)?.currentProgram?.id;
  const todayExercises = dashboardData?.todayExercises || [];
  // A real, runnable day needs both a program and today's exercises. Without
  // them the hero used to advertise a hardcoded program ("قدرت و هایپرتروفی
  // بالاتنه"), show "۰ از ۰ حرکت" and offer اجرای تمرین — which opened a modal
  // of invented exercises and toasted success without recording anything.
  const hasTodayProgram = Boolean(currentProgramId) && todayExercises.length > 0;
  const stats = dashboardData?.stats;
  const recentGoals = dashboardData?.upcomingGoals || [];

  const completedExercises = todayExercises.filter((exercise) => exerciseOverrides[exercise.id] ?? exercise.isCompleted).length;
  const completionPercent = calculateProgress(completedExercises, todayExercises.length);
  const membership = dashboardData?.membership;

  const playerRoutine = {
    id: currentProgramId || "daily-program",
    name: dashboardData?.currentProgram?.name || "برنامه قدرتی بالاتنه و میان‌تنه",
    exercises: todayExercises.length > 0
      ? todayExercises.map((e) => ({
          id: e.id,
          name: e.exercise?.name || e.id,
          nameFa: e.exercise?.name,
          targetMuscle: e.exercise?.muscleGroup || "عضلات هدف",
          sets: e.sets || 3,
          reps: e.reps || "10-12",
          restSecs: e.restSeconds || 60,
          tips: e.exercise?.tips || "تمرکز روی فرم صحیح حرکت و کنترل فاز منفی",
        }))
      : [
          {
            id: "e1",
            name: "Barbell Bench Press",
            nameFa: "پرس سینه هالتر تخت",
            targetMuscle: "سینه و پشت بازو",
            sets: 4,
            reps: "8-10",
            restSecs: 90,
            tips: "کتف‌ها را منقبض کرده و با پاشنه پا ثبات ایجاد کنید.",
          },
          {
            id: "e2",
            name: "Incline Dumbbell Press",
            nameFa: "پرس بالاسینه دمبل",
            targetMuscle: "بالا سینه",
            sets: 3,
            reps: "10-12",
            restSecs: 60,
            tips: "کنترل کامل فاز منفی حرکت به مدت ۳ ثانیه.",
          },
          {
            id: "e3",
            name: "Weighted Pull-Ups",
            nameFa: "بارفیکس با وزنه",
            targetMuscle: "زیربغل و عضلات پشتی",
            sets: 4,
            reps: "6-8",
            restSecs: 90,
            tips: "کشش کامل در پایین و هدایت چانه به بالای میله.",
          },
        ],
  };

  return (
    <PageShell className="mx-auto max-w-7xl">
      {/* Greeting + streak pill */}
      <div className="flex items-start justify-between pt-1">
        <div>
          <MicroLabelFa>{todayPersian}</MicroLabelFa>
          <h1 className="mt-1 font-serif text-[26px] font-normal leading-tight tracking-tight text-foreground">
            سلام{name ? ` ${name}` : ""}،
          </h1>
          <p className="mt-1 font-sans text-xs text-muted-foreground">امروز وقتشه یک قدم دیگه جلو بری.</p>
        </div>
        <Link
          href="/athlete/history"
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-blush/30 bg-blush/10 px-3 py-1.5 text-xs text-blush"
          title="مشاهده تاریخچه و استریک"
        >
          <Flame className="h-3.5 w-3.5 fill-blush/25 text-blush" strokeWidth={1.75} />
          <span className="font-sans text-[11px] font-semibold tracking-wider">
            {stats ? formatPersianNumber(stats.currentStreak) : "—"} روز
          </span>
        </Link>
      </div>

      {/* Hero: today's program — honest about an empty day */}
      <TwilightCard className="rounded-[1.75rem] p-5 sm:p-6">
        <div className="flex min-w-0 items-start justify-between gap-4">
          <div className="min-w-0">
            <MicroLabelFa className="text-muted-foreground">برنامه تمرینی امروز</MicroLabelFa>
            <h2 className="mt-2 break-words font-serif text-xl font-medium leading-relaxed tracking-tight text-foreground sm:text-2xl">
              {hasTodayProgram
                ? dashboardData?.currentProgram?.name ?? "برنامه امروز"
                : "برنامه‌ای برای امروز تعریف نشده"}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-7 text-muted-foreground">
              {hasTodayProgram
                ? `${formatPersianNumber(todayExercises.length)} حرکت فعال در برنامه امروز`
                : currentProgramId
                  ? "برنامه فعال دارید، اما برای امروز حرکتی ثبت نشده است."
                  : "وقتی مربی برنامه امروز شما را ثبت کند، همین‌جا نمایش داده می‌شود."}
            </p>
          </div>
        </div>
        {hasTodayProgram && (
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-3 text-xs">
              <span className="text-muted-foreground">پیشرفت امروز</span>
              <span className="font-medium tabular-nums text-blush">{formatPersianNumber(Math.round(completionPercent))}٪</span>
            </div>
            <Progress value={completionPercent} className="h-1.5" indicatorClassName="bg-none bg-blush-solid" />
          </div>
        )}
        <div className="mt-5 flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          {hasTodayProgram ? (
            <>
              <p className="text-xs leading-6 text-muted-foreground">
                {formatPersianNumber(completedExercises)} از {formatPersianNumber(todayExercises.length)} حرکت تکمیل شده
              </p>
              <CtaButton variant="cream" onClick={() => setIsPlayerOpen(true)} className="sm:w-auto sm:min-w-36">
                اجرای تمرین
              </CtaButton>
            </>
          ) : (
            <>
              <p className="text-xs leading-6 text-muted-foreground">از برنامه‌های تمرینی خود دیدن کنید</p>
              <CtaButton variant="cream" asChild className="sm:w-auto sm:min-w-36">
                <Link href="/athlete/programs">مشاهده برنامه‌ها</Link>
              </CtaButton>
            </>
          )}
        </div>
      </TwilightCard>

      {/* Category circles — pastel washes cycling blush / cream / primary with matching ink */}
      <div className="no-scrollbar flex items-center justify-between gap-3 overflow-x-auto py-1">
        {categories.map((cat, ci) => {
          const Icon = cat.icon;
          const tone = [
            "border-blush/30 bg-blush/10 text-blush",
            "border-cream/40 bg-cream/20 text-primary",
            "border-primary/30 bg-primary/10 text-primary",
          ][ci % 3];
          const circleClassName = `flex h-[58px] w-[58px] items-center justify-center rounded-full border shadow-sm transition-colors group-hover:border-primary/50 ${tone}`;
          if (cat.isBreathing) {
            return (
              <button
                key={cat.id}
                onClick={() => setIsBreathingOpen(true)}
                className="group flex shrink-0 flex-col items-center gap-2 cursor-pointer focus:outline-none"
              >
                <div className={circleClassName}>
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <span className="text-[11px] text-muted-foreground transition-colors group-hover:text-foreground">
                  {cat.label}
                </span>
              </button>
            );
          }
          return (
            <Link key={cat.id} href={cat.href || "/athlete"} className="group flex shrink-0 flex-col items-center gap-2">
              <div className={circleClassName}>
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <span className="text-[11px] text-muted-foreground transition-colors group-hover:text-foreground">
                {cat.label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Membership row */}
      <Link href="/athlete/membership">
        <RowCard
          icon={<Calendar className="h-4 w-4" strokeWidth={1.75} />}
          title={membership?.status === "active" ? "عضویت فعال" : "عضویت فعال ندارید"}
          subtitle={
            membership
              ? `اعتبار تا ${formatDate(membership.endDate)} · ${formatPersianNumber(membership.sessionsRemaining)} جلسه از ${formatPersianNumber(membership.sessionsTotal)} جلسه`
              : "ثبت نشده"
          }
        />
      </Link>

      {/* Today's readiness */}
      <ReadinessWidget />

      {/* Today's exercises — hidden on an empty day: the hero above already
          says no program exists, and the old duplicate section advertised a
          meaningless "۰/۰ تکمیل شده" over the same empty state. */}
      {hasTodayProgram && (
        <div className="flex flex-col gap-3">
          <SectionTitle
            action={
              <span className="font-sans text-xs text-primary">
                {formatPersianNumber(completedExercises)} از {formatPersianNumber(todayExercises.length)} تکمیل شده
              </span>
            }
          >
            برنامه تمرینی امروز
          </SectionTitle>
          <div className="flex flex-col gap-2">
            {todayExercises.map((exercise) => {
              const isChecked = exerciseOverrides[exercise.id] ?? exercise.isCompleted;
              return (
                <WorkoutExerciseRow
                  key={exercise.id}
                  exercise={exercise}
                  checked={isChecked}
                  onCheckedChange={(checked) => {
                    setExerciseOverrides((current) => ({ ...current, [exercise.id]: checked }));
                    if (checked && currentProgramId && exercise.id) {
                      completeMutation.mutate(
                        { programId: currentProgramId, exerciseId: exercise.id },
                        { onError: () => toast.error("ثبت تمرین ناموفق بود") },
                      );
                    }
                  }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Weekly progress */}
      <TwilightCard>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blush/30 bg-blush/10 text-blush">
            <TrendingUp className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="font-serif text-lg font-normal text-foreground">پیشرفت هفتگی</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">جلسات تکمیل‌شده اخیر</p>
          </div>
        </div>
        <div className="mt-4">
          <SessionDurationChart checkIns={dashboardData?.recentCheckIns ?? []} compact />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: "جلسات انجام‌شده", value: stats ? formatPersianNumber(stats.completedSessions) : "—" },
            { label: "کل جلسات", value: stats ? formatPersianNumber(stats.totalSessions) : "—" },
            { label: "حرکات امروز", value: formatPersianNumber(todayExercises.length) },
            { label: "اهداف فعال", value: formatPersianNumber(recentGoals.length) },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-secondary p-3 text-center">
              <p className="text-lg font-bold text-foreground">{s.value}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </TwilightCard>

      {/* Goals */}
      <TwilightCard>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blush/30 bg-blush/10 text-blush">
            <Trophy className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="font-serif text-lg font-normal text-foreground">اهداف فعال</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">پیگیری اهداف ورزشی</p>
          </div>
        </div>
        <div className="mt-5 space-y-5">
          {recentGoals.length > 0 ? recentGoals.map((goal) => (
            <div key={goal.id}>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{goal.title}</span>
                <span className="text-xs text-muted-foreground">
                  {formatPersianNumber(goal.currentValue)} از {formatPersianNumber(goal.targetValue)} {goal.unit}
                </span>
              </div>
              <Progress value={calculateProgress(goal.currentValue, goal.targetValue)} className="h-1.5" indicatorClassName="bg-none bg-blush-solid" />
            </div>
          )) : (
            <div className="py-6 text-center text-muted-foreground">
              <Trophy className="mx-auto mb-2 h-8 w-8 opacity-40" strokeWidth={1.75} />
              <p className="text-sm">هدفی تعریف نشده</p>
            </div>
          )}
        </div>
      </TwilightCard>

      {/* Interactive Workout Modal */}
      <GymWorkoutPlayerModal
        isOpen={isPlayerOpen}
        routine={playerRoutine}
        onClose={() => setIsPlayerOpen(false)}
        onFinishWorkout={() => {
          // The player only walks through the routine; it records nothing.
          // The honest CTA is to mark the exercises, which does persist.
          toast.success("تمرین تمام شد! برای ثبت پیشرفت، حرکات را در همین صفحه علامت بزنید.");
        }}
      />

      {/* Recovery Breathing Modal */}
      <BreathingModal
        isOpen={isBreathingOpen}
        onClose={() => setIsBreathingOpen(false)}
      />
    </PageShell>
  );
}
