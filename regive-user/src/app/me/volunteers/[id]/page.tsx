'use client';
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Alert, Button, Steps, message } from 'antd';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  HandHeart,
  Hash,
  Info,
  ListChecks,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserRound,
  XCircle,
} from 'lucide-react';
import { volunteerService } from '@/services/volunteerService';
import { VolunteerRegistration } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { getErrorMessage } from '@/lib/errors';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { DetailSkeleton } from '@/components/shared/LoadingSkeleton';
import { Timeline, TimelineItem } from '@/components/shared/Timeline';
import {
  CodeChip,
  DetailBreadcrumb,
  DetailSection,
  InfoRow,
  InlineEmpty,
  StatTile,
} from '@/components/shared/DetailPrimitives';


export default function VolunteerDetailPage() {
  const { formatDate, formatDateTime } = useLocalizedFormat();
  const translate = useTranslations("ui");
  const VOLUNTEER_STEPS = [
    { title: translate("submitRegistration_905"), description: translate("yourVolunteerApplicationIsSentToCoordinators_906") },
    { title: translate("applicationReview_907"), description: translate("coordinatorsReviewYourSkillsAndAvailability_908") },
    { title: translate("scheduleAssignment_909"), description: translate("youReceiveASpecificDateTimeSlotAndLocation_910") },
    { title: translate("readyToParticipate_911"), description: translate("arriveOnTimeAndWorkWithTheVolunteerTeam_912") },
  ];

  const PREPARE_CHECKLIST = [
    translate("confirmTheDateTimeAndLocationWithYourCoordinator_913"),
    translate("wearPracticalClothingSuitableForOutdoorActivities_914"),
    translate("bringWaterAMaskAndIdentificationIfRequested_915"),
    translate("arriveAtLeast15MinutesEarlyToReceiveYour_916"),
    translate("takeActivityPhotosSoCoordinatorsCanUpdateTransparencyReports_917"),
  ];

  const formatCalendarDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}${month}${day}`;
  };

  const params = useParams();
  const id = params?.id as string;

  const [registration, setRegistration] = useState<VolunteerRegistration | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        const detail = await volunteerService.getById(id);
        if (!cancelled) setRegistration(detail);
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, translate("unableToLoadVolunteerRegistrationDetails_918")));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, translate]);

  const campaign =
    registration && registration.campaign && typeof registration.campaign === 'object'
      ? registration.campaign
      : null;
  const reviewer =
    registration && registration.reviewedBy && typeof registration.reviewedBy === 'object'
      ? registration.reviewedBy
      : null;
  const schedule = registration?.schedule;
  const hasSchedule = Boolean(schedule?.date || schedule?.timeSlot || schedule?.location);
  const referenceCode = registration ? registration._id.slice(-8).toUpperCase() : '';
  const isRejected = registration?.status === 'rejected';
  const isCancelled = registration?.status === 'cancelled';
  const isApproved = registration?.status === 'approved';

  const currentStep = useMemo(() => {
    if (!registration) return 0;
    if (isRejected || isCancelled) return 1;
    if (isApproved) return 3;
    return 1;
  }, [registration, isRejected, isCancelled, isApproved]);

  const steps = (() =>
      VOLUNTEER_STEPS.map((step, index) => {
        if (index === 0) {
          return {
            title: step.title,
            description: (
              <span className="text-xs">
                {step.description}
                <span className="block text-[11px] text-gray-400 mt-0.5 font-mono">
                  {registration ? formatDateTime(registration.createdAt) : ''}
                </span>
              </span>
            ),
          };
        }
        if (index === 1) {
          return {
            title: step.title,
            description: (
              <span className="text-xs">
                {step.description}
                {registration?.reviewedAt && (
                  <span className="block text-[11px] text-gray-400 mt-0.5 font-mono">
                    {formatDateTime(registration.reviewedAt)}
                  </span>
                )}
              </span>
            ),
          };
        }
        if (index === 2) {
          return {
            title: step.title,
            description: (
              <span className="text-xs">
                {step.description}
                {schedule?.date && (
                  <span className="block text-[11px] text-gray-400 mt-0.5 font-mono">
                    {formatDate(schedule.date)}
                  </span>
                )}
              </span>
            ),
          };
        }
        return {
          title: step.title,
          description: <span className="text-xs">{step.description}</span>,
        };
      }))();

  const timelineItems: TimelineItem[] = (() => {
    if (!registration) return [];
    const items: TimelineItem[] = [
      {
        phase: translate("step1_527"),
        title: translate("submitVolunteerRegistration_919"),
        description: translate("yourApplicationHasBeenSentToCampaignCoordinators_920"),
        date: formatDateTime(registration.createdAt),
        status: 'completed',
      },
    ];

    if (isRejected || isCancelled) {
      items.push({
        phase: translate("end_530"),
        title: isRejected ? translate("applicationDeclined_921") : translate("registrationCancelled_922"),
        description: isRejected
          ? translate("coordinatorsCannotAssignYouToThisVolunteerActivityYou_923")
          : translate("yourVolunteerRegistrationWasCancelled_924"),
        date: formatDateTime(registration.reviewedAt || registration.updatedAt),
        status: 'completed',
      });
      return items;
    }

    items.push({
      phase: translate("step2_536"),
      title: translate("applicationReview_907"),
      description: isApproved
        ? translate("coordinatorsHaveApprovedYourApplication_925")
        : translate("coordinatorsAreReviewingYourSkillsAndAvailability_926"),
      date: registration.reviewedAt ? formatDateTime(registration.reviewedAt) : undefined,
      status: isApproved ? 'completed' : 'in_progress',
    });

    items.push({
      phase: translate("step3_541"),
      title: translate("assignParticipationSchedule_927"),
      description: hasSchedule
        ? translate("youAreAssigned_928", { value1: schedule?.timeSlot ? ` khung ${schedule.timeSlot}` : '', value2: schedule?.location ? translate("at_929", { value1: schedule.location }) : '' })
        : translate("yourScheduleWillBeUpdatedAfterApproval_930"),
      date: schedule?.date ? formatDate(schedule.date) : undefined,
      status: hasSchedule ? 'completed' : isApproved ? 'in_progress' : 'upcoming',
    });

    items.push({
      phase: translate("complete_546"),
      title: translate("readyToParticipate_911"),
      description: translate("youAreReadyForYourScheduledVolunteerActivity_931"),
      status: isApproved && hasSchedule ? 'completed' : 'upcoming',
    });

    return items;
  })();

  const calendarUrl = (() => {
    if (!schedule?.date) return null;
    const start = new Date(schedule.date);
    if (Number.isNaN(start.getTime())) return null;
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

    const searchParams = new URLSearchParams({
      action: 'TEMPLATE',
      text: translate("volunteering_932", { value1: campaign?.title || translate("regiveCampaign_933") }),
      dates: `${formatCalendarDate(start)}/${formatCalendarDate(end)}`,
      details: [
        translate("time_934", { value1: schedule.timeSlot || translate("asAssignedByCoordinators_935") }),
        schedule.location ? translate("location_936", { value1: schedule.location }) : '',
        translate("scheduleCreatedByRegive_937"),
      ]
        .filter(Boolean)
        .join('\n'),
      location: schedule.location || '',
    });

    return `https://calendar.google.com/calendar/render?${searchParams.toString()}`;
  })();

  const handleCopyLocation = async () => {
    if (!schedule?.location) return;
    try {
      await navigator.clipboard.writeText(schedule.location);
      message.success(translate("locationCopied_938"));
    } catch {
      message.error(translate("yourBrowserDoesNotAllowAutomaticCopying_939"));
    }
  };

  if (loading) {
    return (
      <DashboardLayout title={translate("volunteerRegistrationDetails_940")} subtitle={translate("loadingVolunteerApplication_941")}>
        <DetailSkeleton />
      </DashboardLayout>
    );
  }

  if (error || !registration) {
    return (
      <DashboardLayout title={translate("volunteerRegistrationDetails_940")}>
        <div className="max-w-2xl mx-auto py-8 space-y-4">
          <DetailBreadcrumb
            items={[
              { label: translate("home_199"), href: '/' },
              { label: translate("volunteerRegistration_942"), href: '/me/volunteers' },
              { label: translate("notFound_552") },
            ]}
          />
          <Alert
            type="error"
            showIcon
            message={translate("unableToDisplayTheVolunteerApplication_943")}
            description={error || translate("volunteerRegistrationDetailsNotFound_944")}
            className="rounded-2xl"
          />
          <Link href="/me/volunteers">
            <Button icon={<ArrowLeft className="w-4 h-4" />} className="rounded-xl">

              {translate("backToRegistrations_945")}
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={translate("volunteerRegistrationDetails_940")}
      subtitle={translate("application_820", { value1: referenceCode })}
    >
      <DetailBreadcrumb
        items={[
          { label: translate("home_199"), href: '/' },
          { label: translate("volunteerRegistration_942"), href: '/me/volunteers' },
          { label: `#${referenceCode}` },
        ]}
      />

      {/* ── HERO ── */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-700 via-p-s600 to-sec-s500 text-white shadow-xl shadow-sky-800/20">
        <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -left-12 bottom-0 w-48 h-48 rounded-full bg-white/10 blur-2xl" />

        <div className="relative p-6 sm:p-8 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 border border-white/25 rounded-full px-2.5 py-1">
                <HandHeart className="w-3.5 h-3.5" />  {translate("volunteers_210")}
              </span>
              <StatusBadge type="volunteer" status={registration.status} />
            </div>

            <h1 className="text-2xl sm:text-3xl font-black leading-tight break-words">
              {campaign?.title || translate("campaignVolunteerRegistration_946")}
            </h1>

            <p className="text-sm text-white/80 leading-relaxed max-w-2xl">
              {isRejected
                ? translate("youWereNotAssignedToThisVolunteerActivityYou_947")
                : isCancelled
                  ? translate("yourVolunteerRegistrationWasCancelledYouMayRegisterAgain_948")
                  : translate("thankYouForContributingYourTimeAndSkillsTo_949")}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />  {translate("registered_950")} {formatDateTime(registration.createdAt)}
              </span>
              {campaign?.location && (
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate max-w-[220px]">{campaign.location}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Hash className="w-3.5 h-3.5" /> {referenceCode}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm p-5 space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">

                {translate("assignedSchedule_951")}
              </p>
              {hasSchedule ? (
                <div className="mt-2 space-y-2 text-sm">
                  <p className="flex items-center gap-2 font-bold">
                    <Calendar className="w-4 h-4 shrink-0" />
                    {schedule?.date ? formatDate(schedule.date) : translate("dateNotDetermined_952")}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 shrink-0" />
                    {schedule?.timeSlot || translate("asAssigned_953")}
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="break-words">
                      {schedule?.location || translate("locationNotDetermined_954")}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-sm text-white/80 mt-2 leading-relaxed">
                  {isApproved
                    ? translate("yourApplicationIsApprovedAwaitingASpecificScheduleFrom_955")
                    : translate("yourScheduleWillAppearAfterApproval_956")}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {calendarUrl && (
                <a href={calendarUrl} target="_blank" rel="noopener noreferrer" className="block">
                  <Button
                    size="large"
                    icon={<CalendarPlus className="w-4 h-4" />}
                    className="w-full h-11 rounded-xl bg-white text-p-s800 hover:bg-white border-white font-bold"
                  >

                    {translate("addToGoogleCalendar_957")}
                  </Button>
                </a>
              )}
              {campaign?._id && (
                <Link href={`/campaigns/${campaign._id}`} className="block">
                  <Button
                    size="large"
                    icon={<ExternalLink className="w-4 h-4" />}
                    className="w-full h-11 rounded-xl bg-transparent text-p-s800 !border-white/40 hover:!border-white font-bold"
                  >

                    {translate("viewCampaign_566")}
                  </Button>
                </Link>
              )}
            </div>

            <p className="text-[11px] text-white/60 leading-relaxed flex items-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />

              {translate("allVolunteerActivitiesIncludeCoordinatorGuidanceAndProtection_958")}
            </p>
          </div>
        </div>
      </section>

      {/* ── TIẾN TRÌNH HỒ SƠ ── */}
      <DetailSection
        title={translate("volunteerApplicationProgress_959")}
        subtitle={translate("followEveryStepFromRegistrationToScheduleAssignment_960")}
        icon={<HandHeart className="w-4 h-4" />}
        extra={<StatusBadge type="volunteer" status={registration.status} />}
      >
        {isRejected || isCancelled ? (
          <Alert
            type={isRejected ? 'error' : 'warning'}
            showIcon
            message={isRejected ? translate("applicationRejected_961") : translate("registrationCancelled_922")}
            description={
              isRejected
                ? translate("coordinatorsCannotAssignYouToThisActivityTryA_962")
                : translate("yourRegistrationWasCancelledYouMayRegisterAgainIf_963")
            }
            className="rounded-xl"
          />
        ) : (
          <div className="pt-1 pb-2 overflow-x-auto">
            <Steps
              current={currentStep}
              items={steps}
              responsive
              className="min-w-[600px]"
            />
          </div>
        )}
      </DetailSection>

      {/* ── SỐ LIỆU NHANH ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatTile
          label={translate("applicationStatus_822")}
          value={<StatusBadge type="volunteer" status={registration.status} />}
          hint={
            isApproved
              ? translate("applicationApproved_964")
              : isRejected
                ? translate("applicationNotAccepted_965")
                : isCancelled
                  ? translate("registrationCancelled_922")
                  : translate("awaitingCoordinatorReview_966")
          }
          icon={<BadgeCheck className="w-4 h-4" />}
          tone={isApproved ? 'green' : isRejected || isCancelled ? 'rose' : 'amber'}
        />
        <StatTile
          label={translate("campaigns_250")}
          value={campaign?.title || '—'}
          hint={campaign?.location || translate("noLocationYet_967")}
          icon={<HandHeart className="w-4 h-4" />}
          tone="primary"
        />
        <StatTile
          label={translate("registrationDate_968")}
          value={formatDate(registration.createdAt)}
          hint={translate("updated_576", { value1: formatDateTime(registration.updatedAt) })}
          icon={<Calendar className="w-4 h-4" />}
          tone="slate"
        />
        <StatTile
          label={translate("assignedSchedule_951")}
          value={schedule?.date ? formatDate(schedule.date) : translate("notAssigned_969")}
          hint={schedule?.timeSlot || translate("awaitingACoordinatorUpdate_970")}
          icon={<Clock className="w-4 h-4" />}
          tone={hasSchedule ? 'sky' : 'amber'}
        />
      </div>

      {/* ── NỘI DUNG CHI TIẾT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <DetailSection
            title={translate("registrationInformation_971")}
            subtitle={translate("detailsProvidedInYourVolunteerApplication_972")}
            icon={<FileText className="w-4 h-4" />}
            extra={<StatusBadge type="volunteer" status={registration.status} />}
          >
            <InfoRow label={translate("applicationId_842")} mono>
              <CodeChip value={registration._id} label={translate("applicationId_843")} />
            </InfoRow>
            <InfoRow
              label={translate("status_568")}
              value={<StatusBadge type="volunteer" status={registration.status} />}
            />
            <InfoRow label={translate("campaigns_250")} value={campaign?.title || '—'} />
            <InfoRow label={translate("submissionDate_973")} value={formatDateTime(registration.createdAt)} />
            <InfoRow
              label={translate("reviewTime_974")}
              value={
                registration.reviewedAt
                  ? formatDateTime(registration.reviewedAt)
                  : translate("notReviewedYet_975")
              }
            />
            <InfoRow label={translate("lastUpdated_588")} value={formatDateTime(registration.updatedAt)} />
            <InfoRow label={translate("skillsStrengths_976")}>
              <span className="block text-left bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-3 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                {registration.skills || translate("youHaveNotSpecifiedYourSkills_977")}
              </span>
            </InfoRow>
            <InfoRow label={translate("availableTimes_978")}>
              <span className="block text-left bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-3 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                {registration.availabilityNote || translate("youHaveNotSpecifiedYourAvailability_979")}
              </span>
            </InfoRow>
          </DetailSection>

          <DetailSection
            title={translate("officialSchedule_980")}
            subtitle={translate("updatedByCoordinatorsAfterApplicationApproval_981")}
            icon={<Calendar className="w-4 h-4" />}
            tone={hasSchedule ? 'success' : 'default'}
            extra={
              calendarUrl ? (
                <a href={calendarUrl} target="_blank" rel="noopener noreferrer">
                  <Button
                    size="small"
                    icon={<CalendarPlus className="w-3.5 h-3.5" />}
                    className="rounded-lg text-xs"
                  >

                    {translate("addToCalendar_982")}
                  </Button>
                </a>
              ) : undefined
            }
          >
            {hasSchedule ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-p-s100 bg-p-s50/60 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-p-s700 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />  {translate("participationDate_983")}
                    </p>
                    <p className="text-sm font-black text-gray-900 mt-1.5">
                      {schedule?.date ? formatDate(schedule.date) : translate("notDetermined_984")}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />  {translate("timeSlot_985")}
                    </p>
                    <p className="text-sm font-black text-gray-900 mt-1.5">
                      {schedule?.timeSlot || translate("asAssigned_953")}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-sec-s100 bg-sec-s50/60 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-sec-s700 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />  {translate("location_986")}
                    </p>
                    <p className="text-sm font-black text-gray-900 mt-1.5 break-words">
                      {schedule?.location || translate("notDetermined_984")}
                    </p>
                  </div>
                </div>

                {schedule?.location && (
                  <Button
                    block
                    icon={<MapPin className="w-4 h-4" />}
                    onClick={handleCopyLocation}
                    className="rounded-xl"
                  >

                    {translate("copyMeetingLocation_987")}
                  </Button>
                )}

                <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-3.5 text-xs text-emerald-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />

                  {translate("arriveAtLeast15MinutesEarlyAndContactYour_988")}
                </div>
              </div>
            ) : (
              <InlineEmpty
                icon={<Calendar className="w-5 h-5" />}
                title={isApproved ? translate("approvedAwaitingSchedule_989") : translate("noAssignedScheduleYet_990")}
                description={
                  isApproved
                    ? translate("coordinatorsAreArrangingADateTimeAndLocationMatching_991")
                    : translate("yourScheduleAppearsOnlyAfterYourApplicationIsApproved_992")
                }
              />
            )}
          </DetailSection>

          <DetailSection
            title={translate("yourRegisteredCampaign_993")}
            subtitle={translate("campaignInformationAndDates_994")}
            icon={<HandHeart className="w-4 h-4" />}
            extra={
              campaign?._id ? (
                <Link href={`/campaigns/${campaign._id}`}>
                  <Button
                    size="small"
                    icon={<ExternalLink className="w-3.5 h-3.5" />}
                    className="rounded-lg text-xs"
                  >

                    {translate("openCampaign_600")}
                  </Button>
                </Link>
              ) : undefined
            }
          >
            {campaign ? (
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 border border-gray-100 shrink-0">
                    {campaign.bannerImage ? (
                      <img
                        src={campaign.bannerImage}
                        alt={campaign.title || translate("campaignImage_601")}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <HandHeart className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge type="campaign" status={campaign.status} />
                      {campaign.organization && (
                        <span className="text-[11px] font-semibold text-gray-500 bg-gray-100 rounded-full px-2 py-0.5">
                          {campaign.organization}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-black text-gray-900 leading-snug">
                      {campaign.title}
                    </h3>
                    {campaign.location && (
                      <p className="text-xs text-gray-500 inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" /> {campaign.location}
                      </p>
                    )}
                  </div>
                </div>

                {campaign.description && (
                  <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line bg-gray-50 border border-gray-100 rounded-2xl p-3.5">
                    {campaign.description}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">

                      {translate("start_995")}
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-1">
                      {campaign.startDate ? formatDate(campaign.startDate) : '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">

                      {translate("end_530")}
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-1">
                      {campaign.endDate ? formatDate(campaign.endDate) : '—'}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <InlineEmpty
                icon={<HandHeart className="w-5 h-5" />}
                title={translate("campaignInformationNotFound_605")}
                description={translate("theCampaignMayBeHiddenOrItsDetailsHave_606")}
              />
            )}
          </DetailSection>

          <DetailSection
            title={translate("reviewResult_996")}
            subtitle={translate("assignedStaffAndApplicationUpdateTime_997")}
            icon={<UserRound className="w-4 h-4" />}
            tone={isApproved ? 'success' : isRejected ? 'warning' : 'default'}
          >
            {reviewer ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-2xl bg-p-s50/60 border border-p-s100 p-4">
                  <div className="w-11 h-11 rounded-full bg-white border border-p-s200 text-p-s700 font-black flex items-center justify-center shrink-0">
                    {(reviewer.fullName || 'R').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">
                      {reviewer.fullName || translate("regiveCoordinator_851")}
                    </p>
                    {reviewer.email && (
                      <p className="text-[11px] text-gray-500 truncate">{reviewer.email}</p>
                    )}
                  </div>
                </div>
                <InfoRow
                  label={translate("reviewTime_974")}
                  value={registration.reviewedAt ? formatDateTime(registration.reviewedAt) : '—'}
                />
                <InfoRow
                  label={translate("result_853")}
                  value={<StatusBadge type="volunteer" status={registration.status} />}
                />
              </div>
            ) : (
              <InlineEmpty
                icon={<UserRound className="w-5 h-5" />}
                title={translate("noReviewResultYet_998")}
                description={translate("yourApplicationIsAwaitingAReviewOfYourSkills_999")}
              />
            )}

            {isRejected && (
              <Alert
                type="error"
                showIcon
                message={translate("whyMightAnApplicationBeDeclined_1000")}
                description={translate("theCampaignMayHaveEnoughVolunteersNeedDifferentSkills_1001")}
                className="rounded-xl mt-4"
              />
            )}
          </DetailSection>

          <DetailSection
            title={translate("prepareForYourVolunteerActivity_1002")}
            subtitle={translate("suggestionsToHelpYouParticipateSafelyAndEffectively_1003")}
            icon={<ListChecks className="w-4 h-4" />}
          >
            <ul className="space-y-3">
              {PREPARE_CHECKLIST.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50/50 px-3.5 py-3"
                >
                  <span className="w-6 h-6 rounded-lg bg-white border border-p-s200 text-p-s700 text-[11px] font-black flex items-center justify-center shrink-0">
                    {index + 1}
                  </span>
                  <span className="text-xs text-gray-700 leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-gray-400 mt-3 leading-relaxed flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />

              {translate("theseAreGeneralSuggestionsYourCampaignCoordinatorWillProvide_1004")}
            </p>
          </DetailSection>
        </div>

        {/* ── CỘT PHẢI: TIẾN TRÌNH / HỖ TRỢ ── */}
        <div className="space-y-6">
          <DetailSection
            title={translate("applicationProgress_873")}
            subtitle={translate("importantVolunteerRegistrationMilestones_1005")}
            icon={<Clock className="w-4 h-4" />}
          >
            <Timeline items={timelineItems} />
          </DetailSection>

          <DetailSection
            title={translate("contactSupport_1006")}
            subtitle={translate("yourCoordinatorIsReadyToAnswerQuestions_1007")}
            icon={<Sparkles className="w-4 h-4" />}
          >
            <ul className="space-y-3 text-xs text-gray-600 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-p-s600 mt-0.5 shrink-0" />

                {translate("eachAccountCanRegisterOncePerCampaign_1008")}
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-p-s600 mt-0.5 shrink-0" />

                {translate("tellYourCoordinatorAsSoonAsPossibleIfSomething_1009")}
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />

                {translate("doNotChangeTheLocationOrTimeWithoutApproval_1010")}
              </li>
            </ul>

            <div className="pt-4 space-y-2">
              <Link href="/support/new" className="block">
                <Button block icon={<HandHeart className="w-4 h-4" />} className="rounded-xl">

                  {translate("submitASupportRequest_641")}
                </Button>
              </Link>
              <Link href="/faq" className="block">
                <Button block icon={<FileText className="w-4 h-4" />} className="rounded-xl">

                  {translate("frequentlyAskedQuestions_642")}
                </Button>
              </Link>
            </div>
          </DetailSection>
        </div>
      </div>

      {/* ── THANH ĐIỀU HƯỚNG CUỐI TRANG ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
        <p className="text-xs text-gray-500 flex items-center gap-2 flex-wrap">
          <Hash className="w-3.5 h-3.5 text-gray-400" />

          {translate("applicationId_883")}
          <span className="font-mono font-bold text-gray-800">#{referenceCode}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/me/volunteers">
            <Button icon={<ArrowLeft className="w-4 h-4" />} className="rounded-xl">

              {translate("backToRegistrationList_1011")}
            </Button>
          </Link>
          {campaign?._id && (
            <Link href={`/campaigns/${campaign._id}`}>
              <Button
                type="primary"
                icon={<ExternalLink className="w-4 h-4" />}
                className="rounded-xl"
              >

                {translate("viewCampaign_566")}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
