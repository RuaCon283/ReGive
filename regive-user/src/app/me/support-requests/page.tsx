'use client';

import { useTranslations } from "next-intl";
import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Button, Alert, Tag, message } from 'antd';
import { RefreshCw, CheckCircle, MessageSquare, Eye } from 'lucide-react';
import { supportService } from '@/services/supportService';
import { SupportRequest } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';

export default function MySupportRequestsPage() {
  const { formatDate } = useLocalizedFormat();
  const translate = useTranslations("ui");

  const [requests, setRequests] = useState<SupportRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await supportService.getMyRequests();
      setRequests(data);
    } catch (err: any) {
      setError(err.message || translate("unableToLoadSupportRequests_773"));
    } finally {
      setLoading(false);
    }
  }, [translate]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleConfirmReceived = async (id: string) => {
    try {
      setConfirmingId(id);
      const updated = await supportService.confirmReceived(id);
      message.success(translate("supportReceiptConfirmedThankYou_774"));
      setRequests((prev) => prev.map((r) => (r._id === id ? updated : r)));
    } catch (err: any) {
      message.error(err.message || translate("confirmationFailed_775"));
    } finally {
      setConfirmingId(null);
    }
  };

  const getUrgencyTag = (urgency: string) => {
    if (urgency === 'high') return <Tag color="error">{translate("highUrgency_776")}</Tag>;
    if (urgency === 'medium') return <Tag color="warning">{translate("medium_777")}</Tag>;
    return <Tag color="default">{translate("low_778")}</Tag>;
  };

  return (
    <DashboardLayout
      title={translate("mySupportRequests_779")}
      subtitle={translate("trackAssessmentResourceAllocationAndConfirmationOfReceivedSupport_780")}
    >
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Link href="/support/new">
            <Button type="primary" className="bg-p-s600 rounded-xl">

              {translate("createARequest_781")}
            </Button>
          </Link>

          <Button icon={<RefreshCw className="w-4 h-4" />} onClick={fetchRequests}>

            {translate("refresh_327")}
          </Button>
        </div>

        {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

        {loading ? (
          <TableSkeleton rows={4} />
        ) : requests.length === 0 ? (
          <EmptyState
            title={translate("noSupportRequestsYet_782")}
            description={translate("ifYouOrYourFamilyAreFacingHardshipSend_783")}
            actionText={translate("requestSupportNow_784")}
            actionHref="/support/new"
          />
        ) : (
          <div className="space-y-4">
            {requests.map((r) => {
              const canConfirm =
                ['approved', 'in_progress', 'completed'].includes(r.status) &&
                !r.receivedConfirmed;

              return (
                <div
                  key={r._id}
                  className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {getUrgencyTag(r.urgency)}
                        <StatusBadge type="support" status={r.status} />
                        <span className="text-xs text-gray-400 font-mono">#{r._id.slice(-6)}</span>
                      </div>
                      <h4 className="font-bold text-gray-900 text-base">{r.title}</h4>
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-center">
                      <span className="text-xs text-gray-400">

                        {translate("submitted_785")} {formatDate(r.createdAt)}
                      </span>
                      <Link href={`/me/support-requests/${r._id}`}>
                        <Button
                          size="small"
                          icon={<Eye className="w-3.5 h-3.5" />}
                          className="rounded-lg text-xs"
                        >

                          {translate("viewDetails_772")}
                        </Button>
                      </Link>
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    {r.description}
                  </p>

                  {/* Staff Review Note if any */}
                  {r.reviewNote && (
                    <div className="bg-amber-50/70 border border-amber-200 p-3.5 rounded-xl text-xs text-amber-900 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold">
                        <MessageSquare className="w-3.5 h-3.5 text-amber-700" />
                        <span>{translate("coordinatorResponse_786")}</span>
                      </div>
                      <p>{r.reviewNote}</p>
                    </div>
                  )}

                  {/* Confirm Received action */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-gray-100">
                    {r.receivedConfirmed ? (
                      <div className="flex items-center gap-1.5 text-xs text-p-s700 font-semibold">
                        <CheckCircle className="w-4 h-4 text-p-s600" />
                        <span>{translate("youConfirmedReceivingSupport_787")}{formatDate(r.receivedAt)})</span>
                      </div>
                    ) : canConfirm ? (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full justify-between">
                        <span className="text-xs text-gray-500">

                          {translate("haveYouReceivedSupportFromThisCampaign_788")}
                        </span>
                        <Button
                          type="primary"
                          loading={confirmingId === r._id}
                          onClick={() => handleConfirmReceived(r._id)}
                          className="bg-p-s600 rounded-xl font-bold text-xs"
                        >

                          {translate("confirmSupportReceived_789")}
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">

                        {translate("yourApplicationIsUnderCoordinatorReview_790")}
                      </span>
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
