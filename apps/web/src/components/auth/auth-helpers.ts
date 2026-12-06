import { z } from "zod";
import type { UserRole } from "@/lib/types";
import { validateIranianNationalCode } from "@/lib/utils";

/**
 * True when a parsed `auth_user` entry has the shape a consumer can rely on.
 *
 * `localStorage` survives schema changes and hand-edits; `as User` is a claim,
 * not a check. Used by `AuthProvider` on restore so a stale shape is cleared
 * instead of flowing into every `user.firstName` read and `user.role` switch.
 * Extracted to a predicate so the contract is unit-testable.
 */
export function isValidStoredUser(value: unknown): value is {
  id: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
} {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as { id?: unknown; role?: unknown };
  return (
    typeof candidate.id === "string" &&
    typeof candidate.role === "string" &&
    ["admin", "receptionist", "coach", "athlete"].includes(candidate.role)
  );
}

/**
 * Where a signed-in user belongs. `receptionist` shares the admin shell —
 * `app/admin/layout.tsx` admits both roles — so there is no separate route.
 */
export function homeForRole(role: UserRole): string {
  switch (role) {
    case "admin":
    case "receptionist":
      return "/admin";
    case "coach":
      return "/coach";
    case "athlete":
      return "/athlete";
  }
}

export function panelLabelForRole(role: UserRole): string {
  switch (role) {
    case "admin":
      return "پنل مدیریت";
    case "receptionist":
      return "پنل پذیرش";
    case "coach":
      return "پنل مربی";
    case "athlete":
      return "پنل ورزشکار";
  }
}

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_LENGTH_MESSAGE = "رمز عبور باید حداقل ۸ کاراکتر باشد";
export const PASSWORD_PATTERN_MESSAGE = "رمز عبور باید شامل حرف و رقم باشد";
export const PASSWORD_HINT = "حداقل ۸ کاراکتر، شامل حرف و رقم";

/**
 * The one definition of the password policy (min 8 characters, at least one
 * letter and one digit), mirroring `schemas.py`. Every account-intake form uses
 * this field, so the rule cannot drift from the server — or from the next form
 * that needs it. Validating client-side turns an opaque 422 into an inline hint.
 *
 * Length stays in `.min()` rather than in the pattern so the two failures keep
 * their own message; a regex carrying `{8,}` would report both at once.
 */
export const passwordField = z
  .string()
  .min(PASSWORD_MIN_LENGTH, PASSWORD_LENGTH_MESSAGE)
  .refine((value) => /[A-Za-z]/.test(value) && /\d/.test(value), PASSWORD_PATTERN_MESSAGE);

export const NATIONAL_ID_MESSAGE = "کد ملی باید ۱۰ رقم و معتبر باشد (مثلاً ۰۰۱۲۳۴۵۶۷۹)";

/**
 * The Iranian national code field — same mod-11 checksum the server enforces
 * (`app.auth.is_valid_national_id`), so a typo is caught inline instead of by a
 * 422 on submit.
 *
 * Self-registration requires it (it is a login identifier); staff intake and
 * the edit sheet allow it to stay blank, because a member may arrive without
 * their card.
 */
export function nationalIdField(required = true) {
  const base = z.string().trim();
  return required
    ? base.min(1, "کد ملی را وارد کنید").refine(validateIranianNationalCode, NATIONAL_ID_MESSAGE)
    : base.refine(
        (value) => value === "" || validateIranianNationalCode(value),
        NATIONAL_ID_MESSAGE
      );
}

interface HttpErrorShape {
  response?: { status?: number; data?: { error?: string; message?: string } };
}

/** The status of a failed request, when the failure came from one. */
export function httpStatusOf(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const status = (error as HttpErrorShape).response?.status;
  return typeof status === "number" ? status : undefined;
}

/**
 * Best Persian message for a failed mutation.
 *
 * Three shapes reach here: an axios rejection carrying the backend envelope
 * (`{ success: false, error }`), a plain `Error` thrown by the mock service, and
 * anything unexpected. FastAPI's own 422 body is a machine-readable `detail`
 * array, which is why that status gets `fallback` instead of its own text.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null) {
    const response = (error as HttpErrorShape).response;
    const envelope = response?.data;
    const fromEnvelope = envelope?.error ?? envelope?.message;
    // The backend answers in English; only the mock speaks Persian. Showing an
    // English sentence inside a Persian form is worse than the fallback.
    if (fromEnvelope && /[؀-ۿ]/.test(fromEnvelope)) return fromEnvelope;
    if (fromEnvelope && /email already registered/i.test(fromEnvelope)) {
      return "این ایمیل قبلاً ثبت شده است";
    }
    if (fromEnvelope && /national id already registered/i.test(fromEnvelope)) {
      return "این کد ملی قبلاً ثبت شده است";
    }
    // Never fall through to Axios's raw "Request failed with status code XXX".
    if (response !== undefined) return fallback;
  }
  if (error instanceof Error && error.message) {
    // Axios's own plumbing phrases ("Network Error", "Request failed with
    // status code 401") are English tooling output, never user copy.
    if (!/^(Network Error|Request failed with status code \d+)$/i.test(error.message)) {
      return error.message;
    }
  }
  return fallback;
}

export type ResetFailure = "token" | "password" | "unknown";

/**
 * Splits a reset-password failure into the two kinds that need different
 * recovery: a dead token (ask for a new link) and a rejected password (fix the
 * field).
 *
 * The backend answers 400 for the former and 422 for the latter. The mock
 * service is not an HTTP client and throws status-less `Error`s, so those are
 * classified from the message — every token failure it raises names the link.
 */
export function classifyResetFailure(error: unknown): ResetFailure {
  const status = httpStatusOf(error);
  if (status === 400) return "token";
  if (status === 422) return "password";
  if (status === undefined && error instanceof Error && error.message.includes("لینک")) {
    return "token";
  }
  return "unknown";
}
