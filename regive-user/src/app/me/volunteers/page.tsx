'use client';

import { useTranslations } from "next-intl";
import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Button, Alert } from 'antd';
import { Calendar, MapPin, Clock, RefreshCw, Eye } from 'lucide-react';
import { volunteerService } from '@/services/volunteerService';
import { VolunteerRegistration } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';

export default function MyVolunteersPage() {
  const { formatDate } = useLocalizedFormat();
  const translate = useTranslations("ui");

  const [volunteers, setVolunteers] = useState<VolunteerRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVolunteers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await volunteerService.getMyRegistrations();
      setVolunteers(data);
    } catch (err: any) {
      setError(err.message || translate("unableToLoadVolunteerRegistrations_891"));
    } finally {
      setLoading(false);
    }
  }, [translate]);

  useEffect(() => {
    fetchVolunteers();
  }, [fetchVolunteers]);

  return (
    <DashboardLayout
      title={translate("volunteerRegistrations_892")}
      subtitle={translate("trackYourVolunteerApplicationStatusAndAssignedSchedules_893")}
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <Button icon={<RefreshCw className="w-4 h-4" />} onClick={fetchVolunteers}>

            {translate("refresh_327")}
          </Button>
        </div>

        {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

        {loading ? (
          <TableSkeleton rows={4} />
        ) : volunteers.length === 0 ? (
          <EmptyState
            title={translate("noVolunteerRegistrationsYet_894")}
            description={translate("contributeYourEnergyAndSkillsToRegiveCampaigns_895")}
            actionText={translate("viewCampaignsSeekingVolunteers_896")}
            actionHref="/campaigns"
          />
        ) : (
          <div className="space-y-4">
            {volunteers.map((v) => {
              const campaignTitle =
                typeof v.campaign === 'object' && v.campaign?.title
                  ? v.campaign.title
                  : translate("charityCampaigns_200");

              const isApproved = v.status === 'approved';

              return (
                <div
                  key={v._id}
                  className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                    <div>
                      <h4 className="font-bold text-gray-900 text-base">{campaignTitle}</h4>
                      <span className="text-xs text-gray-400">

                        {translate("registered_897")} {formatDate(v.createdAt)}
                      </span>
                    </div>
                    <StatusBadge type="volunteer" status={v.status} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-gray-600">
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                      <span className="text-gray-400 block mb-1">{translate("registeredSkills_898")}</span>
                      <p className="font-medium text-gray-800">{v.skills || translate("unspecified_899")}</p>
                    </div>

                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                      <span className="text-gray-400 block mb-1">{translate("availability_900")}</span>
                      <p className="font-medium text-gray-800">{v.availabilityNote || translate("unspecified_899")}</p>
                    </div>
                  </div>

                  {/* Schedule Card if Approved */}
                  {isApproved && v.schedule && (v.schedule.date || v.schedule.location) && (
                    <div className="p-4 rounded-xl bg-p-s50/70 border border-p-s200 text-xs text-p-s950 space-y-2">
                      <span className="font-bold uppercase tracking-wider text-[11px] text-p-s800 block">

                        {translate("officialVolunteerSchedule_901")}
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {v.schedule.date && (
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-p-s600 shrink-0" />
                            <span>{translate("date_902")} {formatDate(v.schedule.date)}</span>
                          </div>
                        )}
                        {v.schedule.timeSlot && (
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-p-s600 shrink-0" />
                            <span>{translate("timeSlot_903")} {v.schedule.timeSlot}</span>
                          </div>
                        )}
                        {v.schedule.location && (
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-p-s600 shrink-0" />
                            <span>{translate("location_904")} {v.schedule.location}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-gray-100 flex justify-end">
                    <Link href={`/me/volunteers/${v._id}`}>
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
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
