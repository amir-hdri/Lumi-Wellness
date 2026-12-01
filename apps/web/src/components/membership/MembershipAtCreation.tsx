"use client";

import { Skeleton } from "@/components/animations/Skeleton";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { jalaliHint } from "@/lib/date-input";
import {
  endDateFor,
  membershipAmounts,
  NO_SELECTION,
  periodForDays,
  SUBSCRIPTION_PERIODS,
  type MembershipDraft,
} from "@/lib/membership-draft";
import { formatCurrency, formatPersianNumber } from "@/lib/utils";
import type { MembershipPlan } from "@/lib/types";

/**
 * The membership block of an athlete intake form.
 *
 * Picking a plan fills in what the plan already knows — how long it runs, how
 * many sessions it carries and what it costs — while the period stays the
 * admin's (or coach's) choice, and the end date is derived from it. Leaving the
 * plan on «بدون اشتراک» creates the account alone, which is why the whole block
 * is optional and the API is only called once a plan is set.
 */
export interface MembershipAtCreationProps {
  value: MembershipDraft;
  onChange: (patch: Partial<MembershipDraft>) => void;
  plans: MembershipPlan[];
  isLoading?: boolean;
  /** The plan list itself failed; the account can still be created without one. */
  isError?: boolean;
  errors?: {
    planId?: string;
    startDate?: string;
    periodMonths?: string;
  };
  /** A note about where the term is filed, e.g. the branch the form picked. */
  branchNote?: string;
}

function sessionsLabel(plan: MembershipPlan): string {
  return plan.sessionsCount > 0
    ? `${formatPersianNumber(plan.sessionsCount)} جلسه`
    : "نامحدود";
}

export function MembershipAtCreation({
  value,
  onChange,
  plans,
  isLoading,
  isError,
  errors,
  branchNote,
}: MembershipAtCreationProps) {
  const selectedPlan = plans.find((plan) => plan.id === value.planId);
  const endDate = selectedPlan ? endDateFor(value.startDate, value.periodMonths) : "";
  const amounts = selectedPlan ? membershipAmounts(selectedPlan) : null;

  /**
   * A plan pick also changes the period: the option closest to the plan's own
   * duration keeps the end date the plan describes. Anything the admin changes
   * afterwards stays, because nothing else touches `periodMonths`.
   */
  const pickPlan = (next: string) => {
    if (next === NO_SELECTION) {
      onChange({ planId: "" });
      return;
    }
    const picked = plans.find((plan) => plan.id === next);
    onChange({
      planId: next,
      periodMonths: picked ? String(periodForDays(picked.durationDays).months) : value.periodMonths,
    });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-muted/30 p-4">
      <div>
        <h3 className="text-sm font-medium text-foreground">اشتراک</h3>
        <p className="mt-1 text-xs leading-6 text-muted-foreground">
          اختیاری است: اگر پلنی انتخاب نکنید، حساب بدون اشتراک ثبت می‌شود و بعداً از پروفایل تخصیص
          می‌یابد.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-20 w-full rounded-2xl" />
      ) : (
        <Field
          label="پلن اشتراک"
          error={errors?.planId}
          hint={
            isError
              ? "فهرست پلن‌ها بارگذاری نشد؛ می‌توانید بدون اشتراک ثبت کنید و بعداً آن را تعیین کنید."
              : selectedPlan
                ? `${formatPersianNumber(selectedPlan.durationDays)} روز · ${sessionsLabel(selectedPlan)}`
                : "بدون اشتراک"
          }
        >
          {(control) => (
            <Select value={value.planId || NO_SELECTION} onValueChange={pickPlan}>
              <SelectTrigger {...control} className="h-12 min-h-11 rounded-2xl">
                <SelectValue placeholder="انتخاب پلن" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_SELECTION} className="min-h-11">
                  بدون اشتراک
                </SelectItem>
                {plans.map((plan) => (
                  <SelectItem key={plan.id} value={plan.id} className="min-h-11">
                    {plan.name}
                    {plan.isActive ? "" : " (غیرفعال)"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </Field>
      )}

      {selectedPlan && (
        <>
          <div className="grid gap-4 @sm:grid-cols-2">
            <Input
              label="تاریخ عضویت"
              type="date"
              dir="ltr"
              required
              error={errors?.startDate}
              hint={jalaliHint(value.startDate)}
              value={value.startDate}
              onChange={(event) => onChange({ startDate: event.target.value })}
            />
            <Field label="بازهٔ اشتراک" required error={errors?.periodMonths}>
              {(control) => (
                <Select
                  value={value.periodMonths}
                  onValueChange={(next) => onChange({ periodMonths: next })}
                >
                  <SelectTrigger {...control} className="h-12 min-h-11 rounded-2xl">
                    <SelectValue placeholder="انتخاب بازه" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBSCRIPTION_PERIODS.map((option) => (
                      <SelectItem
                        key={option.months}
                        value={String(option.months)}
                        className="min-h-11"
                      >
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </Field>
          </div>

          <p className="rounded-xl bg-card p-3 text-xs leading-6 text-muted-foreground">
            تاریخ پایان:{" "}
            <span className="font-medium text-foreground">{jalaliHint(endDate) ?? "—"}</span>
            {" · "}
            جلسات: {sessionsLabel(selectedPlan)}
            {" · "}
            مبلغ:{" "}
            <span className="font-medium text-foreground">
              {amounts ? formatCurrency(amounts.finalPrice) : "مبلغ پلن معتبر نیست"}
            </span>
            {amounts && amounts.discountAmount > 0
              ? ` (تخفیف پلن: ${formatCurrency(amounts.discountAmount)})`
              : ""}
          </p>

          {branchNote && <p className="text-xs text-muted-foreground">{branchNote}</p>}
        </>
      )}
    </div>
  );
}
