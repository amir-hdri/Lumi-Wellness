"use client";

import type { PaginationView } from "@/hooks/use-pagination";
import { Pagination } from "@/components/ui/Pagination";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { PAYMENT_METHOD, PAYMENT_STATUS } from "../_components/admin-data";
import { PageShell, PageHeader, SectionTitle } from "@/components/twilight/Page";
import { TwilightCard, StatCard, EmptyState } from "@/components/twilight/controls";
import { Badge } from "@/components/ui/Badge";
import { formatPersianNumber, formatCurrency, formatDateTime } from "@/lib/utils";
import { Loading, ErrorDisplay } from "@/components/ui/DataState";
import { usePaymentsPage, usePaymentsSummary, useRevenueTrend } from "@/hooks/use-api";
import { RevenueTrendChart } from "@/components/analytics/Charts";
import { PaymentRowActions, NewPaymentSheet } from "../_components/PaymentSheets";
import { ReceiptText } from "lucide-react";

// One shared label map: the local copy here was missing `online`, so every
// online payment rendered an empty method badge.
const methodVariants: Record<string, "default" | "secondary" | "outline" | "info"> = {
  card: "default",
  cash: "secondary",
  wallet: "info",
  bank_transfer: "outline",
  online: "info",
};

const tableHeadCell = "whitespace-nowrap px-4 py-3 text-right align-middle text-[11px] font-semibold text-muted-foreground";
const tableCell = "px-4 py-3 align-middle";

/**
 * Payments directory.
 *
 * Three things used to be computed from a full download of the ledger: the two
 * headline sums, the transaction count, and the revenue chart. All three now
 * come from the server (`/payments/summary` and `/dashboard/revenue-trend`),
 * and the table asks for one page at a time, so the page stays the same weight
 * at 40 payments or 40,000.
 */
export default function PaymentsPage() {
  const [newOpen, setNewOpen] = useState(false);
  // Page number drives the request, so it has to be known before the first
  // fetch; the total arrives with the response and only affects the footer.
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const list = usePaymentsPage({ page, pageSize });
  const summary = usePaymentsSummary();
  const revenueTrend = useRevenueTrend(6);

  const payments = list.data?.data ?? [];
  const totalRows = list.data?.meta?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const from = (page - 1) * pageSize;
  const pagination: PaginationView = {
    page,
    pageSize,
    totalPages,
    from,
    to: Math.min(from + pageSize, totalRows),
    setPage: next => setPage(Math.max(1, Math.min(next, totalPages))),
  };

  if (list.isLoading) return <Loading />;
  if (list.isError) return <ErrorDisplay onRetry={list.refetch} />;

  const totals = summary.data?.data;
  const revenueRows = revenueTrend.data?.data ?? [];

  return (
    <PageShell>
      <PageHeader
        title="پرداخت‌ها"
        subtitle="مدیریت تراکنش‌های مالی باشگاه"
        action={<Button onClick={() => setNewOpen(true)}>ثبت پرداخت</Button>}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          label="کل درآمد (موفق)"
          value={<span className="text-primary">{formatCurrency(totals?.completedTotal ?? 0)}</span>}
        />
        <StatCard
          label="درآمد در انتظار"
          value={<span className="text-primary">{formatCurrency(totals?.pendingTotal ?? 0)}</span>}
        />
        <StatCard
          label="تعداد تراکنش‌ها"
          value={formatPersianNumber(totals?.count ?? totalRows)}
        />
      </div>

      <section className="flex flex-col gap-3">
        <SectionTitle>روند درآمد موفق</SectionTitle>
        <TwilightCard>
          <p className="mb-4 text-xs text-muted-foreground">مجموع ماهانهٔ پرداخت‌های تکمیل‌شده (۶ ماه)</p>
          <RevenueTrendChart data={revenueRows} />
        </TwilightCard>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>لیست تراکنش‌ها</SectionTitle>
        {payments.length === 0 ? (
          <EmptyState
            icon={<ReceiptText strokeWidth={1.75} className="h-5 w-5" />}
            title="هیچ تراکنشی یافت نشد"
            description="هنوز هیچ پرداختی ثبت نشده است"
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm leading-6">
                <thead>
                  <tr>
                    <th scope="col" className={tableHeadCell}>ردیف</th>
                    <th scope="col" className={tableHeadCell}>کاربر</th>
                    <th scope="col" className={tableHeadCell}>مبلغ</th>
                    <th scope="col" className={tableHeadCell}>روش پرداخت</th>
                    <th scope="col" className={tableHeadCell}>وضعیت</th>
                    <th scope="col" className={tableHeadCell}>تاریخ</th>
                    <th scope="col" className={tableHeadCell}>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment, idx) => (
                    <tr key={payment.id} className="border-t border-border transition-colors hover:bg-secondary">
                      <td className={tableCell}>{formatPersianNumber(pagination.from + idx + 1)}</td>
                      <td className={`${tableCell} font-medium text-foreground`}>{payment.user ? `${payment.user.firstName} ${payment.user.lastName}` : payment.userId}</td>
                      <td className={`${tableCell} font-medium tabular-nums text-foreground`}>{formatCurrency(payment.amount)}</td>
                      <td className={tableCell}>
                        <Badge variant={methodVariants[payment.method] ?? "secondary"}>
                          {PAYMENT_METHOD[payment.method] ?? payment.method}
                        </Badge>
                      </td>
                      <td className={tableCell}>
                        <Badge variant={PAYMENT_STATUS[payment.status].variant}>
                          {PAYMENT_STATUS[payment.status].label}
                        </Badge>
                      </td>
                      <td className={`${tableCell} whitespace-nowrap text-muted-foreground`}>{formatDateTime(payment.paidAt || payment.createdAt)}</td>
                      <td className={tableCell}>
                        <div className="flex items-center gap-1">
                          <Link href={`/admin/payments/${payment.id}`} aria-label={`جزئیات تراکنش ${formatCurrency(payment.amount)} — ${payment.user ? `${payment.user.firstName} ${payment.user.lastName}` : payment.userId}`} className="min-h-11 inline-flex items-center px-2 text-sm font-medium text-primary hover:underline">جزئیات</Link>
                          <PaymentRowActions payment={payment} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
      <NewPaymentSheet open={newOpen} onOpenChange={setNewOpen} />
      <Pagination view={pagination} total={totalRows} unit="تراکنش" />
    </PageShell>
  );
}
