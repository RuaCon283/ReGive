'use client';

import { useTranslations } from "next-intl";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, Modal, Form, Input, InputNumber, Alert, message, Tag, Tabs, Tooltip } from 'antd';
import {
  Package,
  ShoppingBag,
  ArrowLeft,
  ShieldCheck,
  MapPin,
  CheckCircle,
  Truck,
  Sparkles,
  Award,
  HeartHandshake,
  Info,
  FileText,
  Leaf,
  RefreshCw,
  PhoneCall,
  Calendar,
  Box,
  Tag as TagIcon,
  Check,
  UserCheck,
  HelpCircle,
  Clock,
  Layers,
  Flame,
  BadgePercent,
  CheckCircle2,
} from 'lucide-react';
import { marketplaceService } from '@/services/marketplaceService';
import { orderService } from '@/services/orderService';
import { VerifyEmailNotice } from '@/components/shared/VerifyEmailNotice';
import { paymentService } from '@/services/paymentService';
import { Product } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ProductCard } from '@/components/shared/ProductCard';
import { DetailSkeleton } from '@/components/shared/LoadingSkeleton';
import { CommentSection } from '@/components/shared/CommentSection';

export default function ProductDetailPage() {
  const { formatVND, formatDate } = useLocalizedFormat();
  const translate = useTranslations("ui");

  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { user } = useAuthStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Buy Now modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    async function loadProductAndRelated() {
      try {
        setLoading(true);
        setError(null);
        const [data, allProducts] = await Promise.all([
          marketplaceService.getMarketplaceDetail(id),
          marketplaceService.listMarketplace().catch(() => []),
        ]);
        setProduct(data);
        if (data.images && data.images.length > 0) {
          setSelectedImage(data.images[0]);
        }
        setRelatedProducts(allProducts.filter((p) => p._id !== id).slice(0, 4));
      } catch (err: any) {
        setError(err.message || translate("productNotFound_332"));
      } finally {
        setLoading(false);
      }
    }
    loadProductAndRelated();
  }, [id, translate]);

  const handleOpenBuyModal = () => {
    if (!user) {
      message.info(translate("pleaseSignInToMakeAPurchase_333"));
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setModalOpen(true);
  };

  const handleConfirmOrder = async (values: any) => {
    if (!product) return;
    try {
      setPlacingOrder(true);
      setOrderError(null);

      // 1. Create order
      const order = await orderService.create({
        productId: product._id,
        quantity,
        shippingAddress: values.shippingAddress,
        phone: values.phone,
        note: values.note,
      });

      // 2. Create payment
      const payment = await paymentService.create({
        purpose: 'order',
        orderId: order._id,
      });

      message.success(translate("orderCreatedRedirectingToPayment_334"));
      setModalOpen(false);

      const paymentId = payment.id || payment._id;
      window.location.href = payment.checkoutUrl || `/payments/${paymentId}/checkout`;
    } catch (err: any) {
      setOrderError(err.message || translate("unableToPlaceYourOrder_335"));
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <DetailSkeleton />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <Alert
          message={translate("productNotFound_332")}
          description={error || translate("thisProductIsNoLongerAvailableOnTheMarketplace_336")}
          type="error"
          showIcon
          className="mb-6 rounded-2xl"
        />
        <Button onClick={() => router.push('/marketplace')} icon={<ArrowLeft className="w-4 h-4" />}>

          {translate("backToProducts_337")}
        </Button>
      </div>
    );
  }

  const hasImage = Boolean(selectedImage || (product.images && product.images.length > 0));
  const activeImage = selectedImage || (product.images ? product.images[0] : '');
  const totalPrice = product.price * quantity;
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  // Donation story details fallback
  const donorDisplayName =
    product.donationStory?.donorName ||
    (typeof product.donation === 'object' && product.donation?.donor && !product.donation?.isAnonymous
      ? typeof product.donation.donor === 'object'
        ? product.donation.donor.fullName
        : translate("regiveDonor_338")
      : product.donationStory?.isAnonymous || (typeof product.donation === 'object' && product.donation?.isAnonymous)
      ? translate("anonymousDonor_163")
      : translate("regiveCommunity_339"));

  const donorMessageText =
    product.donationStory?.donorMessage ||
    (typeof product.donation === 'object' && product.donation?.note) ||
    translate("thisGiftWasDonatedToShareKindnessAndEncouragement_340");

  const intakeLocationText =
    product.donationStory?.intakeLocation ||
    product.storageLocation ||
    translate("regiveCentralReceivingCoordinationStation_341");

  // Quality score & inspection — chỉ dùng dữ liệu kiểm định thật, không bịa điểm mặc định
  const inspectionScore = product.inspectionReport?.score;
  const inspectorName =
    product.inspectionReport?.inspectorName ||
    (typeof product.reviewedBy === 'object' ? product.reviewedBy?.fullName : null);
  const inspectedDate = product.inspectionReport?.inspectedAt || product.reviewedAt || product.createdAt;

  // Tabs items definition
  const tabItems = [
    {
      key: 'specs',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-sm">
          <Layers className="w-4 h-4" />

          {translate("specificationsFeatures_342")}
        </span>
      ),
      children: (
        <div className="space-y-6 pt-3">
          {/* Specifications Table */}
          {product.specifications && product.specifications.length > 0 ? (
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
              <h4 className="font-bold text-gray-900 text-sm mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-p-s600" />

                {translate("detailedItemSpecifications_343")}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
                {product.brand && (
                  <div className="flex justify-between py-1.5 border-b border-gray-200/60">
                    <span className="text-gray-500">{translate("brandManufacturer_344")}</span>
                    <span className="font-semibold text-gray-900 text-right">{product.brand}</span>
                  </div>
                )}
                {product.origin && (
                  <div className="flex justify-between py-1.5 border-b border-gray-200/60">
                    <span className="text-gray-500">{translate("origin_345")}</span>
                    <span className="font-semibold text-gray-900 text-right">{product.origin}</span>
                  </div>
                )}
                {product.material && (
                  <div className="flex justify-between py-1.5 border-b border-gray-200/60">
                    <span className="text-gray-500">{translate("material_346")}</span>
                    <span className="font-semibold text-gray-900 text-right">{product.material}</span>
                  </div>
                )}
                {product.color && (
                  <div className="flex justify-between py-1.5 border-b border-gray-200/60">
                    <span className="text-gray-500">{translate("color_347")}</span>
                    <span className="font-semibold text-gray-900 text-right">{product.color}</span>
                  </div>
                )}
                {product.weight && (
                  <div className="flex justify-between py-1.5 border-b border-gray-200/60">
                    <span className="text-gray-500">{translate("weight_348")}</span>
                    <span className="font-semibold text-gray-900 text-right">{product.weight}</span>
                  </div>
                )}
                {product.dimensions && product.dimensions.length && product.dimensions.width ? (
                  <div className="flex justify-between py-1.5 border-b border-gray-200/60">
                    <span className="text-gray-500">{translate("dimensionsLWH_349")}</span>
                    <span className="font-semibold text-gray-900 text-right">
                      {product.dimensions.length}  {translate("message_350")} {product.dimensions.width}  {translate("message_350")} {product.dimensions.height || 0}{' '}
                      {product.dimensions.unit || 'cm'}
                    </span>
                  </div>
                ) : null}
                {product.specifications.map((spec, idx) => (
                  <div key={idx} className="flex justify-between py-1.5 border-b border-gray-200/60">
                    <span className="text-gray-500">{spec.key}:</span>
                    <span className="font-semibold text-gray-900 text-right">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between py-1 border-b border-gray-200/60">
                <span className="text-gray-500">{translate("category_351")}</span>
                <span className="font-semibold text-gray-900 capitalize">{product.category}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-200/60">
                <span className="text-gray-500">{translate("condition_90")}</span>
                <span className="font-semibold text-gray-900 uppercase">{product.condition || translate("good_352")}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-200/60">
                <span className="text-gray-500">{translate("quality_107")}</span>
                <span className="font-semibold text-gray-900 capitalize">{product.quality || 'Cao'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-200/60">
                <span className="text-gray-500">{translate("itemCodeSku_353")}</span>
                <span className="font-semibold text-gray-900">{product.sku || product._id.slice(-8).toUpperCase()}</span>
              </div>
            </div>
          )}

          {/* Full Detailed Description */}
          <div>
            <h4 className="font-bold text-gray-900 text-sm mb-2">{translate("detailedDescriptionFromRegive_354")}</h4>
            <div className="prose max-w-none text-gray-700 bg-white p-5 rounded-2xl border border-gray-100 leading-relaxed whitespace-pre-line text-sm">
              {product.description ||
                translate("thisDonatedItemHasBeenInspectedAndApprovedFor_355")}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'inspection',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-sm">
          <ShieldCheck className="w-4 h-4 text-p-s600" />

          {translate("inspectionAiReport_356")}
        </span>
      ),
      children: (
        <div className="space-y-6 pt-3">
          {/* Quality Rating Overview Header */}
          <div className="bg-gradient-to-r from-p-s50 via-sec-s50 to-p-s50 rounded-2xl p-5 border border-p-s200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-p-s700" />
                <span className="font-black text-p-s950 text-base">{translate("regiveQualityShieldCertificate_357")}</span>
              </div>
              <p className="text-xs text-p-s800">

                {translate("independentlyInspectedAndCrossCheckedByRegiveSpecialistsWith_358")}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white/90 px-4 py-2.5 rounded-2xl border border-p-s200 shadow-sm shrink-0">
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">{translate("assessmentScore_359")}</span>
                <span className="text-xs font-semibold text-p-s800">
                  {inspectionScore != null ? translate("aStandard_360") : translate("notScoredYet_361")}
                </span>
              </div>
              <span className="text-2xl font-black text-p-s700">
                {inspectionScore != null ? `${inspectionScore}/10` : '—'}
              </span>
            </div>
          </div>

          {/* Inspection Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-p-s600" />

                {translate("wearActualAppearance_362")}
              </span>
              <p className="text-gray-700 text-xs leading-relaxed">
                {product.inspectionReport?.conditionDetails ||
                  translate("awaitingADetailedInspectionReportFromRegive_363")}
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-p-s600" />

                {translate("functionalityUsabilityCheck_364")}
              </span>
              <p className="text-gray-700 text-xs leading-relaxed">
                {product.inspectionReport?.functionalityStatus ||
                  translate("awaitingFunctionalityTestResultsFromRegive_365")}
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-sec-s600" />

                {translate("cleaningDisinfectionProcess_366")}
              </span>
              <p className="text-gray-700 text-xs leading-relaxed">
                {product.inspectionReport?.sanitizationStatus ||
                  translate("awaitingCleaningAndDisinfectionDetailsFromRegive_367")}
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
                <Box className="w-4 h-4 text-amber-600" />

                {translate("includedAccessories_368")}
              </span>
              {product.inspectionReport?.accessoriesIncluded && product.inspectionReport.accessoriesIncluded.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {product.inspectionReport.accessoriesIncluded.map((acc, i) => (
                    <Tag key={i} color="default" className="text-xs rounded-lg px-2.5 py-0.5 m-0 border-gray-200">
                      + {acc}
                    </Tag>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500">
                {product.inspectionReport
                  ? translate("allStandardAccessoriesListedInTheDescriptionAreIncluded_369")
                  : translate("awaitingTheAccessoriesList_370")}
              </p>
              )}
            </div>
          </div>

          {/* AI Assessment Deep Verification */}
          {product.latestAiAssessment && (
            <div className="p-5 rounded-2xl bg-sec-s50/70 border border-sec-s200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sec-s950 text-sm">
                  <Sparkles className="w-4 h-4 text-sec-s600" />
                  <span>{translate("transparentAiAssessmentValuation_371")}</span>
                </div>
                <Tag color="cyan" className="text-xs font-bold px-3 py-1 rounded-full m-0 border-0">

                  {translate("aiConfidence_372")} {Math.round((product.latestAiAssessment.suggestion?.confidence || 0.95) * 100)}%
                </Tag>
              </div>

              <p className="text-xs text-sec-s900/90 leading-relaxed">
                {product.latestAiAssessment.suggestion?.rationale ||
                  product.latestAiAssessment.finalDecision?.rationale ||
                  translate("aiAnalyzedTheItemSPhotosBrandAndSpecifications_373", { value1: formatVND(
                    product.price
                  ) })}
              </p>

              <div className="pt-2 flex items-center justify-between text-[11px] text-sec-s800 border-t border-sec-s200/60">
                <span>{translate("algorithmProvider_374")} {product.latestAiAssessment.provider || 'Gemini 1.5 Pro Vision'}</span>
                <span>{translate("statusApprovedAndListed_375")}</span>
              </div>
            </div>
          )}

          {/* Inspector Sign-off info */}
          <div className="flex flex-wrap items-center justify-between text-xs text-gray-500 bg-slate-50 p-4 rounded-xl border border-slate-100">
              {inspectorName ? (
                <span className="flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-p-s600" />

                  {translate("inspector_376")} <strong className="text-gray-800">{inspectorName}</strong>
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-p-s600" />

                  {translate("inspector_376")} <strong className="text-gray-800">{translate("updating_377")}</strong>
                </span>
              )}
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-gray-400" />

              {translate("inspectionDate_378")} {formatDate(inspectedDate)}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'story',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-sm">
          <HeartHandshake className="w-4 h-4 text-rose-500" />

          {translate("theStoryBehindTheGift_379")}
        </span>
      ),
      children: (
        <div className="space-y-6 pt-3">
          <div className="bg-gradient-to-br from-rose-50/80 via-pink-50/40 to-white p-6 rounded-3xl border border-rose-100 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 font-black text-lg">
                ❤️
              </div>
              <div>
                <span className="text-xs text-rose-700 font-bold uppercase tracking-wider block">{translate("donatedBy_380")}</span>
                <h4 className="text-base font-extrabold text-gray-900">{donorDisplayName}</h4>
              </div>
            </div>

            <blockquote className="italic text-gray-700 bg-white/90 p-4 rounded-2xl border border-rose-100 text-sm leading-relaxed relative">
              <span className="text-3xl text-rose-300 font-serif absolute -top-3 left-3 select-none">“</span>
              <p className="pt-1 pl-4">{donorMessageText}</p>
              <span className="text-3xl text-rose-300 font-serif absolute -bottom-4 right-3 select-none">”</span>
            </blockquote>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-600 pt-2 border-t border-rose-100/80">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{translate("receivingStation_381")} {intakeLocationText}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{translate("donationDate_382")} {formatDate(product.donationStory?.receivedAt || product.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'impact',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-sm">
          <Leaf className="w-4 h-4 text-p-s600" />

          {translate("socialEnvironmentalImpact_383")}
        </span>
      ),
      children: (
        <div className="space-y-6 pt-3">
          {/* Direct Charity Benefit Card */}
          <div className="bg-p-s50 rounded-2xl p-5 border border-p-s200/80 space-y-3">
            <div className="flex items-center gap-2 text-p-s950 font-bold text-sm">
              <HeartHandshake className="w-5 h-5 text-p-s600" />
              <span>{translate("directCommunitySupport_384")}</span>
            </div>
            <p className="text-sm text-p-s900 leading-relaxed font-medium">
              {product.charityImpact?.directBenefit ||
                translate("allOfYourPurchaseGoesDirectlyToReliefFunds_385", { value1: formatVND(
                  product.price
                ) })}
            </p>
          </div>

          {/* Environmental Savings Grid */}
          <div>
            <h4 className="font-bold text-gray-900 text-sm mb-3 flex items-center gap-2">
              <Leaf className="w-4 h-4 text-p-s600" />

              {translate("positiveEnvironmentalImpactCircularEconomy_386")}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-1">
                <span className="text-2xl font-black text-p-s600">
                  {product.charityImpact?.co2SavedKg || (product.price > 100000 ? 3.5 : 1.8)} kg
                </span>
                <span className="text-xs text-gray-500 block font-medium">{translate("reducedCo2Emissions_387")}</span>
                <span className="text-[10px] text-gray-400 block">{translate("equivalentToPlanting05Trees_388")}</span>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-1">
                <span className="text-2xl font-black text-sec-s600">
                  {product.charityImpact?.wasteDivertedKg || (product.weight ? product.weight : '0.8 kg')}
                </span>
                <span className="text-xs text-gray-500 block font-medium">{translate("wasteDivertedFromLandfill_389")}</span>
                <span className="text-[10px] text-gray-400 block">{translate("materialsReused_390")}</span>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-1">
                <span className="text-2xl font-black text-p-s700">100%</span>
                <span className="text-xs text-gray-500 block font-medium">{translate("transparentFundFlow_391")}</span>
                <span className="text-[10px] text-gray-400 block">{translate("realTimeTransactionRecords_392")}</span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'shipping',
      label: (
        <span className="flex items-center gap-1.5 font-bold text-sm">
          <Truck className="w-4 h-4 text-blue-600" />

          {translate("shippingWarranty_393")}
        </span>
      ),
      children: (
        <div className="space-y-6 pt-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
            {/* Shipping & Warehouse */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
              <h4 className="font-bold text-gray-900 flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-600" />

                {translate("warehouseDeliveryInformation_394")}
              </h4>
              <div className="space-y-2 text-xs text-gray-600">
                <div>
                  <span className="text-gray-400 block">{translate("warehouseAddress_395")}</span>
                  <span className="font-semibold text-gray-800">
                    {product.warehouseAndShipping?.storageLocation || product.storageLocation || translate("regiveCentralWarehouse_396")}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block">{translate("packaging_397")}</span>
                  <span className="font-semibold text-gray-800">
                    {product.warehouseAndShipping?.packagingType ||
                      translate("100RecycledKraftBoxesBagsWithEnvironmentallyFriendlyBiodegradable_398")}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block">{translate("estimatedDeliveryTime_399")}</span>
                  <span className="font-semibold text-gray-800">
                    {product.warehouseAndShipping?.estimatedDeliveryDays || translate("23BusinessDays_400")}
                  </span>
                </div>
              </div>
            </div>

            {/* Guarantee Policy */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
              <h4 className="font-bold text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-p-s600" />

                {translate("inspectionWarrantyPolicy_401")}
              </h4>
              <div className="space-y-2 text-xs text-gray-600">
                <div>
                  <span className="text-gray-400 block">{translate("returnWarrantyPeriod_402")}</span>
                  <span className="font-semibold text-p-s700">
                    {product.guaranteePolicy?.warrantyDays || 30}  {translate("daysFromDelivery_403")}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block">{translate("yourRights_404")}</span>
                  <span className="font-semibold text-gray-800">
                    {product.guaranteePolicy?.returnPolicy ||
                      translate("inspectBeforeAcceptingDeliveryReturnOrReceiveAFull_405")}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block">{translate("247SupportHotline_406")}</span>
                  <span className="font-semibold text-gray-800">
                    {product.guaranteePolicy?.supportHotline || '1900 6868'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Breadcrumbs & Back link */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-gray-500">
        <div className="flex items-center gap-1.5 flex-wrap">
          <Link href="/" className="hover:text-p-s600 transition-colors">

            {translate("home_199")}
          </Link>
          <span>/</span>
          <Link href="/marketplace" className="hover:text-p-s600 transition-colors">

            {translate("regiveFundraisingMarketplace_407")}
          </Link>
          <span>/</span>
          <span className="capitalize text-gray-400">{product.category || translate("item_408")}</span>
          <span>/</span>
          <span className="font-semibold text-gray-700 truncate max-w-[200px] sm:max-w-xs">{product.name}</span>
        </div>
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-1 font-semibold text-gray-500 hover:text-p-s600 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{translate("backToList_409")}</span>
        </Link>
      </div>

      {/* Main Top Section: Images Gallery (Left) & Essential Info / Action (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Image Gallery & Quality Badges (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-sm flex flex-col items-center justify-center overflow-hidden">
            <div className="w-full h-80 sm:h-96 rounded-2xl bg-slate-50/80 flex items-center justify-center overflow-hidden relative group">
              {hasImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeImage}
                  alt={product.name ? translate("product_410", { value1: product.name }) : translate("product_411")}
                  className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex flex-col items-center text-gray-400">
                  <Package className="w-20 h-20 stroke-[1.2] text-p-s500 mb-2" />
                  <span className="text-sm font-medium">{translate("regiveDonatedItem_412")}</span>
                </div>
              )}

              {/* Top overlay badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                {product.condition && <StatusBadge type="product" status={product.condition} />}
                {discountPercent && discountPercent > 0 ? (
                  <span className="inline-flex items-center gap-1 bg-rose-500 text-white text-[11px] font-black px-2 py-0.5 rounded-full shadow-sm">
                    <Flame className="w-3 h-3" />  {translate("save_413")} {discountPercent}%
                  </span>
                ) : null}
              </div>
            </div>

            {/* Thumbnails if multiple */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto w-full pt-4 pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-16 rounded-xl border-2 overflow-hidden shrink-0 transition-all ${
                      activeImage === img ? 'border-p-s600 shadow-md ring-2 ring-p-s100' : 'border-gray-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={translate("productThumbnailPosition_414", { value1: product.name, value2: i + 1 })}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ReGive Quality Shield Box */}
          <div className="bg-p-s50/80 border border-p-s200/80 rounded-2xl p-4 space-y-2 text-xs text-p-s950">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-p-s900">
                <ShieldCheck className="w-4 h-4 text-p-s700" />
                <span>{translate('qualityGuarantee')}</span>
              </div>
              <span className="text-[11px] font-extrabold text-p-s700 bg-white px-2 py-0.5 rounded-full border border-p-s200">
                {inspectionScore}/10
              </span>
            </div>
            <p className="text-p-s800 leading-relaxed">

              {translate("regiveStaffHaveReceivedDisinfectedFunctionTestedAndPacked_415")}
            </p>
          </div>
        </div>

        {/* Right Column: Title, Prices, Highlights & Action (7 cols on lg) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl space-y-5">
            {/* Top metadata tags */}
            <div className="flex flex-wrap items-center gap-2">
              {product.sku && (
                <span className="text-xs font-mono font-bold text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-md">
                  {product.sku}
                </span>
              )}
              {product.brand && (
                <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full">

                  {translate("brand_416")} {product.brand}
                </span>
              )}
              {product.origin && (
                <span className="text-xs font-medium text-gray-600 bg-gray-50 px-2.5 py-0.5 rounded-full border border-gray-200">

                  {translate("origin_417")} {product.origin}
                </span>
              )}
              {product.quality && (
                <Tag color="blue" className="text-xs font-semibold px-2.5 py-0.5 rounded-full border-0 m-0">

                  {translate("quality_107")} {product.quality}
                </Tag>
              )}
            </div>

            {/* Product Name */}
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 leading-tight">
              {product.name}
            </h1>

            {/* Price Box with original price comparison */}
            <div className="p-4 sm:p-5 rounded-2xl bg-p-s50/70 border border-p-s200/80 flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <span className="text-xs text-gray-500 font-medium block">{translate("fundraisingPrice_418")}</span>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-3xl sm:text-4xl font-black text-p-s700">
                    {formatVND(product.price)}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-sm text-gray-400 line-through font-semibold">
                      {formatVND(product.originalPrice)}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-p-s800 font-semibold bg-white px-3 py-1.5 rounded-xl border border-p-s200 shadow-sm inline-flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4 text-p-s600" />

                  {translate("100ToTheFund_419")}
                </span>
              </div>
            </div>

            {/* Target Campaign Banner if linked */}
            {product.campaign && typeof product.campaign === 'object' && product.campaign.title && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 flex items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 uppercase tracking-wide">
                    <HeartHandshake className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{translate("campaignReceivingTheProceeds_420")}</span>
                  </div>
                  <h4 className="font-extrabold text-gray-900 text-sm truncate">
                    {product.campaign.title}
                  </h4>
                  <p className="text-xs text-amber-900/80">

                    {translate("100Of_421")} {formatVND(product.price)}  {translate("goesDirectlyToThisCampaignSSupportFund_422")}
                  </p>
                </div>
                <Link
                  href={`/campaigns/${product.campaign._id}`}
                  className="shrink-0 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors shadow-sm"
                >

                  {translate("viewFund_423")}
                </Link>
              </div>
            )}

            {/* Highlights bullet list */}
            {product.highlights && product.highlights.length > 0 && (
              <div className="space-y-2 pt-1">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">{translate("highlights_424")}</span>
                <ul className="space-y-1.5 text-xs text-gray-700">
                  {product.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-p-s600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Warehouse stock info */}
            <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-gray-100">
              <div className="bg-slate-50 p-3 rounded-xl border border-gray-100">
                <span className="text-gray-400 block mb-0.5">{translate("availableStock_425")}</span>
                <span className="font-black text-gray-900 text-sm">{product.stockQuantity}  {translate("items_426")}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-gray-100">
                <span className="text-gray-400 block mb-0.5">{translate("warehouseLocation_427")}</span>
                <span className="font-bold text-p-s700 text-sm truncate block">
                  {product.storageLocation || translate("regiveCentralWarehouse_396")}
                </span>
              </div>
            </div>

            {/* Action CTA Button */}
            <div className="pt-2">
              <Button
                type="primary"
                size="large"
                disabled={product.stockQuantity <= 0}
                onClick={handleOpenBuyModal}
                icon={<ShoppingBag className="w-5 h-5" />}
                className="w-full h-14 rounded-2xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-base shadow-xl shadow-p-s600/25 transition-all"
              >
                {product.stockQuantity > 0 ? translate("buyNowToSupportTheCause_428") : translate("outOfStock_429")}
              </Button>
            </div>

            {/* Micro reassurance assurances */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-500 pt-1">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-p-s600 shrink-0" />
                <span>{translate("nationwideDeliveryIn23Days_430")}</span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-p-s600 shrink-0" />
                <span>{translate("inspectOnDelivery30DayReturns_431")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Deep Structured Information Tabs Section */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
        <Tabs defaultActiveKey="specs" items={tabItems} size="large" className="custom-product-tabs" />
      </section>

      {/* Community Comments */}
      <CommentSection targetType="product" targetId={product._id} />

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-bold text-p-s600 uppercase tracking-wider">

                {translate("exploreMore_432")}
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-0.5">

                {translate("moreDonatedItems_433")}
              </h3>
            </div>
            <Link
              href="/marketplace"
              className="text-sm font-bold text-p-s700 hover:text-p-s800"
            >

              {translate("viewAll_434")}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Buy Now Order Confirmation Modal */}
      <Modal
        title={
          <div className="pb-3 border-b border-gray-100">
            <h3 className="font-bold text-lg text-gray-900">{translate("confirmOrderContribution_435")}</h3>
            <p className="text-xs text-gray-500 font-normal mt-0.5">

              {translate("item_88")} <span className="font-semibold text-gray-800">{product.name}</span>
            </p>
          </div>
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnHidden
        className="rounded-2xl"
      >
        <div className="py-4 space-y-4">
          {orderError && <Alert message={translate("orderError_436")} description={orderError} type="error" showIcon />}

          <VerifyEmailNotice />

          <Form
            layout="vertical"
            onFinish={handleConfirmOrder}
            initialValues={{
              quantity: 1,
              shippingAddress: user?.address || '',
              phone: user?.phone || '',
            }}
            requiredMark="optional"
          >
            <Form.Item label={translate("quantityToPurchase_437")} required>
              <div className="flex items-center gap-3">
                <InputNumber
                  min={1}
                  max={product.stockQuantity}
                  value={quantity}
                  onChange={(val) => setQuantity(val || 1)}
                  size="large"
                  className="!rounded-xl w-32"
                />
                <span className="text-xs text-gray-400">

                  {translate("remaining_438")} {product.stockQuantity}  {translate("items_439")}
                </span>
              </div>
            </Form.Item>

            <Form.Item
              label={translate("deliveryAddress_440")}
              name="shippingAddress"
              rules={[{ required: true, message: translate("pleaseEnterYourDeliveryAddress_441") }]}
            >
              <Input placeholder={translate("houseNumberStreetWardDistrictCityProvince_442")} size="large" className="!rounded-xl" />
            </Form.Item>

            <Form.Item
              label={translate("contactPhoneNumber_443")}
              name="phone"
              rules={[{ required: true, message: translate("pleaseEnterYourPhoneNumber_444") }]}
            >
              <Input placeholder="09xxxxxxxx" size="large" className="!rounded-xl" />
            </Form.Item>

            <Form.Item label={translate("orderNotes_445")} name="note">
              <Input.TextArea rows={2} placeholder={translate("preferredDeliveryTimeOrOtherNotes_446")} className="!rounded-xl" />
            </Form.Item>

            {/* Total calculation */}
            <div className="bg-p-s50/70 p-4 rounded-2xl border border-p-s100 flex items-center justify-between mb-4">
              <div>
                <span className="text-xs text-gray-500 block">{translate("totalPayment_447")}</span>
                <span className="text-xs text-gray-400">
                  {formatVND(product.price)}  {translate("message_350")} {quantity}
                </span>
              </div>
              <span className="text-2xl font-black text-p-s700">
                {formatVND(totalPrice)}
              </span>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              loading={placingOrder}
              size="large"
              className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm shadow-md shadow-p-s600/20"
            >

              {translate("confirmAndProceedToPayment_448")}
            </Button>
          </Form>
        </div>
      </Modal>
    </div>
  );
}
