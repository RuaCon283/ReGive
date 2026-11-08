'use client';

import { useTranslations } from "next-intl";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Modal, Form, Input, Button, Checkbox, message, Alert } from 'antd';
import { Heart, ShieldCheck, Sparkles } from 'lucide-react';
import { donationService } from '@/services/donationService';
import { paymentService } from '@/services/paymentService';
import { Campaign } from '@/types';
import { MoneyInput } from '@/components/shared/MoneyInput';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { useAuthStore } from '@/store/useAuthStore';
import { VerifyEmailNotice } from '@/components/shared/VerifyEmailNotice';

interface QuickDonateModalProps {
  campaign: Campaign | null;
  open: boolean;
  onClose: () => void;
  defaultAmount?: number;
}

export const QuickDonateModal: React.FC<QuickDonateModalProps> = ({
  campaign,
  open,
  onClose,
  defaultAmount = 100000,
}) => {
  const { formatVND } = useLocalizedFormat();
  const translate = useTranslations("ui");

  const router = useRouter();
  const { user } = useAuthStore();
  const [amount, setAmount] = useState<number>(defaultAmount);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!campaign) return null;

  const handleSubmit = async (values: { note?: string }) => {
    if (!user) {
      message.info(translate("pleaseSignInToDonate_1359"));
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (!amount || amount < 10000) {
      message.error(translate("theMinimumAmountIsVnd10000_52"));
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      // 1. Create Donation
      const donation = await donationService.createDonation({
        campaignId: campaign._id,
        type: 'money',
        amount,
        isAnonymous,
        note: values.note,
      });

      // 2. Create Payment
      const payment = await paymentService.create({
        purpose: 'donation',
        donationId: donation._id,
      });

      message.success(translate("transactionCreatedRedirectingToTheSandboxPaymentGateway_1360"));
      onClose();

      const paymentId = payment.id || payment._id;
      window.location.href = payment.checkoutUrl || `/payments/${paymentId}/checkout`;
    } catch (err: any) {
      setError(err.message || translate("unableToCreateTheDonation_54"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
          <div className="w-8 h-8 rounded-full bg-p-s100 flex items-center justify-center text-p-s600">
            <Heart className="w-4 h-4 fill-p-s600" />
          </div>
          <div>
            <h3 className="font-bold text-base text-gray-900">{translate("quickMoneyDonation_1361")}</h3>
            <p className="text-xs text-gray-500 font-normal truncate max-w-sm">

              {translate("campaign_239")} <span className="font-semibold text-gray-800">{campaign.title}</span>
            </p>
          </div>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      destroyOnHidden
      centered
      className="rounded-2xl"
    >
      <div className="py-3 space-y-4">
        {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

        <VerifyEmailNotice />

        <Form layout="vertical" onFinish={handleSubmit} requiredMark="optional">
          <Form.Item label={translate("chooseOrEnterAnAmountVnd_1362")} required>
            <MoneyInput value={amount} onChange={(val) => setAmount(val || 0)} min={10000} />
          </Form.Item>

          <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl mb-4">
            <Checkbox
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="text-xs font-bold text-gray-800"
            >

              {translate("appearAnonymouslyOnTheDonorBoard_131")}
            </Checkbox>
          </div>

          <Form.Item label={translate("messageOptional_63")} name="note">
            <Input.TextArea
              rows={2}
              placeholder={translate("sendWishesToTheChildrenAndOrganizers_1363")}
              maxLength={250}
              className="!rounded-xl"
            />
          </Form.Item>

          <div className="bg-p-s50/70 p-3.5 rounded-xl border border-p-s100 flex items-center justify-between text-xs text-gray-700 mb-4">
            <span>{translate("totalDonation_1364")}</span>
            <span className="text-xl font-black text-p-s700">{formatVND(amount)}</span>
          </div>

          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            size="large"
            className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm shadow-md shadow-p-s600/20"
          >

            {translate("proceedToPayment_68")} {formatVND(amount)}
          </Button>
        </Form>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-p-s600" />
          <span>{translate("safeFullyTransparentTransactionsThroughRegiveSandbox_1365")}</span>
        </div>
      </div>
    </Modal>
  );
};
