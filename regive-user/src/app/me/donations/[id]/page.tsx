'use client';
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Alert, Button, Image as AntImage, Tag, message } from 'antd';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  FileText,
  Hash,
  Heart,
  Image as ImageIcon,
  Info,
  MapPin,
  Package,
  Receipt,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wallet,
  XCircle,
} from 'lucide-react';
import { donationService } from '@/services/donationService';
import { paymentService } from '@/services/paymentService';
import { Donation, Payment } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { getErrorMessage } from '@/lib/errors';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ProgressBar } from '@/components/shared/ProgressBar';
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
type DonationCampaignRef = {
  _id?: string;
  title?: string;
  status?: string;
  location?: string;
  bannerImage?: string;
  targetAmount?: number;
  raisedAmount?: number;
};



export default function DonationDetailPage() {
  const { formatDate, formatDateTime, formatVND } = useLocalizedFormat();
  const translate = useTranslations("ui");
  const PRODUCT_CATEGORY_LABELS: Record<string, string> = {
    clothing: translate("clothingFashion_516"),
    books_stationery: translate("booksStationery_517"),
    electronics: translate("electronicsAppliances_518"),
    toys: translate("toysEducation_519"),
    essentials: translate("essentials_520"),
    other: translate("other_76"),
  };

  const DONATION_STATUS_HINT: Record<string, string> = {
    pending: translate("awaitingCoordinatorConfirmation_521"),
    confirmed: translate("confirmedAwaitingPaymentOrFurtherProcessing_522"),
    processing: translate("beingInspectedAndReceived_523"),
    completed: translate("completedAndRecordedForTheCampaign_524"),
    rejected: translate("thisRequestWasNotAccepted_525"),
  };

  const getPaymentRefId = (payment: Payment): string | null => {
    const ref = payment.donation;
    if (!ref) return null;
    if (typeof ref === 'string') return ref;
    return ref._id || null;
  };

  const params = useParams();
  const id = params?.id as string;

  const [donation, setDonation] = useState<Donation | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        const detail = await donationService.getById(id);
        if (cancelled) return;
        setDonation(detail);

        try {
          const payments = await paymentService.getMyPayments();
          if (cancelled) return;
          setPayment(payments.find((item) => getPaymentRefId(item) === detail._id) || null);
        } catch {
          if (!cancelled) setPayment(null);
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, translate("unableToLoadDonationDetails_526")));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, translate]);

  const handlePayNow = async () => {
    if (!donation) return;
    try {
      setPaying(true);
      const session =
        payment ||
        (await paymentService.create({ purpose: 'donation', donationId: donation._id }));
      const paymentId = session.id || session._id;
      window.location.href = session.checkoutUrl || `/payments/${paymentId}/checkout`;
    } catch (err) {
      message.error(getErrorMessage(err, translate("unableToCreateAPaymentSession_502")));
      setPaying(false);
    }
  };

  const campaignRef = donation?.campaign;
  const campaign =
    campaignRef && typeof campaignRef === 'object' ? (campaignRef as DonationCampaignRef) : null;

  const isProduct = donation?.type === 'product';
  const productInfo = donation?.productInfo;
  const images = (productInfo?.images || []).filter(Boolean);
  const referenceCode = donation ? donation._id.slice(-8).toUpperCase() : '';
  const displayValue = isProduct ? productInfo?.estimatedValue || 0 : donation?.amount || 0;
  const isMoneyPending = !isProduct && donation?.status === 'pending';
  const paymentId = payment ? payment.id || payment._id : null;
  const processedBy =
    donation && donation.processedBy && typeof donation.processedBy === 'object'
      ? donation.processedBy
      : null;

  const timelineItems: TimelineItem[] = (() => {
    if (!donation) return [];
    const rank: Record<string, number> = {
      pending: 0,
      confirmed: 1,
      processing: 2,
      completed: 3,
    };
    const current = donation.status === 'rejected' ? -1 : rank[donation.status] ?? 0;
    const product = donation.type === 'product';

    if (donation.status === 'rejected') {
      return [
        {
          phase: translate("step1_527"),
          title: translate("donationRequestSubmitted_528"),
          description: translate("yourInformationHasBeenRecorded_529"),
          date: formatDateTime(donation.createdAt),
          status: 'completed',
        },
        {
          phase: translate("end_530"),
          title: translate("requestNotAccepted_531"),
          description:
            translate("theCoordinationTeamDeclinedThisRequestContactTheCampaign_532"),
          date: formatDateTime(donation.processedAt || donation.updatedAt),
          status: 'completed',
        },
      ];
    }

    return [
      {
        phase: translate("step1_527"),
        title: translate("submitDonationRequest_533"),
        description: product
          ? translate("yourItemDonationDetailsHaveBeenRecorded_534")
          : translate("yourMoneyDonationHasBeenRecorded_535"),
        date: formatDateTime(donation.createdAt),
        status: 'completed',
      },
      {
        phase: translate("step2_536"),
        title: product ? translate("awaitingItemCollection_537") : translate("awaitingDonationConfirmation_538"),
        description: product
          ? translate("theReceivingTeamWillContactYouToArrangeCollection_539")
          : translate("coordinatorsVerifyTheDetailsBeforeRecordingYourDonation_540"),
        date: current >= 1 ? formatDateTime(donation.updatedAt) : undefined,
        status: current >= 1 ? 'completed' : 'in_progress',
      },
      {
        phase: translate("step3_541"),
        title: product ? translate("inspectionStorage_542") : translate("paymentReconciliation_543"),
        description: product
          ? translate("itemsAreSortedAssessedAndStoredInTheRegive_544")
          : translate("yourDonationIsConfirmedThroughRegiveSPaymentGateway_545"),
        date: current >= 2 ? formatDateTime(donation.processedAt || donation.updatedAt) : undefined,
        status: current >= 2 ? 'completed' : current === 1 ? 'in_progress' : 'upcoming',
      },
      {
        phase: translate("complete_546"),
        title: translate("donationComplete_547"),
        description: translate("yourDonationIsRecordedForTheCampaignAndIn_548"),
        date: donation.processedAt ? formatDateTime(donation.processedAt) : undefined,
        status: current >= 3 ? 'completed' : 'upcoming',
      },
    ];
  })();

  if (loading) {
    return (
      <DashboardLayout title={translate("donationDetails_549")} subtitle={translate("loadingDonationDetails_550")}>
        <DetailSkeleton />
      </DashboardLayout>
    );
  }

  if (error || !donation) {
    return (
      <DashboardLayout title={translate("donationDetails_549")}>
        <div className="max-w-2xl mx-auto py-8 space-y-4">
          <DetailBreadcrumb
            items={[
              { label: translate("home_199"), href: '/' },
              { label: translate("donationHistory_551"), href: '/me/donations' },
              { label: translate("notFound_552") },
            ]}
          />
          <Alert
            type="error"
            showIcon
            message={translate("unableToDisplayThisDonation_553")}
            description={error || translate("donationDetailsNotFound_554")}
            className="rounded-2xl"
          />
          <Link href="/me/donations">
            <Button icon={<ArrowLeft className="w-4 h-4" />} className="rounded-xl">

              {translate("backToDonationHistory_555")}
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={translate("donationDetails_549")} subtitle={translate("reference_556", { value1: referenceCode })}>
      <DetailBreadcrumb
        items={[
          { label: translate("home_199"), href: '/' },
          { label: translate("donationHistory_551"), href: '/me/donations' },
          { label: `#${referenceCode}` },
        ]}
      />

      {/* ── HERO ── */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-p-s800 via-p-s700 to-p-s500 text-white shadow-xl shadow-p-s800/20">
        <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -left-10 bottom-0 w-40 h-40 rounded-full bg-sec-s400/20 blur-2xl" />

        <div className="relative p-6 sm:p-8 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 border border-white/25 rounded-full px-2.5 py-1">
                {isProduct ? <Package className="w-3.5 h-3.5" /> : <Heart className="w-3.5 h-3.5" />}
                {isProduct ? translate("donateItems_170") : translate("moneyDonation_557")}
              </span>
              {donation.isAnonymous && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 border border-white/25 rounded-full px-2.5 py-1">
                  <ShieldCheck className="w-3.5 h-3.5" />  {translate("anonymous_165")}
                </span>
              )}
              <StatusBadge type="donation" status={donation.status} />
            </div>

            <h1 className="text-2xl sm:text-3xl font-black leading-tight break-words">
              {isProduct ? productInfo?.name || translate("donatedItems_558") : translate("campaignContribution_559")}
            </h1>

            <p className="text-sm text-white/80 leading-relaxed max-w-2xl whitespace-pre-line">
              {isProduct
                ? productInfo?.description || translate("thankYouForDonatingItemsToThisCampaign_560")
                : donation.note || translate("thankYouForSupportingThisCampaign_561")}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> {formatDateTime(donation.createdAt)}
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
                {isProduct ? translate("estimatedValue_562") : translate("donationAmount_563")}
              </p>
              <p className="text-3xl font-black mt-1 break-words">{formatVND(displayValue)}</p>
              {isProduct && (
                <p className="text-xs text-white/70 mt-1">

                  {translate("quantity_89")} {productInfo?.quantity || 1} ·{' '}
                  {PRODUCT_CATEGORY_LABELS[productInfo?.category || ''] || translate("uncategorized_564")}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {isMoneyPending && (
                <Button
                  size="large"
                  loading={paying}
                  icon={<CreditCard className="w-4 h-4" />}
                  onClick={handlePayNow}
                  className="w-full h-11 rounded-xl bg-white text-p-s800 hover:bg-white border-white font-bold"
                >
                  {paymentId ? translate("continueToPayment_565") : translate("payNow_514")}
                </Button>
              )}
              {campaign?._id && (
                <Link href={`/campaigns/${campaign._id}`} className="block">
                  <Button
                    size="large"
                    icon={<ExternalLink className="w-4 h-4" />}
                    className="w-full h-11 rounded-xl bg-transparent !text-p-s800 !border-white/40 hover:!border-white font-bold"
                  >

                    {translate("viewCampaign_566")}
                  </Button>
                </Link>
              )}
            </div>

            <p className="text-[11px] text-white/60 leading-relaxed flex items-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />

              {translate("allDonationsAreRecordedInRegiveSTransparencyLedger_567")}
            </p>
          </div>
        </div>
      </section>

      {/* ── SỐ LIỆU NHANH ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatTile
          label={translate("status_568")}
          value={<StatusBadge type="donation" status={donation.status} />}
          hint={DONATION_STATUS_HINT[donation.status]}
          icon={<BadgeCheck className="w-4 h-4" />}
          tone={
            donation.status === 'rejected'
              ? 'rose'
              : donation.status === 'completed'
                ? 'green'
                : 'amber'
          }
        />
        <StatTile
          label={translate("type_569")}
          value={isProduct ? translate("items_168") : translate("money_511")}
          hint={isProduct ? translate("items_570", { value1: productInfo?.quantity || 1 }) : translate("bankTransferPaymentGateway_571")}
          icon={isProduct ? <Package className="w-4 h-4" /> : <Wallet className="w-4 h-4" />}
          tone="sky"
        />
        <StatTile
          label={isProduct ? translate("estimatedValue_562") : translate("recordedValue_572")}
          value={formatVND(displayValue)}
          hint={isProduct ? translate("providedByYouWhenDonatingTheItems_573") : translate("theAmountYouEntered_574")}
          icon={<Receipt className="w-4 h-4" />}
          tone="primary"
        />
        <StatTile
          label={translate("submittedOn_575")}
          value={formatDate(donation.createdAt)}
          hint={translate("updated_576", { value1: formatDateTime(donation.updatedAt) })}
          icon={<Calendar className="w-4 h-4" />}
          tone="slate"
        />
      </div>

      {/* ── NỘI DUNG CHI TIẾT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <DetailSection
            title={translate("donationInformation_577")}
            subtitle={translate("allDetailsRecordedForThisTransaction_578")}
            icon={<FileText className="w-4 h-4" />}
            extra={<StatusBadge type="donation" status={donation.status} />}
          >
            <InfoRow label={translate("donationId_579")} mono>
              <CodeChip value={donation._id} label={translate("donationId_580")} />
            </InfoRow>
            <InfoRow label={translate("type_569")}>
              <Tag color={isProduct ? 'cyan' : 'blue'} className="font-semibold">
                {isProduct ? translate("donateItems_170") : translate("moneyDonation_557")}
              </Tag>
            </InfoRow>
            <InfoRow label={isProduct ? translate("itemName_581") : translate("amount_582")}>
              {isProduct ? (
                productInfo?.name || '—'
              ) : (
                <span className="text-base font-black text-p-s700">
                  {formatVND(donation.amount)}
                </span>
              )}
            </InfoRow>
            <InfoRow
              label={translate("status_568")}
              hint={DONATION_STATUS_HINT[donation.status]}
              value={<StatusBadge type="donation" status={donation.status} />}
            />
            <InfoRow
              label={translate("nameVisibility_583")}
              value={donation.isAnonymous ? translate("anonymous_165") : translate("public_584")}
              hint={
                donation.isAnonymous
                  ? translate("yourNameAppearsAsAnonymousDonorOnTheContribution_585")
                  : translate("yourNameIsShownPubliclyOnTheCampaignS_586")
              }
            />
            <InfoRow label={translate("campaigns_250")} value={campaign?.title || translate("unknown_587")} />
            <InfoRow label={translate("submittedOn_575")} value={formatDateTime(donation.createdAt)} />
            <InfoRow label={translate("lastUpdated_588")} value={formatDateTime(donation.updatedAt)} />
            <InfoRow label={translate("yourNotes_589")}>
              {donation.note ? (
                <span className="block text-left bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-3 text-sm italic text-gray-700 leading-relaxed whitespace-pre-line">
                  “{donation.note}”
                </span>
              ) : (
                '—'
              )}
            </InfoRow>
          </DetailSection>

          {isProduct && (
            <DetailSection
              title={translate("donatedItemDetails_590")}
              subtitle={translate("informationYouProvidedWithYourItemDonation_591")}
              icon={<Package className="w-4 h-4" />}
              extra={
                <span className="text-[11px] font-bold text-sec-s700 bg-sec-s50 border border-sec-s200 rounded-full px-2.5 py-1">
                  {productInfo?.quantity || 1}  {translate("items_329")}
                </span>
              }
            >
              {images.length > 0 ? (
                <AntImage.PreviewGroup>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
                    {images.map((src, index) => (
                      <AntImage
                        key={`${src}-${index}`}
                        src={src}
                        alt={translate("itemPhoto_592", { value1: index + 1 })}
                        width="100%"
                        height={140}
                        style={{ objectFit: 'cover', borderRadius: 14 }}
                      />
                    ))}
                  </div>
                </AntImage.PreviewGroup>
              ) : (
                <div className="mb-5">
                  <InlineEmpty
                    icon={<ImageIcon className="w-5 h-5" />}
                    title={translate("noPhotosAttached_593")}
                    description={translate("youHavenTUploadedItemPhotosReceivingStaffWill_594")}
                  />
                </div>
              )}

              <InfoRow label={translate("itemName_581")} value={productInfo?.name || '—'} />
              <InfoRow label={translate("quantity_114")} value={productInfo?.quantity || 1} />
              <InfoRow
                label={translate("category_318")}
                value={PRODUCT_CATEGORY_LABELS[productInfo?.category || ''] || translate("uncategorized_564")}
              />
              <InfoRow
                label={translate("estimatedValue_562")}
                value={
                  <span className="text-base font-black text-sec-s700">
                    {formatVND(productInfo?.estimatedValue || 0)}
                  </span>
                }
                hint={translate("thisIsYourEstimatedValueTheReceivingTeamWill_595")}
              />
              <InfoRow label={translate("condition_596")} value={productInfo?.conditionNote || translate("notSpecified_597")} />
              <InfoRow label={translate("detailedDescription_127")}>
                {productInfo?.description ? (
                  <span className="block text-left bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-3 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                    {productInfo.description}
                  </span>
                ) : (
                  '—'
                )}
              </InfoRow>
            </DetailSection>
          )}

          <DetailSection
            title={translate("receivingCampaign_598")}
            subtitle={translate("yourDonationIsRecordedDirectlyForThisCampaign_599")}
            icon={<Heart className="w-4 h-4" />}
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
                        <Heart className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge type="campaign" status={campaign.status} />
                      {campaign._id && (
                        <span className="text-[11px] text-gray-400 font-mono">
                          #{campaign._id.slice(-6)}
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

                {typeof campaign.targetAmount === 'number' && campaign.targetAmount > 0 ? (
                  <div className="rounded-2xl border border-p-s100 bg-p-s50/40 p-4">
                    <ProgressBar
                      current={campaign.raisedAmount || 0}
                      target={campaign.targetAmount}
                      currentLabel={translate("raised_204")}
                      targetLabel={translate("goal_602", { value1: formatVND(campaign.targetAmount) })}
                      suffix={
                        <span className="text-[11px] text-gray-500 font-semibold">

                          {translate("yourContributionHasBeenAddedToTheProgress_603")}
                        </span>
                      }
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4 text-xs text-gray-500 flex items-start gap-2">
                    <Info className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />

                    {translate("thisCampaignHasNotPublishedADetailedFundraisingGoal_604")}
                  </div>
                )}
              </div>
            ) : (
              <InlineEmpty
                icon={<Heart className="w-5 h-5" />}
                title={translate("campaignInformationNotFound_605")}
                description={translate("theCampaignMayBeHiddenOrItsDetailsHave_606")}
              />
            )}
          </DetailSection>

          <DetailSection
            title={translate("paymentReconciliation_543")}
            subtitle={translate("paymentStatusForThisDonation_607")}
            icon={<CreditCard className="w-4 h-4" />}
            tone="info"
            extra={payment ? <StatusBadge type="payment" status={payment.status} /> : undefined}
          >
            {isProduct ? (
              <div className="rounded-2xl bg-sky-50 border border-sky-100 p-4 text-sm text-sky-900 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-sky-600 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <p className="font-bold">{translate("itemDonationsDoNotRequireOnlinePayment_608")}</p>
                  <p className="text-xs leading-relaxed text-sky-800">

                    {translate("regiveSReceivingTeamWillUseYourContactDetails_609")}
                  </p>
                </div>
              </div>
            ) : payment ? (
              <div className="space-y-4">
                <div>
                  <InfoRow label={translate("paymentId_610")} mono>
                    <CodeChip value={payment.paymentCode} label={translate("paymentId_611")} />
                  </InfoRow>
                  <InfoRow
                    label={translate("amount_582")}
                    value={
                      <span className="text-base font-black text-p-s700">
                        {formatVND(payment.amount)}
                      </span>
                    }
                  />
                  <InfoRow
                    label={translate("status_568")}
                    value={<StatusBadge type="payment" status={payment.status} />}
                  />
                  <InfoRow label={translate("paymentGateway_612")} value={payment.provider || translate("internalSandbox_613")} />
                  <InfoRow
                    label={translate("paymentTime_614")}
                    value={payment.paidAt ? formatDateTime(payment.paidAt) : translate("notPaid_615")}
                  />
                  <InfoRow label={translate("sessionCreated_616")} value={formatDateTime(payment.createdAt)} />
                </div>

                {payment.status === 'pending' && paymentId && (
                  <Link href={`/payments/${paymentId}/checkout`} className="block">
                    <Button
                      type="primary"
                      block
                      size="large"
                      icon={<CreditCard className="w-4 h-4" />}
                      className="rounded-xl"
                    >

                      {translate("continueToPayment_565")}
                    </Button>
                  </Link>
                )}

                {payment.status === 'success' && (
                  <Alert
                    type="success"
                    showIcon
                    message={translate("paymentSuccessful_617")}
                    description={translate("yourDonationHasBeenRecordedForTheCampaign_618")}
                    className="rounded-xl"
                  />
                )}

                {payment.status === 'failed' && (
                  <Alert
                    type="error"
                    showIcon
                    message={translate("paymentFailed_619")}
                    description={translate("createANewPaymentSessionOrContactTheCoordination_620")}
                    className="rounded-xl"
                  />
                )}

                {payment.status === 'cancelled' && (
                  <Alert
                    type="warning"
                    showIcon
                    message={translate("paymentSessionCancelled_621")}
                    description={translate("youCanCreateANewPaymentSessionForThis_622")}
                    className="rounded-xl"
                  />
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <InlineEmpty
                  icon={<CreditCard className="w-5 h-5" />}
                  title={translate("noPaymentSession_623")}
                  description={translate("yourMoneyDonationMustBePaidBeforeItCan_624")}
                />
                {isMoneyPending && (
                  <Button
                    type="primary"
                    block
                    size="large"
                    loading={paying}
                    onClick={handlePayNow}
                    icon={<CreditCard className="w-4 h-4" />}
                    className="rounded-xl"
                  >

                    {translate("createPaymentSession_625")}
                  </Button>
                )}
              </div>
            )}
          </DetailSection>
        </div>

        {/* ── CỘT PHẢI: TIẾN TRÌNH / NGƯỜI XỬ LÝ / HỖ TRỢ ── */}
        <div className="space-y-6">
          <DetailSection
            title={translate("processingProgress_626")}
            subtitle={translate("statusMilestonesForThisDonation_627")}
            icon={<Clock className="w-4 h-4" />}
          >
            <Timeline items={timelineItems} />
          </DetailSection>

          <DetailSection
            title={translate("handledBy_628")}
            subtitle={translate("regiveStaffResponsibleForThisDonation_629")}
            icon={<UserRound className="w-4 h-4" />}
          >
            {processedBy ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-2xl bg-p-s50/60 border border-p-s100 p-4">
                  <div className="w-11 h-11 rounded-full bg-white border border-p-s200 text-p-s700 font-black flex items-center justify-center shrink-0">
                    {(processedBy.fullName || 'R').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">
                      {processedBy.fullName || translate("regiveStaff_630")}
                    </p>
                    {processedBy.email && (
                      <p className="text-[11px] text-gray-500 truncate">{processedBy.email}</p>
                    )}
                  </div>
                </div>
                <InfoRow
                  label={translate("processingTime_631")}
                  value={donation.processedAt ? formatDateTime(donation.processedAt) : translate("notProcessed_632")}
                />
                <InfoRow
                  label={translate("currentStatus_633")}
                  value={<StatusBadge type="donation" status={donation.status} />}
                />
              </div>
            ) : (
              <InlineEmpty
                icon={<UserRound className="w-5 h-5" />}
                title={translate("noStaffAssignedYet_634")}
                description={translate("yourDonationIsAwaitingAcceptanceAndAStatusUpdate_635")}
              />
            )}
          </DetailSection>

          <DetailSection
            title={translate("needHelp_636")}
            subtitle={translate("regiveIsHereToSupportYou_637")}
            icon={<Sparkles className="w-4 h-4" />}
          >
            <ul className="space-y-3 text-xs text-gray-600 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-p-s600 mt-0.5 shrink-0" />

                {translate("allDonationsAreReconciledAndRecordedInTheTransparency_638")}
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-p-s600 mt-0.5 shrink-0" />

                {translate("ifTheStatusHasNotUpdatedWithin24Hours_639")}
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />

                {translate("doNotShareTransactionIdsOrPaymentInformationWith_640")}
              </li>
            </ul>

            <div className="pt-4 space-y-2">
              <Link href="/support/new" className="block">
                <Button block icon={<Heart className="w-4 h-4" />} className="rounded-xl">

                  {translate("submitASupportRequest_641")}
                </Button>
              </Link>
              <Link href="/faq" className="block">
                <Button block icon={<Info className="w-4 h-4" />} className="rounded-xl">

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

          {translate("reference_643")}
          <span className="font-mono font-bold text-gray-800">#{referenceCode}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/me/donations">
            <Button icon={<ArrowLeft className="w-4 h-4" />} className="rounded-xl">

              {translate("backToDonations_644")}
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

