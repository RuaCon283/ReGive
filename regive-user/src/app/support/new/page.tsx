'use client';

import { useTranslations } from "next-intl";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Form, Input, Select, Button, Alert, message } from 'antd';
import { LifeBuoy, ArrowLeft, ShieldCheck, HeartHandshake } from 'lucide-react';
import { supportService } from '@/services/supportService';
import { campaignService } from '@/services/campaignService';
import { Campaign, SupportUrgency } from '@/types';
import { AuthGuard } from '@/components/shared/AuthGuard';
import { RoleGuard } from '@/components/shared/RoleGuard';

export default function NewSupportRequestPage() {
  const translate = useTranslations("ui");

  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    campaignService
      .listPublic()
      .then((data) => setCampaigns(data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      setError(null);

      await supportService.create({
        title: values.title,
        description: values.description,
        urgency: values.urgency || 'medium',
        campaignId: values.campaignId || undefined,
      });

      message.success(translate("supportRequestSubmitted_1188"));
      router.push('/me/support-requests');
    } catch (err: any) {
      setError(err.message || translate("unableToCreateTheRequest_1189"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthGuard>
      <RoleGuard
        allowedRoles={['BENEFICIARY']}
        fallbackTitle={translate("beneficiaryFeature_1190")}
        fallbackMessage={translate("onlyAccountsRegisteredAsBeneficiariesBeneficiaryCanSubmitSupport_1191")}
      >
        <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
          <div>
            <Link
              href="/me/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-p-s600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{translate("backToDashboard_1192")}</span>
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl space-y-6">
            <div className="border-b border-gray-100 pb-5">
              <div className="flex items-center gap-2 text-p-s600 font-bold text-xs uppercase tracking-wider mb-1">
                <LifeBuoy className="w-4 h-4 text-p-s600" />
                <span>{translate("helpSupport_1193")}</span>
              </div>
              <h1 className="text-2xl font-black text-gray-900">{translate("requestSupport_1194")}</h1>
              <p className="text-sm text-gray-500 mt-1">

                {translate("describeYourCircumstancesAndNeedsClearlySoRegiveCan_1195")}
              </p>
            </div>

            {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

            <Form
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{ urgency: 'medium' }}
              requiredMark="optional"
              className="space-y-4"
            >
              <Form.Item
                label={translate("supportRequestTitle_1196")}
                name="title"
                rules={[{ required: true, message: translate("pleaseEnterARequestTitle_1197") }]}
              >
                <Input
                  placeholder={translate("eGBooksAndWarmClothingForMyTwo_1198")}
                  size="large"
                  className="!rounded-xl"
                />
              </Form.Item>

              <Form.Item
                label={translate("urgency_1199")}
                name="urgency"
                rules={[{ required: true, message: translate("pleaseSelectAnUrgencyLevel_1200") }]}
              >
                <Select
                  size="large"
                  className="!rounded-xl"
                  options={[
                    { label: translate("lowNotUrgent_1201"), value: 'low' },
                    { label: translate("mediumSupportNeededSoon_1202"), value: 'medium' },
                    { label: translate("highVeryUrgent_1203"), value: 'high' },
                  ]}
                />
              </Form.Item>

              <Form.Item
                label={translate("relatedCampaignOptional_1204")}
                name="campaignId"
              >
                <Select
                  placeholder={translate("chooseARelevantCampaignIfAny_1205")}
                  size="large"
                  allowClear
                  options={campaigns.map((c) => ({
                    label: `${c.title} (${c.location})`,
                    value: c._id,
                  }))}
                />
              </Form.Item>

              <Form.Item
                label={translate("yourCircumstancesSpecificNeeds_1206")}
                name="description"
                rules={[{ required: true, message: translate("pleaseDescribeYourCircumstancesInDetail_1207") }]}
              >
                <Input.TextArea
                  rows={4}
                  placeholder={translate("explainYourFamilySSituationTheItemsOrResources_1208")}
                  className="!rounded-xl"
                />
              </Form.Item>

              <div className="pt-2">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={submitting}
                  size="large"
                  className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-base shadow-md shadow-p-s600/20"
                >

                  {translate("submitSupportApplication_1209")}
                </Button>
              </div>
            </Form>

            <div className="pt-2 flex items-center justify-center gap-2 text-xs text-gray-400 text-center">
              <ShieldCheck className="w-4 h-4 text-p-s600" />
              <span>{translate("yourApplicationIsConfidentialRegiveStaffWillContactYou_1210")}</span>
            </div>
          </div>
        </div>
      </RoleGuard>
    </AuthGuard>
  );
}
