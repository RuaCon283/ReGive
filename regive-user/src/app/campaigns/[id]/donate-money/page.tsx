'use client';

import { useTranslations } from "next-intl";
import React, { useEffect, useState, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Form, Input, Button, Alert, Checkbox, message } from 'antd';
import { Heart, ArrowLeft, ShieldCheck, EyeOff, Sparkles } from 'lucide-react';
import { campaignService } from '@/services/campaignService';
import { donationService } from '@/services/donationService';
import { paymentService } from '@/services/paymentService';
import { Campaign } from '@/types';
import { MoneyInput } from '@/components/shared/MoneyInput';
import { AuthGuard } from '@/components/shared/AuthGuard';
import { VerifyEmailNotice } from '@/components/shared/VerifyEmailNotice';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";

function DonateMoneyContent() {
  const { formatVND } = useLocalizedFormat();
  const translate = useTranslations("ui");

  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const campaignId = params?.id as string;
  const initialAmount = searchParams?.get('amount') ? parseInt(searchParams.get('amount') as string, 10) : 100000;

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loadingCampaign, setLoadingCampaign] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [amount, setAmount] = useState<number>(initialAmount || 100000);
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!campaignId) return;
    campaignService
      .getById(campaignId)
      .then((c) => setCampaign(c))
      .catch((err) => setError(err.message || translate("campaignNotFound_51")))
      .finally(() => setLoadingCampaign(false));
  }, [campaignId, translate]);

  const handleSubmit = async (values: { note?: string }) => {
    if (!amount || amount < 10000) {
      message.error(translate("theMinimumAmountIsVnd10000_52"));
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      // 1. Create Donation with isAnonymous support
      const donation = await donationService.createDonation({
        campaignId,
        type: 'money',
        amount,
        isAnonymous,
        note: values.note,
      });

      // 2. Create Payment for Donation
      const payment = await paymentService.create({
        purpose: 'donation',
        donationId: donation._id,
      });

      message.success(translate("donationRequestCreatedRedirectingToPayment_53"));

      // 3. Redirect to Sandbox Checkout
      const paymentId = payment.id || payment._id;
      window.location.href = payment.checkoutUrl || `/payments/${paymentId}/checkout`;
    } catch (err: any) {
      setError(err.message || translate("unableToCreateTheDonation_54"));
      setSubmitting(false);
    }
  };

  return (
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

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl space-y-6">
        <div className="border-b border-gray-100 pb-5">
          <div className="flex items-center gap-2 text-p-s600 font-bold text-xs uppercase tracking-wider mb-1">
            <Heart className="w-4 h-4 fill-p-s600" />
            <span>{translate("financialSupport_56")}</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900">{translate("donateMoney_57")}</h1>
          {campaign && (
            <div className="mt-2 p-3 bg-p-s50/60 rounded-xl border border-p-s100/80">
              <p className="text-xs text-p-s800 font-medium">{translate("receivingCampaign_58")}</p>
              <p className="text-sm font-bold text-gray-900 mt-0.5">{campaign.title}</p>
            </div>
          )}
        </div>

        {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

        <VerifyEmailNotice />

        <Form layout="vertical" onFinish={handleSubmit} requiredMark="optional">
          {/* Amount Input with Presets */}
          <Form.Item label={translate("chooseOrEnterADonationAmountVnd_60")} required>
            <MoneyInput
              value={amount}
              onChange={(val) => setAmount(val || 0)}
              min={10000}
            />
          </Form.Item>

          {/* Anonymous Option */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl mb-4">
            <Checkbox
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="text-sm font-bold text-gray-800"
            >

              {translate("donateAnonymously_61")}
            </Checkbox>
            <p className="text-xs text-gray-500 ml-6 mt-1">

              {translate("yourNameWillAppearAsAnonymousDonorOnThe_62")}
            </p>
          </div>

          {/* Note */}
          <Form.Item label={translate("messageOptional_63")} name="note">
            <Input.TextArea
              rows={3}
              placeholder={translate("sendYourWishesToTheBeneficiariesOrCampaignOrganizers_64")}
              maxLength={300}
              showCount
              className="!rounded-xl"
            />
          </Form.Item>

          {/* Summary preview */}
          <div className="bg-p-s50/70 border border-p-s200/60 rounded-2xl p-4 space-y-2 text-xs text-gray-700">
            <div className="flex justify-between items-center">
              <span>{translate("donationAmount_65")}</span>
              <span className="text-lg font-black text-p-s700">
                {formatVND(amount)}
              </span>
            </div>
            <div className="flex justify-between items-center text-gray-500">
              <span>{translate("paymentMethod_66")}</span>
              <span>{translate("regiveSandboxPaymentGateway_67")}</span>
            </div>
          </div>

          <div className="pt-4">
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              size="large"
              className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-base shadow-lg shadow-p-s600/25"
            >

              {translate("proceedToPayment_68")} {formatVND(amount)}
            </Button>
          </div>
        </Form>

        <div className="pt-2 flex items-center justify-center gap-2 text-xs text-gray-400 text-center">
          <ShieldCheck className="w-4 h-4 text-p-s600" />
          <span>{translate("yourDonationGoesDirectlyToTheCampaignFundAfter_69")}</span>
        </div>
      </div>
    </div>
  );
}

export default function DonateMoneyPage() {
  const translate = useTranslations("ui");

  return (
    <AuthGuard>
      <Suspense fallback={<div className="p-12 text-center text-gray-400">{translate("loading_70")}</div>}>
        <DonateMoneyContent />
      </Suspense>
    </AuthGuard>
  );
}
