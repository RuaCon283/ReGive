'use client';

import { useTranslations } from "next-intl";
import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Button, Alert, Tag } from 'antd';
import { CreditCard, RefreshCw, ArrowRight } from 'lucide-react';
import { paymentService } from '@/services/paymentService';
import { Payment } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';

export default function MyPaymentsPage() {
  const { formatVND, formatDate } = useLocalizedFormat();
  const translate = useTranslations("ui");

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await paymentService.getMyPayments();
      setPayments(data);
    } catch (err: any) {
      setError(err.message || translate("unableToLoadPaymentHistory_763"));
    } finally {
      setLoading(false);
    }
  }, [translate]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  return (
    <DashboardLayout
      title={translate("paymentHistory_764")}
      subtitle={translate("manageAllYourDonationAndPurchasePayments_765")}
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <Button icon={<RefreshCw className="w-4 h-4" />} onClick={fetchPayments}>

            {translate("refresh_327")}
          </Button>
        </div>

        {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

        {loading ? (
          <TableSkeleton rows={4} />
        ) : payments.length === 0 ? (
          <EmptyState
            title={translate("noPaymentsYet_766")}
            description={translate("donationAndOrderPaymentSessionsWillAppearHere_767")}
          />
        ) : (
          <div className="space-y-3">
            {payments.map((p) => {
              const paymentId = p.id || p._id;
              return (
                <div
                  key={paymentId}
                  className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-gray-900 text-sm">
                        {p.paymentCode}
                      </span>
                      <StatusBadge type="payment" status={p.status} />
                      <Tag color="geekblue" className="text-[10px] uppercase font-bold">
                        {p.purpose === 'donation' ? translate("donation_768") : translate("order_769")}
                      </Tag>
                    </div>

                    <p className="text-xs text-gray-400">

                      {translate("gateway_770")} <span className="font-medium text-gray-600">{p.provider || 'Sandbox'}</span>  {translate("created_771")} {formatDate(p.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-lg font-black text-p-s700">
                      {formatVND(p.amount)}
                    </span>

                    {p.status === 'pending' ? (
                      <Link href={`/payments/${paymentId}/checkout`}>
                        <Button
                          type="primary"
                          size="small"
                          className="bg-p-s600 rounded-lg text-xs"
                        >

                          {translate("payNow_514")}
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/payments/${paymentId}/checkout`}>
                        <Button size="small" className="rounded-lg text-xs">

                          {translate("viewDetails_772")}
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
