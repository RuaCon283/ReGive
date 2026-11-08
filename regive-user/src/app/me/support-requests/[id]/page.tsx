'use client';
import { useTranslations } from "next-intl";
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Alert, Button, Modal, Steps, message } from 'antd';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  HandHeart,
  Hash,
  Info,
  LifeBuoy,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
} from 'lucide-react';
import { supportService } from '@/services/supportService';
import { SupportRequest } from '@/types';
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


export default function SupportRequestDetailPage() {
  const { formatDateTime } = useLocalizedFormat();
  const translate = useTranslations("ui");
  const URGENCY_CONFIG: Record<
    string,
    { label: string; className: string; description: string; tone: 'rose' | 'amber' | 'slate' }
  > = {
    high: {
      label: translate("highUrgency_776"),
      className: 'bg-rose-50 text-rose-700 border-rose-200',
      description: translate("needsPriorityHandlingAsSoonAsPossible_791"),
      tone: 'rose',
    },
    medium: {
      label: translate("medium_777"),
      className: 'bg-amber-50 text-amber-700 border-amber-200',
      description: translate("supportIsNeededSoonButIsNotYetUrgent_792"),
      tone: 'amber',
    },
    low: {
      label: translate("low_778"),
      className: 'bg-slate-100 text-slate-600 border-slate-200',
      description: translate("canBeHandledAccordingToTheCoordinationPlan_793"),
      tone: 'slate',
    },
  };

  const SUPPORT_STEPS = [
    { title: translate("submitRequest_794"), description: translate("yourRequestIsRecordedOnRegive_795") },
    { title: translate("applicationAssessment_796"), description: translate("coordinatorsReviewYourCircumstancesAndNeeds_797") },
    { title: translate("supportInProgress_798"), description: translate("resourcesAreBeingAllocatedToTheBeneficiary_799") },
    { title: translate("complete_546"), description: translate("theBeneficiaryConfirmsReceivingSupport_800") },
  ];

  const params = useParams();
  const id = params?.id as string;

  const [request, setRequest] = useState<SupportRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        const detail = await supportService.getById(id);
        if (!cancelled) setRequest(detail);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, translate("unableToLoadTheSupportRequest_801")));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, translate]);

  const handleConfirmReceived = async () => {
    if (!request) return;
    try {
      setConfirming(true);
      await supportService.confirmReceived(request._id);
      // Backend trả về hồ sơ chưa populate (beneficiary, campaign, handledBy) nên phải tải lại chi tiết.
      const refreshed = await supportService.getById(request._id);
      setRequest(refreshed);
      setConfirmOpen(false);
      message.success(translate("supportReceiptConfirmedThankYou_774"));
    } catch (err) {
      message.error(getErrorMessage(err, translate("confirmationFailed_775")));
    } finally {
      setConfirming(false);
    }
  };

  const beneficiary =
    request && request.beneficiary && typeof request.beneficiary === 'object'
      ? request.beneficiary
      : null;
  const handledBy =
    request && request.handledBy && typeof request.handledBy === 'object'
      ? request.handledBy
      : null;
  const campaign =
    request && request.campaign && typeof request.campaign === 'object'
      ? request.campaign
      : null;

  const referenceCode = request ? request._id.slice(-8).toUpperCase() : '';
  const isRejected = request?.status === 'rejected';
  const canConfirm =
    Boolean(request) &&
    ['approved', 'in_progress', 'completed'].includes(request!.status) &&
    !request!.receivedConfirmed;
  const urgency = URGENCY_CONFIG[request?.urgency || 'medium'] || URGENCY_CONFIG.medium;

  const currentStep = useMemo(() => {
    if (!request) return 0;
    if (request.status === 'pending') return 0;
    if (request.status === 'approved' || request.status === 'rejected') return 1;
    if (request.status === 'in_progress') return 2;
    return 3;
  }, [request]);

  const steps = (() =>
      SUPPORT_STEPS.map((step, index) => {
        if (index === 0) {
          return {
            title: step.title,
            description: (
              <span className="text-xs">
                {step.description}
                <span className="block text-[11px] text-gray-400 mt-0.5 font-mono">
                  {request ? formatDateTime(request.createdAt) : ''}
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
                {request?.handledAt && (
                  <span className="block text-[11px] text-gray-400 mt-0.5 font-mono">
                    {formatDateTime(request.handledAt)}
                  </span>
                )}
              </span>
            ),
          };
        }
        if (index === 3) {
          return {
            title: step.title,
            description: (
              <span className="text-xs">
                {step.description}
                {request?.receivedAt && (
                  <span className="block text-[11px] text-gray-400 mt-0.5 font-mono">
                    {formatDateTime(request.receivedAt)}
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
    if (!request) return [];
    const items: TimelineItem[] = [
      {
        phase: translate("step1_527"),
        title: translate("submitASupportRequest_641"),
        description: translate("yourRequestHasBeenRecordedOnRegive_802"),
        date: formatDateTime(request.createdAt),
        status: 'completed',
      },
    ];

    if (isRejected) {
      items.push({
        phase: translate("end_530"),
        title: translate("requestNotApproved_803"),
        description:
          request.reviewNote ||
          translate("theCoordinationTeamCannotMeetThisRequestYetContact_804"),
        date: formatDateTime(request.handledAt || request.updatedAt),
        status: 'completed',
      });
      return items;
    }

    items.push({
      phase: translate("step2_536"),
      title: translate("applicationAssessment_796"),
      description:
        request.reviewNote ||
        (request.status === 'pending'
          ? translate("coordinatorsAreReviewingYourCircumstancesAndSupportNeeds_805")
          : translate("yourApplicationHasBeenAssessedByCoordinators_806")),
      date: request.handledAt ? formatDateTime(request.handledAt) : undefined,
      status: request.status === 'pending' ? 'in_progress' : 'completed',
    });

    items.push({
      phase: translate("step3_541"),
      title: translate("coordinateSupport_807"),
      description:
        request.status === 'in_progress'
          ? translate("resourcesAreBeingAllocatedToYou_808")
          : request.status === 'completed'
            ? translate("supportActivitiesHaveStarted_809")
            : translate("supportActivitiesWillBeginAfterApproval_810"),
      status:
        request.status === 'in_progress'
          ? 'in_progress'
          : request.status === 'completed'
            ? 'completed'
            : 'upcoming',
    });

    items.push({
      phase: translate("complete_546"),
      title: request.receivedConfirmed ? translate("supportReceiptConfirmed_811") : translate("awaitingYourConfirmation_812"),
      description: request.receivedConfirmed
        ? translate("youConfirmedReceivingSupportFromRegive_813")
        : translate("afterReceivingSupportConfirmToCompleteYourApplication_814"),
      date: request.receivedAt ? formatDateTime(request.receivedAt) : undefined,
      status: request.receivedConfirmed ? 'completed' : 'upcoming',
    });

    return items;
  })();

  if (loading) {
    return (
      <DashboardLayout title={translate("supportRequestDetails_815")} subtitle={translate("loadingSupportApplication_816")}>
        <DetailSkeleton />
      </DashboardLayout>
    );
  }

  if (error || !request) {
    return (
      <DashboardLayout title={translate("supportRequestDetails_815")}>
        <div className="max-w-2xl mx-auto py-8 space-y-4">
          <DetailBreadcrumb
            items={[
              { label: translate("home_199"), href: '/' },
              { label: translate("supportRequests_466"), href: '/me/support-requests' },
              { label: translate("notFound_552") },
            ]}
          />
          <Alert
            type="error"
            showIcon
            message={translate("unableToDisplayTheSupportRequest_817")}
            description={error || translate("supportRequestDetailsNotFound_818")}
            className="rounded-2xl"
          />
          <Link href="/me/support-requests">
            <Button icon={<ArrowLeft className="w-4 h-4" />} className="rounded-xl">

              {translate("backToRequests_819")}
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={translate("supportRequestDetails_815")}
      subtitle={translate("application_820", { value1: referenceCode })}
    >
      <DetailBreadcrumb
        items={[
          { label: translate("home_199"), href: '/' },
          { label: translate("supportRequests_466"), href: '/me/support-requests' },
          { label: `#${referenceCode}` },
        ]}
      />

      {/* ── HERO ── */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-p-s900 via-p-s700 to-emerald-600 text-white shadow-xl shadow-p-s900/25">
        <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -left-12 bottom-0 w-48 h-48 rounded-full bg-white/10 blur-2xl" />

        <div className="relative p-6 sm:p-8 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 border border-white/25 rounded-full px-2.5 py-1">
                <LifeBuoy className="w-3.5 h-3.5" />  {translate("supportRequests_466")}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold border rounded-full px-2.5 py-1 ${urgency.className}`}
              >
                <AlertTriangle className="w-3.5 h-3.5" /> {urgency.label}
              </span>
              <StatusBadge type="support" status={request.status} />
            </div>

            <h1 className="text-2xl sm:text-3xl font-black leading-tight break-words">
              {request.title}
            </h1>

            <p className="text-sm text-white/80 leading-relaxed max-w-2xl whitespace-pre-line">
              {request.description}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />  {translate("submitted_821")} {formatDateTime(request.createdAt)}
              </span>
              {campaign?.title && (
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate max-w-[220px]">{campaign.title}</span>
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

                {translate("applicationStatus_822")}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusBadge type="support" status={request.status} />
                <span className="text-[11px] text-white/70">

                  {translate("updated_823")} {formatDateTime(request.updatedAt)}
                </span>
              </div>
              <p className="text-xs text-white/75 mt-2 leading-relaxed">
                {request.receivedConfirmed
                  ? translate("youConfirmedReceivingSupportYourApplicationIsComplete_824")
                  : isRejected
                    ? translate("yourRequestHasNotBeenApprovedSeeTheCoordinator_825")
                    : request.status === 'pending'
                      ? translate("yourApplicationIsAwaitingAssessment_826")
                      : translate("yourApplicationIsApprovedAndSupportIsInProgress_827")}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {canConfirm && (
                <Button
                  size="large"
                  icon={<CheckCircle2 className="w-4 h-4" />}
                  onClick={() => setConfirmOpen(true)}
                  className="w-full h-11 rounded-xl bg-white text-p-s800 hover:bg-white border-white font-bold"
                >

                  {translate("confirmSupportReceived_789")}
                </Button>
              )}

              <Link href="/support/new" className="block">
                <Button
                  size="large"
                  icon={<LifeBuoy className="w-4 h-4" />}
                  className="w-full h-11 rounded-xl bg-transparent !text-white !border-white/40 hover:!border-white font-bold"
                >

                  {translate("createANewRequest_828")}
                </Button>
              </Link>

              {campaign?._id && (
                <Link href={`/campaigns/${campaign._id}`} className="block">
                  <Button
                    size="large"
                    icon={<ExternalLink className="w-4 h-4" />}
                    className="w-full h-11 rounded-xl bg-transparent !text-white !border-white/40 hover:!border-white font-bold"
                  >

                    {translate("viewCampaign_566")}
                  </Button>
                </Link>
              )}
            </div>

            <p className="text-[11px] text-white/60 leading-relaxed flex items-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />

              {translate("yourApplicationIsVisibleOnlyToYouAndRegive_829")}
            </p>
          </div>
        </div>
      </section>

      {/* ── TIẾN TRÌNH HỒ SƠ ── */}
      <DetailSection
        title={translate("requestProgress_830")}
        subtitle={translate("followEachAssessmentAndResourceAllocationStep_831")}
        icon={<LifeBuoy className="w-4 h-4" />}
        extra={<StatusBadge type="support" status={request.status} />}
      >
        {isRejected ? (
          <Alert
            type="error"
            showIcon
            message={translate("requestNotApproved_803")}
            description={
              request.reviewNote ||
              translate("theCoordinationTeamCannotMeetThisRequestYetContact_804")
            }
            className="rounded-xl"
          />
        ) : (
          <div className="pt-1 pb-2 overflow-x-auto">
            <Steps current={currentStep} items={steps} responsive className="min-w-[580px]" />
          </div>
        )}
      </DetailSection>

      {/* ── SỐ LIỆU NHANH ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatTile
          label={translate("status_568")}
          value={<StatusBadge type="support" status={request.status} />}
          hint={
            request.receivedConfirmed
              ? translate("supportReceiptConfirmed_811")
              : isRejected
                ? translate("applicationNotApproved_832")
                : request.status === 'pending'
                  ? translate("awaitingAssessment_833")
                  : translate("supportIsBeingCoordinated_834")
          }
          icon={<BadgeCheck className="w-4 h-4" />}
          tone={
            request.receivedConfirmed
              ? 'green'
              : isRejected
                ? 'rose'
                : request.status === 'pending'
                  ? 'amber'
                  : 'sky'
          }
        />
        <StatTile
          label={translate("priority_835")}
          value={urgency.label}
          hint={urgency.description}
          icon={<AlertTriangle className="w-4 h-4" />}
          tone={urgency.tone}
        />
        <StatTile
          label={translate("relatedCampaign_836")}
          value={campaign?.title || translate("noLinkedCampaign_837")}
          hint={
            campaign?.status
              ? translate("linkedToTheCampaignUnderReview_838")
              : translate("independentSupportRequest_839")
          }
          icon={<HandHeart className="w-4 h-4" />}
          tone="primary"
        />
        <StatTile
          label={translate("submittedOn_575")}
          value={formatDateTime(request.createdAt)}
          hint={translate("updated_576", { value1: formatDateTime(request.updatedAt) })}
          icon={<Calendar className="w-4 h-4" />}
          tone="slate"
        />
      </div>

      {/* ── NỘI DUNG CHI TIẾT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <DetailSection
            title={translate("requestContent_840")}
            subtitle={translate("allInformationSubmittedToCoordinators_841")}
            icon={<FileText className="w-4 h-4" />}
            extra={<StatusBadge type="support" status={request.status} />}
          >
            <InfoRow label={translate("applicationId_842")} mono>
              <CodeChip value={request._id} label={translate("applicationId_843")} />
            </InfoRow>
            <InfoRow label={translate("title_844")} value={request.title} />
            <InfoRow label={translate("priority_835")}>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold border rounded-full px-2.5 py-1 ${urgency.className}`}
              >
                <AlertTriangle className="w-3.5 h-3.5" /> {urgency.label}
              </span>
            </InfoRow>
            <InfoRow
              label={translate("status_568")}
              value={<StatusBadge type="support" status={request.status} />}
            />
            <InfoRow
              label={translate("relatedCampaign_836")}
              value={campaign?.title || translate("notLinkedToASpecificCampaign_845")}
            />
            <InfoRow label={translate("submittedOn_575")} value={formatDateTime(request.createdAt)} />
            <InfoRow label={translate("lastUpdated_588")} value={formatDateTime(request.updatedAt)} />
            <InfoRow label={translate("detailedDescription_127")}>
              <span className="block text-left bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-3 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                {request.description}
              </span>
            </InfoRow>
          </DetailSection>

          <DetailSection
            title={translate("coordinatorResponse_846")}
            subtitle={translate("assessmentNotesAndApplicationHandling_847")}
            icon={<MessageSquare className="w-4 h-4" />}
            tone={request.reviewNote ? 'info' : 'default'}
          >
            {request.reviewNote ? (
              <div className="rounded-2xl bg-sky-50/70 border border-sky-100 p-4 text-sm text-sky-900 leading-relaxed whitespace-pre-line">
                {request.reviewNote}
              </div>
            ) : (
              <InlineEmpty
                icon={<MessageSquare className="w-5 h-5" />}
                title={translate("noResponseYet_848")}
                description={
                  request.status === 'pending'
                    ? translate("coordinatorsAreAssessingYourApplicationAndWillRespondAs_849")
                    : translate("thisApplicationHasNoAssessmentNotes_850")
                }
              />
            )}

            <div className="mt-4">
              {handledBy ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-2xl bg-p-s50/60 border border-p-s100 p-4">
                    <div className="w-11 h-11 rounded-full bg-white border border-p-s200 text-p-s700 font-black flex items-center justify-center shrink-0">
                      {(handledBy.fullName || 'R').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {handledBy.fullName || translate("regiveCoordinator_851")}
                      </p>
                      {handledBy.email && (
                        <p className="text-[11px] text-gray-500 truncate">{handledBy.email}</p>
                      )}
                    </div>
                  </div>
                  <InfoRow
                    label={translate("processingTime_631")}
                    value={
                      request.handledAt ? formatDateTime(request.handledAt) : translate("notUpdatedYet_852")
                    }
                  />
                  <InfoRow
                    label={translate("result_853")}
                    value={<StatusBadge type="support" status={request.status} />}
                  />
                </div>
              ) : (
                <InlineEmpty
                  icon={<UserRound className="w-5 h-5" />}
                  title={translate("noCoordinatorAssignedYet_854")}
                  description={translate("yourApplicationIsAwaitingStaffAssignment_855")}
                />
              )}
            </div>
          </DetailSection>

          <DetailSection
            title={translate("beneficiaryInformation_856")}
            subtitle={translate("contactInformationUsedToArrangeSupport_857")}
            icon={<Users className="w-4 h-4" />}
          >
            {beneficiary ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl bg-emerald-50/60 border border-emerald-100 p-4">
                  <div className="w-11 h-11 rounded-full bg-white border border-emerald-200 text-emerald-700 font-black flex items-center justify-center shrink-0">
                    {(beneficiary.fullName || 'B').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">
                      {beneficiary.fullName || translate("beneficiaries_206")}
                    </p>
                    <p className="text-[11px] text-gray-500">

                      {translate("regiveSupportRequestApplication_858")}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" /> Email
                    </p>
                    <p className="text-sm font-semibold text-gray-900 mt-1 break-all">
                      {beneficiary.email || '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />  {translate("phoneNumber_722")}
                    </p>
                    <p className="text-sm font-semibold text-gray-900 mt-1 font-mono">
                      {beneficiary.phone || '—'}
                    </p>
                  </div>
                </div>

                <InfoRow label={translate("contactAddress_859")} value={beneficiary.address || '—'} />
                <InfoRow
                  label={translate("householdMembers_860")}
                  value={beneficiary.beneficiaryInfo?.householdSize ?? '—'}
                  hint={translate("informationYouProvidedWhenRegisteringYourAccount_861")}
                />
                <InfoRow
                  label={translate("circumstances_862")}
                  value={beneficiary.beneficiaryInfo?.note || '—'}
                />
              </div>
            ) : (
              <InlineEmpty
                icon={<Users className="w-5 h-5" />}
                title={translate("beneficiaryInformationNotFound_863")}
                description={translate("beneficiaryDataHasNotBeenSynchronizedOrHasChanged_864")}
              />
            )}
          </DetailSection>

          <DetailSection
            title={translate("confirmSupportReceived_789")}
            subtitle={translate("theFinalStepToCompleteYourSupportRequest_865")}
            icon={<CheckCircle2 className="w-4 h-4" />}
            tone={request.receivedConfirmed ? 'success' : 'default'}
          >
            {request.receivedConfirmed ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4" />  {translate("youConfirmedReceivingSupport_866")}
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed">

                  {translate("confirmationTime_867")}{' '}
                  <span className="font-semibold">
                    {request.receivedAt ? formatDateTime(request.receivedAt) : '—'}
                  </span>
                </p>
                <p className="text-xs text-emerald-900 leading-relaxed">

                  {translate("thankYouForYourFeedbackYourApplicationIsMarked_868")}
                </p>
              </div>
            ) : canConfirm ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4 text-xs text-amber-900 leading-relaxed flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />

                  {translate("afterReceivingSupportConfirmSoCoordinatorsCanUpdateYour_869")}
                </div>
                <Button
                  type="primary"
                  block
                  size="large"
                  icon={<CheckCircle2 className="w-4 h-4" />}
                  onClick={() => setConfirmOpen(true)}
                  className="rounded-xl"
                >

                  {translate("confirmSupportReceived_789")}
                </Button>
              </div>
            ) : (
              <InlineEmpty
                icon={<Clock className="w-5 h-5" />}
                title={
                  isRejected ? translate("applicationNotApproved_832") : translate("receiptCannotBeConfirmedYet_870")
                }
                description={
                  isRejected
                    ? translate("thisRequestWasNotApprovedSoThereIsNo_871")
                    : translate("youCanConfirmAfterApprovalAndOnceSupportBegins_872")
                }
              />
            )}
          </DetailSection>
        </div>

        {/* ── CỘT PHẢI: TIẾN TRÌNH / QUY TRÌNH / HỖ TRỢ ── */}
        <div className="space-y-6">
          <DetailSection
            title={translate("applicationProgress_873")}
            subtitle={translate("yourSupportRequestMilestones_874")}
            icon={<Clock className="w-4 h-4" />}
          >
            <Timeline items={timelineItems} />
          </DetailSection>

          <DetailSection
            title={translate("requestHandlingProcess_875")}
            subtitle={translate("regiveHandlesApplicationsIn4TransparentSteps_876")}
            icon={<Sparkles className="w-4 h-4" />}
          >
            <ol className="space-y-3">
              {SUPPORT_STEPS.map((step, index) => (
                <li key={step.title} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-p-s50 border border-p-s200 text-p-s700 text-[11px] font-black flex items-center justify-center shrink-0">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900">{step.title}</p>
                    <p className="text-[11px] text-gray-500 leading-relaxed mt-0.5">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </DetailSection>

          <DetailSection
            title={translate("needMoreHelp_877")}
            subtitle={translate("theCoordinationTeamIsReadyToListen_878")}
            icon={<LifeBuoy className="w-4 h-4" />}
          >
            <ul className="space-y-3 text-xs text-gray-600 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-p-s600 mt-0.5 shrink-0" />

                {translate("submitANewRequestIfYourCircumstancesOrNeeds_879")}
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-p-s600 mt-0.5 shrink-0" />

                {translate("includeYourApplicationIdWhenContactingUsForFaster_880")}
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />

                {translate("doNotShareApplicationInformationWithUnrelatedParties_881")}
              </li>
            </ul>

            <div className="pt-4 space-y-2">
              <Link href="/support/new" className="block">
                <Button block icon={<LifeBuoy className="w-4 h-4" />} className="rounded-xl">

                  {translate("createANewSupportRequest_882")}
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
          <Link href="/me/support-requests">
            <Button icon={<ArrowLeft className="w-4 h-4" />} className="rounded-xl">

              {translate("backToRequestList_884")}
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

      {/* ── MODAL XÁC NHẬN ĐÃ NHẬN HỖ TRỢ ── */}
      <Modal
        title={translate("confirmSupportReceived_789")}
        open={confirmOpen}
        onCancel={() => {
          if (!confirming) setConfirmOpen(false);
        }}
        onOk={handleConfirmReceived}
        confirmLoading={confirming}
        okText={translate("iHaveReceivedSupport_885")}
        cancelText={translate("later_886")}
        okButtonProps={{ className: 'rounded-xl' }}
        cancelButtonProps={{ className: 'rounded-xl' }}
        destroyOnHidden
      >
        <div className="py-2 space-y-3 text-sm text-gray-600">
          <Alert
            type="warning"
            showIcon
            message={translate("thisConfirmationCannotBeUndone_887")}
            description={translate("onlyConfirmOnceYouHaveActuallyReceivedSupportFrom_888")}
            className="rounded-xl"
          />
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-1 text-xs">
            <p>
              <span className="text-gray-500">{translate("applicationId_883")} </span>
              <span className="font-mono font-bold text-gray-900">#{referenceCode}</span>
            </p>
            <p>
              <span className="text-gray-500">{translate("title_889")} </span>
              <span className="font-semibold text-gray-900">{request.title}</span>
            </p>
            <p>
              <span className="text-gray-500">{translate("priority_890")} </span>
              <span className="font-semibold text-gray-900">{urgency.label}</span>
            </p>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
