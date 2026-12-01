/**
 * The membership half of the athlete intake form.
 *
 * Both the admin member form and the coach athlete form create an account and
 * may file the first term in the same step, so the fields, their defaults and
 * the body `POST /memberships` accepts live here once instead of in two forms.
 */
import { z } from "zod";

import { addDaysToDateInput, parseDateInput, todayDateInput } from "./date-input";
import type { MembershipInput, MembershipPlan } from "./types";

/** Radix `Select` cannot carry an empty value, so forms use this for "none". */
export const NO_SELECTION = "none";

/** `true` when a select still holds nothing the server could act on. */
export function isUnset(value?: string | null): boolean {
  return !value || value === NO_SELECTION;
}

export interface SubscriptionPeriod {
  months: number;
  days: number;
  label: string;
}

/**
 * The periods the picker offers. The day counts match the seeded plans
 * (30/60/90/365), so picking a plan and leaving the period alone produces the
 * end date that plan itself describes.
 */
export const SUBSCRIPTION_PERIODS: SubscriptionPeriod[] = [
  { months: 1, days: 30, label: "۱ ماه" },
  { months: 2, days: 60, label: "۲ ماه" },
  { months: 3, days: 90, label: "۳ ماه" },
  { months: 6, days: 180, label: "۶ ماه" },
  { months: 12, days: 365, label: "۱۲ ماه" },
];

/** The period closest to a plan's own duration — what a plan pick preselects. */
export function periodForDays(durationDays: number): SubscriptionPeriod {
  return SUBSCRIPTION_PERIODS.reduce((best, option) =>
    Math.abs(option.days - durationDays) < Math.abs(best.days - durationDays) ? option : best,
  );
}

export function periodByMonths(months: string): SubscriptionPeriod | undefined {
  return SUBSCRIPTION_PERIODS.find((option) => String(option.months) === months);
}

/** The three fields the intake adds to the account fields of the form. */
export interface MembershipDraft {
  planId: string;
  startDate: string;
  periodMonths: string;
}

export function membershipDraftDefaults(): MembershipDraft {
  return {
    planId: "",
    startDate: todayDateInput(),
    periodMonths: String(SUBSCRIPTION_PERIODS[0].months),
  };
}

/** `YYYY-MM-DD` end date for the picked period, or "" while the form is blank. */
export function endDateFor(startDate: string, periodMonths: string): string {
  const period = periodByMonths(periodMonths);
  if (!period || !parseDateInput(startDate)) return "";
  return addDaysToDateInput(startDate, period.days);
}

/**
 * What a plan charges: its list price, the discount the plan already carries and
 * the amount left to pay.
 *
 * `POST /memberships` rejects a zero or negative price/`finalPrice`, so a plan
 * that cannot produce a payable amount is reported instead of being sent.
 */
export function membershipAmounts(
  plan: MembershipPlan,
): { price: number; discountAmount: number; finalPrice: number } | null {
  const price = Math.round(plan.price);
  const discountAmount = Math.round((plan.price * plan.discountPercent) / 100);
  const finalPrice = price - discountAmount;
  if (price <= 0 || finalPrice <= 0) return null;
  return { price, discountAmount, finalPrice };
}

/** What a plan pick knows before the term can be built: the picked plan and who
 *  it is filed for. `planId` is not repeated here — it comes off `plan`. */
export interface MembershipIntake {
  userId: string;
  branchId: string;
  plan: MembershipPlan;
  startDate: string;
  periodMonths: string;
}

/**
 * The body `POST /memberships` takes for a brand-new account, or `null` when
 * the picked plan and period cannot form a valid term.
 *
 * Dates are sent as the `YYYY-MM-DD` the inputs hold, which the server parses as
 * a naive datetime — the same thing `MembershipFormSheet` sends for an edit.
 */
export function buildMembershipInput({
  userId,
  branchId,
  plan,
  startDate,
  periodMonths,
}: MembershipIntake): MembershipInput | null {
  const endDate = endDateFor(startDate, periodMonths);
  const amounts = membershipAmounts(plan);
  if (!endDate || !amounts) return null;
  return {
    userId,
    planId: plan.id,
    branchId,
    startDate,
    endDate,
    sessionsTotal: plan.sessionsCount,
    sessionsUsed: 0,
    price: amounts.price,
    discountAmount: amounts.discountAmount,
    finalPrice: amounts.finalPrice,
  };
}

/** The three fields either intake form adds to its own account schema. */
export const membershipDraftShape = {
  planId: z.string(),
  startDate: z.string(),
  periodMonths: z.string(),
};

interface MembershipDraftValues extends MembershipDraft {
  branchId?: string;
}

/**
 * Validates the optional membership block inside an account form.
 *
 * A blank plan means "no membership": nothing is required until one is picked,
 * and from then on the membership date, the period and the branch the term
 * belongs to are all required. Joined into a form through `.superRefine`.
 */
export function validateMembershipDraft(values: MembershipDraftValues, ctx: z.RefinementCtx): void {
  if (isUnset(values.planId)) return;
  if (!parseDateInput(values.startDate)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["startDate"],
      message: "تاریخ عضویت را انتخاب کنید",
    });
  }
  if (!periodByMonths(values.periodMonths)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["periodMonths"],
      message: "بازهٔ اشتراک را انتخاب کنید",
    });
  }
  if (isUnset(values.branchId)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["branchId"],
      message: "شعبهٔ باشگاه مشخص نشد؛ اتصال را بررسی کنید و دوباره تلاش کنید",
    });
  }
}
