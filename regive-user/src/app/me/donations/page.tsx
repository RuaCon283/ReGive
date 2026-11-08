'use client';

import { useTranslations } from "next-intl";
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { Select, Button, Alert, Tag } from 'antd';
import { RefreshCw, Eye, CreditCard } from 'lucide-react';
import { donationService } from '@/services/donationService';
import { paymentService } from '@/services/paymentService';
import { Donation } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';

export default function MyDonationsPage() {
  const { formatVND, formatDate } = useLocalizedFormat();
  const translate = useTranslations("ui");

  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [payingId, setPayingId] = useState<string | null>(null);

  const fetchDonations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await donationService.getMyDonations();
      setDonations(data);
    } catch (err: any) {
      setError(err.message || translate("unableToLoadDonations_501"));
    } finally {
      setLoading(false);
    }
  }, [translate]);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  const filteredDonations = useMemo(() => {
    if (typeFilter === 'all') return donations;
    return donations.filter((d) => d.type === typeFilter);
  }, [donations, typeFilter]);

  const handlePayPendingDonation = async (donationId: string) => {
    try {
      setPayingId(donationId);
      const payment = await paymentService.create({
        purpose: 'donation',
        donationId,
      });
      const paymentId = payment.id || payment._id;
      window.location.href = payment.checkoutUrl || `/payments/${paymentId}/checkout`;
    } catch (err: any) {
      setError(err.message || translate("unableToCreateAPaymentSession_502"));
      setPayingId(null);
    }
  };

  return (
    <DashboardLayout
      title={translate("donationHistory_503")}
      subtitle={translate("trackAllYourMoneyAndItemDonations_504")}
    >
      <div className="space-y-6">
        {/* Controls */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-4">
          <Select
            value={typeFilter}
            onChange={setTypeFilter}
            className="w-48"
            options={[
              { label: translate("allTypes_505"), value: 'all' },
              { label: translate("money_506"), value: 'money' },
              { label: translate("items_507"), value: 'product' },
            ]}
          />

          <Button icon={<RefreshCw className="w-4 h-4" />} onClick={fetchDonations}>

            {translate("refresh_327")}
          </Button>
        </div>

        {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

        {loading ? (
          <TableSkeleton rows={5} />
        ) : filteredDonations.length === 0 ? (
          <EmptyState
            title={translate("noDonationsYet_508")}
            description={translate("youHaveNoDonationsInThisCategory_509")}
            actionText={translate("exploreCampaigns_510")}
            actionHref="/campaigns"
          />
        ) : (
          <div className="space-y-4">
            {filteredDonations.map((d) => {
              const campaignTitle =
                typeof d.campaign === 'object' && d.campaign?.title
                  ? d.campaign.title
                  : translate("charityCampaigns_200");

              return (
                <div
                  key={d._id}
                  className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Tag color={d.type === 'money' ? 'blue' : 'cyan'} className="font-semibold">
                        {d.type === 'money' ? translate("money_511") : translate("items_168")}
                      </Tag>
                      <StatusBadge type="donation" status={d.status} />
                      <span className="text-xs text-gray-400 font-mono">#{d._id.slice(-6)}</span>
                    </div>

                    <h4 className="font-bold text-gray-900 text-sm">{campaignTitle}</h4>

                    <div className="text-xs text-gray-500 space-y-0.5">
                      {d.type === 'money' ? (
                        <p>

                          {translate("donationAmount_65")}{' '}
                          <strong className="text-p-s700 font-bold text-sm">
                            {formatVND(d.amount)}
                          </strong>
                        </p>
                      ) : (
                        <p>

                          {translate("item_88")}{' '}
                          <strong className="text-sec-s700">
                            {d.productInfo?.name}  {translate("quantity_512")} {d.productInfo?.quantity})
                          </strong>
                        </p>
                      )}
                      {d.note && <p className="italic text-gray-400">&quot;{d.note}&quot;</p>}
                    </div>

                    <span className="text-[11px] text-gray-400 block">

                      {translate("created_513")} {formatDate(d.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    {d.type === 'money' && d.status === 'pending' && (
                      <Button
                        type="primary"
                        size="small"
                        loading={payingId === d._id}
                        icon={<CreditCard className="w-3.5 h-3.5" />}
                        onClick={() => handlePayPendingDonation(d._id)}
                        className="bg-p-s600 rounded-lg text-xs"
                      >

                        {translate("payNow_514")}
                      </Button>
                    )}

                    <Link href={`/me/donations/${d._id}`}>
                      <Button
                        size="small"
                        icon={<Eye className="w-3.5 h-3.5" />}
                        className="rounded-lg text-xs"
                      >

                        {translate("details_515")}
                      </Button>
                    </Link>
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
