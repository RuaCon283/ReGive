'use client';

import { useTranslations } from "next-intl";
import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, Input, Alert, message, Result, Tabs } from 'antd';
import {
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Info,
  Gift,
  Package,
  QrCode,
  Copy,
  Sparkles,
} from 'lucide-react';
import { paymentService } from '@/services/paymentService';
import { Payment } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { AuthGuard } from '@/components/shared/AuthGuard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { DetailSkeleton } from '@/components/shared/LoadingSkeleton';

export default function PaymentCheckoutPage() {
  const { formatVND } = useLocalizedFormat();
  const translate = useTranslations("ui");

  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [payment, setPayment] = useState<Payment | null>(null);
  const [sandboxToken, setSandboxToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const fetchPayment = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await paymentService.getById(id);
      setPayment(data);
      if (data.sandboxToken) {
        setSandboxToken(data.sandboxToken);
      }
      if (data.status === 'success') {
        setConfirmed(true);
      }
    } catch (err: any) {
      setError(err.message || translate("unableToLoadPaymentDetails_1092"));
    } finally {
      setLoading(false);
    }
  }, [id, translate]);

  useEffect(() => {
    if (id) fetchPayment();
  }, [id, fetchPayment]);

  const handleCopy = (text: string, label: string) => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(text);
      message.success(translate("copied_1093", { value1: label }));
    }
  };

  const handleConfirmPayment = async () => {
    if (!sandboxToken.trim()) {
      message.error(translate("enterASandboxtokenToConfirmATestPayment_1094"));
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const updated = await paymentService.confirmSandbox({
        paymentId: id,
        sandboxToken: sandboxToken.trim(),
      });

      setPayment(updated);
      setConfirmed(true);
      message.success(translate("sandboxPaymentSuccessful_1095"));
    } catch (err: any) {
      setError(err.message || translate("paymentConfirmationFailed_1096"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVnpayCheckout = () => {
    if (!payment?.checkoutUrl) {
      message.error('Khong the tao lien ket thanh toan VNPay');
      return;
    }
    window.location.href = payment.checkoutUrl;
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <DetailSkeleton />
      </div>
    );
  }

  if (error && !payment) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <Alert
          message={translate("paymentNotFound_1097")}
          description={error}
          type="error"
          showIcon
          action={
            <Link href="/me/dashboard">
              <Button size="small">{translate("backToDashboard_1098")}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const qrData = `2|99|0909REGIVE2026|QUY THIEN NGUYEN REGIVE VIETNAM||0|0|${payment?.amount || 0}|REGIVE ${payment?.paymentCode}|transfer_myqr`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(qrData)}`;

  return (
    <AuthGuard>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-xl space-y-6">
          {confirmed || payment?.status === 'success' ? (
            <Result
              status="success"
              title={translate("donationPaymentSuccessful_1099")}
              subTitle={
                <div className="text-sm text-gray-600 space-y-3 mt-3">
                  <p>

                    {translate("transaction_1100")} <strong className="font-mono text-gray-900">{payment?.paymentCode}</strong>  {translate("hasBeenRecordedDirectlyInRegiveSDatabase_1101")}
                  </p>
                  <div className="p-4 bg-p-s50 rounded-2xl border border-p-s200 text-p-s950 font-bold text-lg inline-block">

                    {translate("contributionAmount_1102")} {formatVND(payment?.amount)}
                  </div>
                  <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">

                    {translate("yourSupportHelpsSpreadKindnessAllInformationIsImmediately_1103")}
                  </p>
                </div>
              }
              extra={[
                payment?.purpose === 'donation' ? (
                  <Link key="donation" href="/me/donations">
                    <Button type="primary" className="bg-p-s600 rounded-xl h-11 px-6 font-bold">

                      {translate("viewDonationHistory_93")}
                    </Button>
                  </Link>
                ) : (
                  <Link key="order" href="/me/orders">
                    <Button type="primary" className="bg-p-s600 rounded-xl h-11 px-6 font-bold">

                      {translate("viewMyOrders_1104")}
                    </Button>
                  </Link>
                ),
                <Link key="home" href="/">
                  <Button className="rounded-xl h-11 px-6">{translate("backToHome_1105")}</Button>
                </Link>,
              ]}
            />
          ) : (
            <div className="space-y-6">
              {/* Header */}
              <div className="text-center pb-4 border-b border-gray-100">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-p-s100 text-p-s700 flex items-center justify-center mb-3">
                  <CreditCard className="w-7 h-7" />
                </div>
                <h1 className="text-2xl font-black text-gray-900">{translate("regiveSandboxPaymentGateway_1106")}</h1>
                <p className="text-xs text-gray-500 mt-1">

                  {translate("aSafeTransparentPaymentSimulationUsingVietqrMomoStandards_1107")}
                </p>
              </div>

              {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

              {/* Transaction details card */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{translate("transactionId_1108")}</span>
                  <span className="font-mono font-bold text-gray-800">{payment?.paymentCode}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{translate("purpose_1109")}</span>
                  <span className="font-semibold text-gray-800 capitalize">
                    {payment?.purpose === 'donation' ? translate("charityCampaignDonation_1110") : translate("fundraisingItemPurchase_1111")}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{translate("currentStatus_1112")}</span>
                  <StatusBadge type="payment" status={payment?.status} />
                </div>

                <div className="pt-2 border-t border-gray-200/60 flex justify-between items-center">
                  <span className="font-bold text-gray-700">{translate("totalAmountDue_1113")}</span>
                  <span className="text-2xl font-black text-p-s700">
                    {formatVND(payment?.amount)}
                  </span>
                </div>
              </div>

              {/* Payment Methods */}
              {payment?.checkoutUrl ? (
                <div className="space-y-4 rounded-2xl border border-p-s200 bg-p-s50/70 p-5">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-p-s700 shrink-0 mt-0.5" />
                    <div>
                      <h2 className="font-black text-gray-900">{translate('payViaVnpay')}</h2>
                      <p className="text-xs text-gray-600 leading-relaxed mt-1">
                        {translate('vnpayInstructions')}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="primary"
                    size="large"
                    loading={submitting}
                    onClick={handleVnpayCheckout}
                    className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm shadow-lg shadow-p-s600/25"
                    icon={<CreditCard className="w-4 h-4" />}
                  >
                    {translate('payViaVnpayAmount')}{formatVND(payment?.amount)})
                  </Button>
                </div>
              ) : (
              <Tabs
                defaultActiveKey="vietqr"
                items={[
                  {
                    key: 'vietqr',
                    label: translate("scanVietqrRecommended_1114"),
                    children: (
                      <div className="pt-2 space-y-6">
                        <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-2xl bg-p-s50/60 border border-p-s200/70">
                          {/* QR preview */}
                          <div className="bg-white p-3 rounded-2xl shadow-sm border border-p-s100 shrink-0 text-center">
                            <img src={qrUrl} alt="VietQR" className="w-44 h-44 mx-auto rounded-lg" />
                            <span className="text-[10px] text-gray-400 mt-2 block font-medium">

                              {translate("scanWithYourBankingApp_1115")}
                            </span>
                          </div>

                          {/* Bank account details */}
                          <div className="flex-1 space-y-2.5 text-xs text-gray-700 w-full">
                            <div>
                              <span className="text-gray-400 block text-[11px]">{translate("receivingBank_1116")}</span>
                              <strong className="text-gray-900 text-sm">{translate("mbBankMilitaryBank_1117")}</strong>
                            </div>

                            <div>
                              <span className="text-gray-400 block text-[11px]">{translate("accountNumber_1118")}</span>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-extrabold text-base text-p-s800">
                                  0909REGIVE2026
                                </span>
                                <Button
                                  size="small"
                                  icon={<Copy className="w-3 h-3" />}
                                  onClick={() => handleCopy('0909REGIVE2026', translate("accountNumber_152"))}
                                  className="h-6 px-2 text-[10px]"
                                >

                                  {translate("copy_228")}
                                </Button>
                              </div>
                            </div>

                            <div>
                              <span className="text-gray-400 block text-[11px]">{translate("accountHolder_153")}</span>
                              <strong className="text-gray-900">QUY THIEN NGUYEN REGIVE VIETNAM</strong>
                            </div>

                            <div>
                              <span className="text-gray-400 block text-[11px]">{translate("transferDescription_1119")}</span>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-gray-900 bg-white px-2 py-1 rounded-md border border-p-s200">
                                  REGIVE {payment?.paymentCode}
                                </span>
                                <Button
                                  size="small"
                                  icon={<Copy className="w-3 h-3" />}
                                  onClick={() => handleCopy(`REGIVE ${payment?.paymentCode}`, translate("transferDescription_1120"))}
                                  className="h-6 px-2 text-[10px]"
                                >

                                  {translate("copy_228")}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2">
                          <Button
                            type="primary"
                            size="large"
                            loading={submitting}
                            onClick={handleConfirmPayment}
                            className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm shadow-lg shadow-p-s600/25"
                          >

                            {translate("confirmBankTransfer_1121")}{formatVND(payment?.amount)})
                          </Button>
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: 'sandbox_direct',
                    label: translate("confirmSandboxTokenDirectly_1122"),
                    children: (
                      <div className="pt-2 space-y-4">
                        <div className="bg-sky-50/70 border border-sky-100 rounded-2xl p-4 text-xs text-sky-900 space-y-2">
                          <div className="flex items-center gap-1.5 font-bold">
                            <Info className="w-4 h-4 text-sky-600" />
                            <span>{translate("sandboxTokenSimulation_1123")}</span>
                          </div>
                          <p className="leading-relaxed">

                            {translate("theSandboxAuthenticationTokenIsFilledAutomaticallyConfirmTo_1124")}
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-gray-700">

                            {translate("sandboxAuthenticationToken_1125")}
                          </label>
                          <Input
                            value={sandboxToken}
                            onChange={(e) => setSandboxToken(e.target.value)}
                            placeholder={translate("enterOrPasteSandboxtokenHere_1126")}
                            size="large"
                            className="font-mono text-xs !rounded-xl"
                          />
                        </div>

                        <Button
                          type="primary"
                          size="large"
                          loading={submitting}
                          onClick={handleConfirmPayment}
                          className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm shadow-md shadow-p-s600/20"
                        >

                          {translate("confirmSandboxToken_1127")}{formatVND(payment?.amount)})
                        </Button>
                      </div>
                    ),
                  },
                ]}
              />
              )}

              <div className="flex items-center justify-center gap-2 text-xs text-gray-400 text-center pt-2">
                <ShieldCheck className="w-4 h-4 text-p-s600" />
                <span>{translate("sandboxPaymentsDoNotChargeRealMoneyDataIs_1128")}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
