'use client';
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Form, Input, InputNumber, Button, Alert, message, Result, Select, Checkbox, Upload } from 'antd';
import { Package, ArrowLeft, ShieldCheck, CheckCircle, Info, Sparkles, Upload as UploadIcon } from 'lucide-react';
import { campaignService } from '@/services/campaignService';
import { donationService } from '@/services/donationService';
import { aiService } from '@/services/aiService';
import { uploadService } from '@/services/uploadService';
import { Campaign, Donation, AiDonationPreview } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { AuthGuard } from '@/components/shared/AuthGuard';
import { VerifyEmailNotice } from '@/components/shared/VerifyEmailNotice';


export default function DonateProductPage() {
  const { formatVND } = useLocalizedFormat();
  const translate = useTranslations("ui");
  const PRODUCT_CATEGORIES = [
    { value: 'clothing', label: translate("warmClothingFashion_71") },
    { value: 'books_stationery', label: translate("textbooksStoriesNotebooks_72") },
    { value: 'electronics', label: translate("electronicsHouseholdAppliances_73") },
    { value: 'toys', label: translate("toysLearningKits_74") },
    { value: 'essentials', label: translate("essentialsDryFood_75") },
    { value: 'other', label: translate("other_76") },
  ];

  const params = useParams();
  const router = useRouter();
  const campaignId = params?.id as string;
  const [form] = Form.useForm();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [createdDonation, setCreatedDonation] = useState<Donation | null>(null);

  // Ảnh vật phẩm: upload thật qua /api/uploads (Cloudinary hoặc local fallback)
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const handleUploadImage = async (options: any) => {
    const { file, onSuccess, onError } = options;
    try {
      setUploadingImages(true);
      const res = await uploadService.uploadImage(file as File);
      setImageUrls((prev) => (prev.length >= 5 ? prev : [...prev, res.url]));
      onSuccess?.(res);
    } catch (err: any) {
      message.error(err.message || translate("imageUploadFailedTryAnotherImageJpegPngGif_77"));
      onError?.(err);
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveImage = (file: any) => {
    setImageUrls((prev) => prev.filter((url) => url !== file?.response?.url));
  };

  // AI Assistant states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiDonationPreview | null>(null);

  useEffect(() => {
    if (!campaignId) return;
    campaignService
      .getById(campaignId)
      .then((c) => setCampaign(c))
      .catch((err) => setError(err.message || translate("campaignNotFound_51")));
  }, [campaignId, translate]);

  const handleAiAnalyze = async () => {
    const name = form.getFieldValue('name');
    if (!name || !name.trim()) {
      message.warning(translate("enterTheItemNameBeforeRequestingAnAiAssessment_78"));
      return;
    }
    try {
      setAiLoading(true);
      const res = await aiService.previewDonation({
        name,
        description: form.getFieldValue('description'),
        category: form.getFieldValue('category'),
        images: imageUrls,
        extraNote: form.getFieldValue('conditionNote'),
      });
      setAiResult(res);
      message.success(translate("aiAssessmentAndImpactCalculationComplete_79"));
    } catch (err: any) {
      message.error(err.message || translate("aiAssessmentIsCurrentlyUnavailable_80"));
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAi = () => {
    if (!aiResult) return;
    const catMap: Record<string, string> = {
      clothing: 'clothing',
      bags: 'clothing',
      books: 'books_stationery',
      electronics: 'electronics',
      toys: 'toys',
      home: 'essentials',
      other: 'other',
    };
    const mappedCategory = catMap[aiResult.assessment.category] || 'other';
    form.setFieldsValue({
      category: mappedCategory,
      estimatedValue: aiResult.assessment.suggestedPrice,
      conditionNote: translate("conditionQuality_81", { value1: aiResult.assessment.condition, value2: aiResult.assessment.quality }),
    });
    message.success(translate("aiSuggestionsAppliedToTheDonationForm_82"));
  };

  const handleSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      setError(null);

      if (uploadingImages) {
        message.warning(translate("imagesAreUploadingPleaseWaitAndTryAgain_83"));
        return;
      }

      const donation = await donationService.createDonation({
        campaignId,
        type: 'product',
        isAnonymous,
        productInfo: {
          name: values.name,
          category: values.category || 'other',
          quantity: values.quantity || 1,
          description: values.description || '',
          conditionNote: values.conditionNote || '',
          estimatedValue: values.estimatedValue || 0,
          images: imageUrls,
        },
        note: values.note || '',
      });

      setCreatedDonation(donation);
      message.success(translate("itemDonationSubmittedSuccessfully_84"));
    } catch (err: any) {
      setError(err.message || translate("unableToSubmitYourInformation_85"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthGuard>
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        <div>
          <Link
            href={`/campaigns/${campaignId}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-p-s600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{translate("backToCampaignDetails_55")}</span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl">
          <VerifyEmailNotice />
          {createdDonation ? (
            <Result
              status="success"
              title={translate("itemDonationSubmitted_86")}
              subTitle={
                <div className="text-gray-600 text-sm space-y-3 mt-3">
                  <p>

                    {translate("yourDonationId_87")}{' '}
                    <strong className="text-p-s700 font-mono text-base">
                      {createdDonation._id}
                    </strong>
                  </p>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-left space-y-1.5 text-xs text-gray-700">
                    <div>
                      <strong>{translate("item_88")}</strong> {createdDonation.productInfo?.name}
                    </div>
                    <div>
                      <strong>{translate("quantity_89")}</strong> {createdDonation.productInfo?.quantity}
                    </div>
                    {createdDonation.productInfo?.conditionNote && (
                      <div>
                        <strong>{translate("condition_90")}</strong> {createdDonation.productInfo?.conditionNote}
                      </div>
                    )}
                  </div>
                  <div className="bg-sec-s50 text-sec-s900 p-4 rounded-2xl text-xs text-left leading-relaxed border border-sec-s200">
                    <strong className="flex items-center gap-1 mb-1 font-bold text-sec-s950">
                      <Sparkles className="w-3.5 h-3.5" />

                      {translate("whatHappensNext_91")}
                    </strong>

                    {translate("aRegiveWarehouseCoordinatorWillCallYourAccountPhone_92")}
                  </div>
                </div>
              }
              extra={[
                <Link key="me" href="/me/donations">
                  <Button type="primary" className="bg-p-s600 rounded-xl h-11 px-6 font-bold">

                    {translate("viewDonationHistory_93")}
                  </Button>
                </Link>,
                <Link key="back" href={`/campaigns/${campaignId}`}>
                  <Button className="rounded-xl h-11 px-6">{translate("backToCampaign_94")}</Button>
                </Link>,
              ]}
            />
          ) : (
            <div className="space-y-6">
              <div className="border-b border-gray-100 pb-5">
                <div className="flex items-center gap-2 text-sec-s600 font-bold text-xs uppercase tracking-wider mb-1">
                  <Package className="w-4 h-4" />
                  <span>{translate("giveItemsASecondLife_95")}</span>
                </div>
                <h1 className="text-2xl font-black text-gray-900">{translate("donateItems_96")}</h1>
                {campaign && (
                  <div className="mt-2 p-3 bg-sec-s50/60 rounded-xl border border-sec-s100/80">
                    <p className="text-xs text-sec-s800 font-medium">{translate("receivingCampaign_58")}</p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">{campaign.title}</p>
                  </div>
                )}
              </div>

              {/* Guidelines banner */}
              <div className="bg-amber-50/70 border border-amber-200/80 p-4 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">{translate("regiveItemAcceptanceStandards_97")}</p>
                  <p>

                    {translate("itemsMustBeUsableAtLeast70LikeNew_98")}
                  </p>
                </div>
              </div>

              {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                initialValues={{ quantity: 1, category: 'clothing' }}
                requiredMark="optional"
              >
                {/* AI Assistant Banner */}
                <div className="bg-gradient-to-r from-sec-s50 via-p-s50 to-cyan-50 border border-sec-s200/80 rounded-2xl p-4 sm:p-5 mb-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-sec-s600 text-white flex items-center justify-center shadow-sm">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{translate("aiAssessmentValuationAssistant_99")}</h4>
                        <p className="text-xs text-gray-500">{translate("automaticallyAssessConditionSuggestValueAndEstimateTheNumber_100")}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleAiAnalyze}
                      disabled={aiLoading}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sec-s600 hover:bg-sec-s700 text-white font-bold text-xs shadow-md shadow-sec-s600/20 disabled:bg-n-s200 disabled:text-n-s500 disabled:shadow-none transition-all shrink-0 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${aiLoading ? 'animate-spin' : ''}`} />
                      <span>{aiLoading ? translate("aiIsAnalyzing_101") : translate("assessWithAi_102")}</span>
                    </button>
                  </div>

                  {aiResult && (
                    <div className="mt-3 p-4 bg-white/90 rounded-xl border border-sec-s200 space-y-3 text-xs">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                        <span className="font-bold text-sec-s900 text-sm flex items-center gap-1.5">
                          <span>{translate("aiAssessmentResults_103")}</span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sec-s100 text-sec-s800">

                            {translate("confidence_104")} {(aiResult.assessment.confidence * 100).toFixed(0)}%
                          </span>
                          {aiResult.provider && (
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                aiResult.provider === 'gemini'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                              title={aiResult.fallbackReason || undefined}
                            >
                              {aiResult.provider === 'gemini'
                                ? `Gemini${aiResult.model ? ` · ${aiResult.model}` : ''}`
                                : 'AI fallback'}
                            </span>
                          )}
                        </span>
                        <Button
                          type="dashed"
                          size="small"
                          onClick={handleApplyAi}
                          className="!text-sec-s700 !border-sec-s400 font-bold hover:!bg-sec-s50"
                        >

                          {translate("applyTheseSuggestions_105")}
                        </Button>
                      </div>

                      {aiResult.fallbackReason && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-[11px] leading-relaxed text-amber-900">

                          {translate("geminiIsTemporarilyUnavailableAFallbackAssessmentIsBeing_106")} {aiResult.fallbackReason}
                        </div>
                      )}

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        <div className="p-2 bg-slate-50 rounded-lg">
                          <span className="text-gray-400 block text-[10px]">{translate("condition_90")}</span>
                          <span className="font-bold text-gray-800 uppercase">{aiResult.assessment.condition}</span>
                        </div>
                        <div className="p-2 bg-slate-50 rounded-lg">
                          <span className="text-gray-400 block text-[10px]">{translate("quality_107")}</span>
                          <span className="font-bold text-gray-800 uppercase">{aiResult.assessment.quality}</span>
                        </div>
                        <div className="p-2 bg-p-s50 rounded-lg col-span-2 sm:col-span-1 border border-p-s100">
                          <span className="text-p-s600 block text-[10px] font-medium">{translate("estimatedValue_108")}</span>
                          <span className="font-black text-p-s800 text-sm">
                            {formatVND(aiResult.assessment.suggestedPrice)}
                          </span>
                        </div>
                      </div>

                      {/* Social & Environmental Impact */}
                      {aiResult.impactMetrics && (
                        <div className="p-3 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/70 text-amber-900 space-y-1">
                          <p className="font-bold text-xs flex items-center gap-1">

                            {translate("estimatedSocialEnvironmentalImpact_109")}
                          </p>
                          <p className="text-[11px] leading-relaxed">
                            {aiResult.impactMetrics.quote}
                          </p>
                          <p className="text-[10px] text-amber-800/80 font-medium">

                            {translate("reduceApproximately_110")}{aiResult.impactMetrics.wasteDivertedKg}  {translate("kgOfLandfillWasteSavingApproximately_111")}{aiResult.impactMetrics.co2SavedKg} kg CO2).
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Form.Item
                    label={translate("itemCategory_112")}
                    name="category"
                    rules={[{ required: true, message: translate("pleaseSelectACategory_113") }]}
                  >
                    <Select options={PRODUCT_CATEGORIES} size="large" className="!rounded-xl" />
                  </Form.Item>

                  <Form.Item
                    label={translate("quantity_114")}
                    name="quantity"
                    rules={[{ required: true, message: translate("pleaseEnterTheQuantity_115") }]}
                  >
                    <InputNumber min={1} max={1000} size="large" className="w-full !rounded-xl" />
                  </Form.Item>
                </div>

                <Form.Item
                  label={translate("donationItemName_116")}
                  name="name"
                  rules={[{ required: true, message: translate("pleaseEnterTheItemName_117") }]}
                >
                  <Input
                    placeholder={translate("eGWinterDownJacket10SetsOfGrade_118")}
                    size="large"
                    className="!rounded-xl"
                  />
                </Form.Item>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Form.Item label={translate("itemCondition_119")} name="conditionNote">
                    <Input
                      placeholder={translate("eG95LikeNewAllButtonsIntactFreshly_120")}
                      size="large"
                      className="!rounded-xl"
                    />
                  </Form.Item>

                  <Form.Item label={translate("estimatedValueVnd_121")} name="estimatedValue">
                    <InputNumber
                      min={0}
                      step={50000}
                      formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      placeholder={translate("eG300000_122")}
                      size="large"
                      className="w-full !rounded-xl"
                    />
                  </Form.Item>
                </div>

                <Form.Item
                  label={translate("actualItemPhotosUpTo5JpegPngGif_123")}
                  required={false}
                  extra={translate("realPhotosHelpRegiveStaffAndAiAssessThe_124")}
                >
                  <Upload
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    listType="picture-card"
                    multiple
                    maxCount={5}
                    customRequest={handleUploadImage}
                    onRemove={handleRemoveImage}
                  >
                    <div className="flex flex-col items-center justify-center gap-1 text-gray-500">
                      <UploadIcon className="w-5 h-5 text-sec-s600" />
                      <span className="text-[11px] font-medium">{translate("chooseTakePhotos_125")}</span>
                    </div>
                  </Upload>
                  {uploadingImages && <p className="text-xs text-gray-400 mt-1">{translate("uploadingImages_126")}</p>}
                </Form.Item>

                <Form.Item label={translate("detailedDescription_127")} name="description">
                  <Input.TextArea
                    rows={3}
                    placeholder={translate("colorSizeAndOtherDetailsToNote_128")}
                    className="!rounded-xl"
                  />
                </Form.Item>

                <Form.Item label={translate("deliveryNotesPreferredContactTime_129")} name="note">
                  <Input.TextArea
                    rows={2}
                    placeholder={translate("yourDistrictOrTheTimesYouCanAnswerA_130")}
                    className="!rounded-xl"
                  />
                </Form.Item>

                {/* Anonymous Option */}
                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl mb-4">
                  <Checkbox
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="text-xs font-bold text-gray-800"
                  >

                    {translate("appearAnonymouslyOnTheDonorBoard_131")}
                  </Checkbox>
                </div>

                <div className="pt-2">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={submitting}
                    size="large"
                    className="w-full h-12 rounded-xl bg-sec-s600 hover:bg-sec-s700 text-white font-bold text-base shadow-lg shadow-sec-s600/25"
                  >

                    {translate("submitItemDonation_132")}
                  </Button>
                </div>
              </Form>

              <div className="pt-2 flex items-center justify-center gap-2 text-xs text-gray-400 text-center">
                <ShieldCheck className="w-4 h-4 text-p-s600" />
                <span>{translate("regiveStaffWillInspectYourItemsAndDistributeThem_133")}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
