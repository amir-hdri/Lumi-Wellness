import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  buildMembershipInput,
  endDateFor,
  membershipAmounts,
  membershipDraftDefaults,
  membershipDraftShape,
  periodByMonths,
  periodForDays,
  validateMembershipDraft,
} from "./membership-draft";
import type { MembershipPlan } from "./types";

const plan: MembershipPlan = {
  id: "plan-month",
  name: "پایه",
  description: "",
  durationDays: 30,
  sessionsCount: 10,
  price: 5_000_000,
  discountPercent: 10,
  features: [],
  isActive: true,
  createdAt: "2026-01-01T00:00:00",
  updatedAt: "2026-01-01T00:00:00",
};

describe("periodForDays", () => {
  it("picks the period the seeded plans describe", () => {
    expect(periodForDays(30).months).toBe(1);
    expect(periodForDays(60).months).toBe(2);
    expect(periodForDays(90).months).toBe(3);
    expect(periodForDays(365).months).toBe(12);
  });

  it("falls back to the nearest period for a custom duration", () => {
    expect(periodForDays(45).months).toBe(1);
    expect(periodForDays(200).months).toBe(6);
  });
});

describe("endDateFor", () => {
  it("adds the picked period to the membership date", () => {
    expect(endDateFor("2026-01-30", "1")).toBe("2026-03-01");
    expect(endDateFor("2026-01-01", "12")).toBe("2027-01-01");
  });

  it("has no end date while the date or the period is unusable", () => {
    expect(endDateFor("", "1")).toBe("");
    expect(endDateFor("2026-01-01", "5")).toBe("");
  });
});

describe("membershipAmounts", () => {
  it("keeps the plan's list price and applies the plan's own discount", () => {
    expect(membershipAmounts(plan)).toEqual({
      price: 5_000_000,
      discountAmount: 500_000,
      finalPrice: 4_500_000,
    });
  });

  it("refuses a plan that cannot produce a payable amount", () => {
    expect(membershipAmounts({ ...plan, price: 0 })).toBeNull();
    expect(membershipAmounts({ ...plan, discountPercent: 100 })).toBeNull();
  });
});

describe("buildMembershipInput", () => {
  it("builds the body POST /memberships accepts", () => {
    expect(
      buildMembershipInput({
        userId: "user-1",
        branchId: "branch-1",
        plan,
        startDate: "2026-01-01",
        periodMonths: "1",
      }),
    ).toEqual({
      userId: "user-1",
      planId: "plan-month",
      branchId: "branch-1",
      startDate: "2026-01-01",
      endDate: "2026-01-31",
      sessionsTotal: 10,
      sessionsUsed: 0,
      price: 5_000_000,
      discountAmount: 500_000,
      finalPrice: 4_500_000,
    });
  });

  it("returns nothing rather than sending an invalid term", () => {
    expect(
      buildMembershipInput({
        userId: "user-1",
        branchId: "branch-1",
        plan,
        startDate: "",
        periodMonths: "1",
      }),
    ).toBeNull();
  });
});

const draftSchema = z
  .object({ ...membershipDraftShape, branchId: z.string().optional() })
  .superRefine(validateMembershipDraft);

describe("validateMembershipDraft", () => {
  const defaults = membershipDraftDefaults();

  it("requires nothing when no plan is picked", () => {
    expect(draftSchema.safeParse({ ...defaults, branchId: "none" }).success).toBe(true);
  });

  it("requires the date, the period and the branch once a plan is picked", () => {
    const result = draftSchema.safeParse({
      planId: plan.id,
      startDate: "",
      periodMonths: "5",
      branchId: "none",
    });
    expect(result.success).toBe(false);
    const paths = result.success ? [] : result.error.issues.map((issue) => issue.path.join("."));
    expect(paths).toEqual(["startDate", "periodMonths", "branchId"]);
  });

  it("accepts a complete draft", () => {
    expect(
      draftSchema.safeParse({
        planId: plan.id,
        startDate: "2026-01-01",
        periodMonths: String(periodForDays(plan.durationDays).months),
        branchId: "branch-1",
      }).success,
    ).toBe(true);
  });
});

describe("periodByMonths", () => {
  it("maps the form's string back to its period", () => {
    expect(periodByMonths("3")?.days).toBe(90);
    expect(periodByMonths("7")).toBeUndefined();
  });
});
