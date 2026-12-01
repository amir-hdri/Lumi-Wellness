"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/Select";
import { ChevronRight, Save } from "lucide-react";
import { PageShell, PageHeader } from "@/components/twilight/Page";
import { TwilightCard } from "@/components/twilight/controls";
import { MembershipAtCreation } from "@/components/membership/MembershipAtCreation";
import { useCreateMembership, useCreateUser, useBranches, useMembershipPlans } from "@/hooks/use-api";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiErrorMessage } from "@/components/auth/auth-helpers";
import {
  buildMembershipInput,
  membershipDraftDefaults,
  membershipDraftShape,
  validateMembershipDraft,
  type MembershipDraft,
} from "@/lib/membership-draft";

const athleteSchema = z
  .object({
    firstName: z.string().min(1, "نام را وارد کنید"),
    lastName: z.string().min(1, "نام خانوادگی را وارد کنید"),
    email: z.string().min(1, "ایمیل را وارد کنید").email("ایمیل نامعتبر است"),
    phone: z.string().min(1, "شماره موبایل را وارد کنید"),
    password: z.string().min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد"),
    branchId: z.string().min(1, "شعبه را انتخاب کنید"),
    ...membershipDraftShape,
  })
  .superRefine(validateMembershipDraft);

type AthleteFormData = z.infer<typeof athleteSchema>;

export default function NewAthletePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const createUser = useCreateUser();
  const createMembership = useCreateMembership();
  const { data: branchesData } = useBranches();
  const plans = useMembershipPlans();
  const branches = useMemo(() => branchesData?.data ?? [], [branchesData]);
  const planOptions = useMemo(() => plans.data?.data ?? [], [plans.data]);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<AthleteFormData>({
    resolver: zodResolver(athleteSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      branchId: "",
      ...membershipDraftDefaults(),
    },
  });

  const selectedBranch = watch("branchId");
  const planId = watch("planId");
  const startDate = watch("startDate");
  const periodMonths = watch("periodMonths");

  // A coach may only enrol athletes in their own branch, so the field is bound
  // to it rather than offered: the server refuses any other branch outright.
  const coachBranchId = user?.role === "coach" ? user.branchId : undefined;
  const branchLocked = user?.role === "coach";
  const branchName = branches.find((branch) => branch.id === selectedBranch)?.name;

  // Single-branch rule: Lumi-Wellness has only the LUMI branch, so hide the
  // branch field and bind it automatically when exactly one branch exists.
  useEffect(() => {
    if (coachBranchId) {
      setValue("branchId", coachBranchId);
      return;
    }
    if (branches.length === 1) {
      setValue("branchId", branches[0].id);
    }
  }, [branches, coachBranchId, setValue]);

  // Account creation is a desk operation for admin and reception, and a coach
  // enrols their own branch's athletes since the API accepts that. Do not offer
  // anyone else a form that can never save.
  if (!user || !["admin", "receptionist", "coach"].includes(user.role)) {
    return <PageShell>
      <PageHeader title="ثبت شاگرد جدید" subtitle="حساب شاگرد باید توسط پذیرش، مدیر یا مربی ثبت شود" />
      <p className="text-sm text-muted-foreground">پس از ثبت حساب، می‌توانید از صفحه برنامه‌ها برای شاگرد برنامه بسازید.</p>
      <Button asChild><Link href="/coach/athletes">بازگشت به شاگردان</Link></Button>
    </PageShell>;
  }

  const onMembershipChange = (patch: Partial<MembershipDraft>) => {
    if (patch.planId !== undefined) setValue("planId", patch.planId, { shouldValidate: true });
    if (patch.periodMonths !== undefined) {
      setValue("periodMonths", patch.periodMonths, { shouldValidate: true });
    }
    if (patch.startDate !== undefined) setValue("startDate", patch.startDate, { shouldValidate: true });
  };

  const onSubmit = async (formData: AthleteFormData) => {
    setIsSubmitting(true);
    let createdId: string | undefined;
    try {
      const created = await createUser.mutateAsync({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: "athlete",
        branchId: formData.branchId,
        status: "active",
      });
      createdId = created.data?.id;
    } catch (error) {
      toast.error(apiErrorMessage(error, "خطا در ثبت شاگرد جدید"));
      setIsSubmitting(false);
      return;
    }

    if (!createdId) {
      toast.error("حساب ساخته شد اما شناسه‌ای برنگشت؛ فهرست شاگردان را بررسی کنید");
      setIsSubmitting(false);
      router.push("/coach/athletes");
      return;
    }

    // The account exists from here on, so a failed term is reported as its own
    // problem; the athlete page files it again through the membership sheet.
    let membershipFiled = false;
    let membershipFailed = false;
    if (formData.planId) {
      const plan = planOptions.find((option) => option.id === formData.planId);
      const input = plan
        ? buildMembershipInput({
            userId: createdId,
            branchId: formData.branchId,
            plan,
            startDate: formData.startDate,
            periodMonths: formData.periodMonths,
          })
        : null;
      if (!input) {
        membershipFailed = true;
        toast.error("شاگرد ثبت شد اما اشتراک ثبت نشد: مبلغ یا بازهٔ پلن معتبر نیست");
      } else {
        try {
          await createMembership.mutateAsync(input);
          membershipFiled = true;
        } catch (error) {
          membershipFailed = true;
          toast.error(
            apiErrorMessage(error, "شاگرد ثبت شد اما اشتراک ثبت نشد؛ از صفحهٔ شاگرد تخصیص دهید")
          );
        }
      }
    }

    if (!membershipFailed) {
      toast.success(membershipFiled ? "شاگرد و اشتراک تازه ثبت شد" : "شاگرد جدید با موفقیت ثبت شد");
    }
    setIsSubmitting(false);
    router.push(`/coach/athletes/${createdId}`);
  };

  return (
    <PageShell>
      <PageHeader
        title="ثبت شاگرد جدید"
        subtitle="ثبت اطلاعات شاگرد جدید"
        action={
          <Button variant="ghost" size="sm" asChild>
            <Link href="/coach/athletes">
              <ChevronRight className="h-4 w-4" />
              بازگشت
            </Link>
          </Button>
        }
      />

      <TwilightCard className="!p-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="نام" placeholder="نگار" error={errors.firstName?.message} {...register("firstName")} />
            <Input label="نام خانوادگی" placeholder="محمدی" error={errors.lastName?.message} {...register("lastName")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="ایمیل" type="email" placeholder="ali@example.com" error={errors.email?.message} {...register("email")} />
            <Input label="شماره موبایل" type="tel" placeholder="09121112233" error={errors.phone?.message} {...register("phone")} />
          </div>
          <Input label="رمز عبور" type="password" placeholder="••••••••" error={errors.password?.message} {...register("password")} />
          {branchLocked || branches.length === 1 ? (
            <div className="space-y-1.5">
              <p className="rounded-xl bg-muted p-3 text-xs leading-6 text-muted-foreground">
                {selectedBranch
                  ? `شعبه: ${branchName ?? "شعبهٔ شما"}`
                  : "شعبهٔ شما تعیین نشده است؛ برای ثبت شاگرد از مدیر بخواهید شعبهٔ حسابتان را تعیین کند."}
              </p>
              {errors.branchId && <p className="text-sm text-destructive">{errors.branchId.message}</p>}
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label>شعبه</Label>
              <Select value={selectedBranch} onValueChange={(v) => setValue("branchId", v)}>
                <SelectTrigger><SelectValue placeholder="انتخاب کنید" /></SelectTrigger>
                <SelectContent>
                  {branches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.branchId && <p className="text-sm text-destructive">{errors.branchId.message}</p>}
            </div>
          )}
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
            branchNote={selectedBranch ? undefined : "برای ثبت اشتراک، شعبه لازم است."}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" type="button" asChild><Link href={"/coach/athletes"}>انصراف</Link></Button>
            <Button type="submit" loading={isSubmitting}><Save className="me-2 h-4 w-4" />ثبت شاگرد</Button>
          </div>
        </form>
      </TwilightCard>
    </PageShell>
  );
}
