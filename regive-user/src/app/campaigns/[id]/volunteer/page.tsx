'use client';

import { useTranslations } from "next-intl";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Form, Input, Button, Alert, message, Result } from 'antd';
import { HandHeart, ArrowLeft, ShieldCheck } from 'lucide-react';
import { campaignService } from '@/services/campaignService';
import { volunteerService } from '@/services/volunteerService';
import { Campaign, VolunteerRegistration } from '@/types';
import { AuthGuard } from '@/components/shared/AuthGuard';

export default function VolunteerRegisterPage() {
  const translate = useTranslations("ui");

  const params = useParams();
  const router = useRouter();
  const campaignId = params?.id as string;

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registration, setRegistration] = useState<VolunteerRegistration | null>(null);

  useEffect(() => {
    if (!campaignId) return;
    campaignService
      .getById(campaignId)
      .then((c) => setCampaign(c))
      .catch((err) => setError(err.message || translate("campaignNotFound_51")));
  }, [campaignId, translate]);

  const handleSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      setError(null);

      const reg = await volunteerService.register({
        campaignId,
        skills: values.skills || '',
        availabilityNote: values.availabilityNote || '',
      });

      setRegistration(reg);
      message.success(translate("volunteerRegistrationSubmitted_229"));
    } catch (err: any) {
      setError(err.message || translate("registrationFailed_230"));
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

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-lg">
          {registration ? (
            <Result
              status="success"
              title={translate("volunteerRegistrationSubmitted_231")}
              subTitle={
                <div className="text-gray-600 text-sm space-y-2 mt-2">
                  <p>{translate("thankYouForYourKindnessAndSolidarity_232")}</p>
                  <p>

                    {translate("yourRegistrationStatus_233")}{' '}
                    <span className="font-bold text-orange-600">{translate("pendingReview_234")}</span>
                  </p>
                  <div className="bg-sky-50 text-sky-800 p-4 rounded-xl text-xs text-left mt-4 leading-relaxed">

                    {translate("theCampaignCoordinatorWillReviewYourSkillsAndAvailability_235")}
                  </div>
                </div>
              }
              extra={[
                <Link key="me" href="/me/volunteers">
                  <Button type="primary" className="bg-sky-600">

                    {translate("viewMyRegistrations_236")}
                  </Button>
                </Link>,
                <Link key="back" href={`/campaigns/${campaignId}`}>
                  <Button>{translate("backToCampaign_94")}</Button>
                </Link>,
              ]}
            />
          ) : (
            <div className="space-y-6">
              <div className="border-b border-gray-100 pb-5">
                <div className="flex items-center gap-2 text-sky-600 font-bold text-xs uppercase tracking-wider mb-1">
                  <HandHeart className="w-4 h-4" />
                  <span>{translate("shareYourKindness_237")}</span>
                </div>
                <h1 className="text-2xl font-black text-gray-900">{translate("volunteerRegistration_238")}</h1>
                {campaign && (
                  <p className="text-sm text-gray-500 mt-1">

                    {translate("campaign_239")}{' '}
                    <span className="font-semibold text-gray-800">{campaign.title}</span>
                  </p>
                )}
              </div>

              {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

              <Form layout="vertical" onFinish={handleSubmit} requiredMark="optional">
                <Form.Item
                  label={translate("yourSkillsOrStrengths_240")}
                  name="skills"
                  rules={[{ required: true, message: translate("pleaseShareYourSkills_241") }]}
                >
                  <Input.TextArea
                    rows={3}
                    placeholder={translate("eGSortingItemsPackingGiftsBasicHealthcarePhotography_242")}
                    className="!rounded-xl"
                  />
                </Form.Item>

                <Form.Item
                  label={translate("yourAvailability_243")}
                  name="availabilityNote"
                  rules={[{ required: true, message: translate("pleaseSpecifyWhenYouCanParticipate_244") }]}
                >
                  <Input.TextArea
                    rows={3}
                    placeholder={translate("eGSaturdaysAndSundaysOrAfternoonsAfter5_245")}
                    className="!rounded-xl"
                  />
                </Form.Item>

                <div className="pt-2">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={submitting}
                    size="large"
                    className="w-full h-12 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-base shadow-md shadow-sky-600/20"
                  >

                    {translate("confirmRegistration_246")}
                  </Button>
                </div>
              </Form>

              <div className="pt-2 flex items-center justify-center gap-2 text-xs text-gray-400 text-center">
                <ShieldCheck className="w-4 h-4 text-p-s600" />
                <span>{translate("allVolunteerActivitiesIncludeProtectiveEquipmentAndCarefulGuidance_247")}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
