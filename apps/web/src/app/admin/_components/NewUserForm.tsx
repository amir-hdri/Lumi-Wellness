"use client";

import Link from "next/link";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { Skeleton } from "@/components/animations/Skeleton";
import { apiErrorMessage, PASSWORD_HINT } from "@/components/auth/auth-helpers";
import { MembershipAtCreation } from "@/components/membership/MembershipAtCreation";
import {
  USE_MOCK,
  useBranches,
  useCreateMembership,
  useCreateUser,
  useMembershipPlans,
  useSetUserPassword,
} from "@/hooks/use-api";
import { buildMembershipInput, membershipDraftDefaults, type MembershipDraft } from "@/lib/membership-draft";
import { Field } from "@/components/ui/Field";
import type { UserRole } from "@/lib/types";
import { Panel } from "./Panel";
import { newUserSchema, type NewUserFormData } from "./user-admin";

const NO_BRANCH = "none";

export interface NewUserFormProps {
  role: UserRole;
  /** List the new account belongs to, e.g. `/admin/members`. */
  listHref: string;
  submitLabel: string;
  /** Noun for the toasts, e.g. "عضو". */
  noun: string;
  afterCreateHref?: string;
  onCreated?: () => void;
}

/**
 * POST /users creates identity and password atomically. Only the in-memory
 * mock needs a separate credential write, because its createUser ignores the
 * password. Report a mock credential failure accurately: the account exists.
 *
 * An athlete may also carry their first term in the same submission: the
 * account is created first, then `POST /memberships` files the plan, dates and
 * amount the block below collected. That second call stays separate on
 * purpose — a rejected term must not read as a failed registration, so it gets
 * its own message and the profile page can file it again.
 */
export function NewUserForm({ role, listHref, submitLabel, noun, afterCreateHref, onCreated }: NewUserFormProps) {
  const router = useRouter();
  const createUser = useCreateUser();
  const createMembership = useCreateMembership();
  const setPassword = useSetUserPassword();
  const branches = useBranches();
  const plans = useMembershipPlans();

  // Only an athlete carries a membership; the coach and staff forms never
  // render the block and submit a blank plan, which validates as "none".
  const withMembership = role === "athlete";

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<NewUserFormData>({
    resolver: zodResolver(newUserSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      branchId: NO_BRANCH,
      ...membershipDraftDefaults(),
    },
  });

  const branchId = watch("branchId");
  const planId = watch("planId");
  const startDate = watch("startDate");
  const periodMonths = watch("periodMonths");

  const branchOptions = branches.data?.data ?? [];
  const planOptions = useMemo(() => plans.data?.data ?? [], [plans.data]);
  const branchName = branchOptions.find((branch) => branch.id === branchId)?.name;

  /**
   * One patch handler for the membership block. A plan pick also files the term
   * under the plan's own branch while the form still has none — the only way a
   * form whose branch field was never touched produces a body `POST /memberships`
   * accepts, since it requires a branch.
   */
  const onMembershipChange = (patch: Partial<MembershipDraft>) => {
    if (patch.planId !== undefined) {
      setValue("planId", patch.planId, { shouldValidate: true });
      const picked = planOptions.find((plan) => plan.id === patch.planId);
      if (picked?.branchId && (!branchId || branchId === NO_BRANCH)) {
        setValue("branchId", picked.branchId, { shouldValidate: true });
      }
    }
    if (patch.periodMonths !== undefined) {
      setValue("periodMonths", patch.periodMonths, { shouldValidate: true });
    }
    if (patch.startDate !== undefined) {
      setValue("startDate", patch.startDate, { shouldValidate: true });
    }
  };

  const onSubmit = async (data: NewUserFormData) => {
    let createdId: string | undefined;
    try {
      const created = await createUser.mutateAsync({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        password: data.password,
        role,
        branchId: data.branchId === NO_BRANCH ? undefined : data.branchId,
      });
      createdId = created.data?.id;
    } catch (error) {
      toast.error(apiErrorMessage(error, `ثبت ${noun} ناموفق بود`));
      return;
    }

    if (!createdId) {
      toast.error("حساب ساخته شد اما شناسه‌ای برنگشت؛ فهرست را بررسی کنید");
      router.push(listHref);
      return;
    }

    let membershipFiled = false;
    let membershipFailed = false;
    if (data.planId) {
      const plan = planOptions.find((option) => option.id === data.planId);
      const input = plan
        ? buildMembershipInput({
            userId: createdId,
            branchId: data.branchId && data.branchId !== NO_BRANCH ? data.branchId : "",
            plan,
            startDate: data.startDate,
            periodMonths: data.periodMonths,
          })
        : null;
      if (!input) {
        membershipFailed = true;
        toast.error("حساب ساخته شد اما اشتراک ثبت نشد: مبلغ یا بازهٔ پلن معتبر نیست");
      } else {
        try {
          await createMembership.mutateAsync(input);
          membershipFiled = true;
        } catch (error) {
          membershipFailed = true;
          toast.error(
            apiErrorMessage(error, "حساب ساخته شد اما اشتراک ثبت نشد؛ از پروفایل تخصیص دهید")
          );
        }
      }
    }

    try {
      if (USE_MOCK) {
        await setPassword.mutateAsync({ id: createdId, newPassword: data.password });
      }
      if (!membershipFailed) {
        toast.success(membershipFiled ? `${noun} و اشتراک تازه ثبت شد` : `${noun} تازه ثبت شد`);
      }
    } catch (error) {
      toast.error(
        apiErrorMessage(error, "حساب ساخته شد اما رمز عبور ثبت نشد؛ از صفحهٔ پروفایل رمز را تعیین کنید")
      );
    }
    onCreated?.();
    router.push(afterCreateHref ?? `${listHref}/${createdId}`);
  };

  return (
    <Panel title="اطلاعات حساب" description="این اطلاعات برای ورود و تماس استفاده می‌شود">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="grid gap-4 @sm:grid-cols-2">
          <Input
            id="new-first-name"
            label="نام"
            autoComplete="given-name"
            required
            error={errors.firstName?.message}
            {...register("firstName")}
          />
          <Input
            id="new-last-name"
            label="نام خانوادگی"
            autoComplete="family-name"
            required
            error={errors.lastName?.message}
            {...register("lastName")}
          />
        </div>
        <div className="grid gap-4 @sm:grid-cols-2">
          <Input
            id="new-email"
            label="ایمیل"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            dir="ltr"
            placeholder="name@example.com"
            required
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            id="new-phone"
            label="شماره موبایل"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder="09121112233"
            required
            error={errors.phone?.message}
            {...register("phone")}
          />
        </div>
        <Input
          id="new-password"
          label="رمز عبور"
          type="password"
          autoComplete="new-password"
          required
          hint={PASSWORD_HINT}
          error={errors.password?.message}
          {...register("password")}
        />
        {branches.isLoading ? (
          <Skeleton className="h-20 w-full rounded-2xl" />
        ) : (
          <Field
            label="شعبه"
            error={errors.branchId?.message}
            required={withMembership && Boolean(planId)}
            hint={
              branches.isError
                ? "فهرست شعبه‌ها بارگذاری نشد؛ می‌توانید بدون شعبه ثبت کنید و بعداً آن را تعیین کنید."
                : planId
                  ? "اشتراک در همین شعبه ثبت می‌شود."
                  : "اختیاری است و بعداً هم قابل تغییر است."
            }
          >
            {(control) => (
              <Select value={branchId ?? NO_BRANCH} onValueChange={(value) => setValue("branchId", value)}>
                <SelectTrigger {...control} className="h-12 min-h-11 rounded-2xl">
                  <SelectValue placeholder="انتخاب شعبه" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_BRANCH} className="min-h-11">
                    بدون شعبه
                  </SelectItem>
                  {branchOptions.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id} className="min-h-11">
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </Field>
        )}
        {withMembership && (
          <MembershipAtCreation
            value={{ planId, startDate, periodMonths }}
            onChange={onMembershipChange}
            plans={planOptions}
            isLoading={plans.isLoading}
            isError={plans.isError}
            errors={{
              planId: errors.planId?.message,
              startDate: errors.startDate?.message,
              periodMonths: errors.periodMonths?.message,
            }}
            branchNote={
              branchName
                ? `اشتراک در شعبهٔ ${branchName} ثبت می‌شود.`
                : "برای ثبت اشتراک، شعبه را در بخش بالا انتخاب کنید."
            }
          />
        )}
        <p className="rounded-xl bg-muted p-3 text-xs leading-6 text-muted-foreground">
          حساب تازه با وضعیت «فعال» ساخته می‌شود. برای تعلیق یا غیرفعال‌سازی، از صفحهٔ پروفایل همان حساب
          استفاده کنید.
        </p>
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="outline" asChild disabled={isSubmitting}><Link href={listHref}>
            انصراف
          </Link></Button>
          <Button type="submit" loading={isSubmitting}>
            <UserPlus aria-hidden className="h-4 w-4" />
            {submitLabel}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
