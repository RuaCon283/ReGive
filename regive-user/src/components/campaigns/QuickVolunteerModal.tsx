'use client';

import { useTranslations } from "next-intl";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Modal, Form, Input, Button, Alert, message, Result } from 'antd';
import { HandHeart, Sparkles, CheckCircle2, Info } from 'lucide-react';
import { volunteerService } from '@/services/volunteerService';
import { Campaign } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import { VerifyEmailNotice } from '@/components/shared/VerifyEmailNotice';

interface QuickVolunteerModalProps {
  campaign: Campaign | null;
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const QuickVolunteerModal: React.FC<QuickVolunteerModalProps> = ({
  campaign,
  open,
  onClose,
  onSuccess,
}) => {
  const translate = useTranslations("ui");

  const router = useRouter();
  const { user } = useAuthStore();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);

  if (!campaign) return null;

  const handleSubmit = async (values: any) => {
    if (!user) {
      message.info(translate("pleaseSignInToRegisterAsAVolunteer_1366"));
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      await volunteerService.register({
        campaignId: campaign._id,
        skills: values.skills || '',
        availabilityNote: values.availabilityNote || '',
      });

      setRegistered(true);
      message.success(translate("volunteerRegistrationSubmitted_229"));
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err.message || translate("registrationFailed_230"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleModalClose = () => {
    setRegistered(false);
    setError(null);
    onClose();
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
          <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center text-sky-600">
            <HandHeart className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-base text-gray-900">{translate("quickVolunteerRegistration_1367")}</h3>
            <p className="text-xs text-gray-500 font-normal truncate max-w-sm">

              {translate("campaign_239")} <span className="font-semibold text-gray-800">{campaign.title}</span>
            </p>
          </div>
        </div>
      }
      open={open}
      onCancel={handleModalClose}
      footer={null}
      destroyOnHidden
      centered
      className="rounded-2xl"
    >
      <div className="py-3">
        {registered ? (
          <Result
            status="success"
            title={translate("registrationSuccessful_1368")}
            subTitle={
              <div className="text-xs text-gray-600 space-y-2 mt-1">
                <p>

                  {translate("yourVolunteerApplicationForCampaign_1369")}{' '}
                  <strong className="text-gray-900">{campaign.title}</strong>  {translate("isBeingReviewedByCoordinators_1370")}
                </p>
                <div className="p-3 bg-sky-50 rounded-xl border border-sky-100 text-sky-900 text-left">

                  {translate("aCoordinatorWillCallYourAccountPhoneNumberAnd_1371")}
                </div>
              </div>
            }
            extra={[
              <Button
                key="close"
                type="primary"
                onClick={handleModalClose}
                className="bg-p-s600 rounded-xl h-10 px-6 font-bold"
              >

                {translate("complete_546")}
              </Button>,
            ]}
          />
        ) : (
          <div className="space-y-4">
            <VerifyEmailNotice />

            {campaign.volunteerConditions && (
              <div className="bg-amber-50 border border-amber-200/80 p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold mb-0.5">{translate("organizerRequirements_1372")}</strong>
                  <p className="leading-relaxed">{campaign.volunteerConditions}</p>
                </div>
              </div>
            )}

            {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

            <Form layout="vertical" onFinish={handleSubmit} requiredMark="optional">
              <Form.Item
                label={translate("yourSkillsOrStrengths_240")}
                name="skills"
                rules={[{ required: true, message: translate("pleaseShareYourSkillsOrExperience_1373") }]}
              >
                <Input
                  placeholder={translate("eGDrivingFirstAidCarryingSuppliesTeachingPhotography_1374")}
                  size="large"
                  className="!rounded-xl"
                />
              </Form.Item>

              <Form.Item
                label={translate("availabilityReadinessToParticipate_1375")}
                name="availabilityNote"
                rules={[{ required: true, message: translate("pleaseProvideYourAvailableTimeSlots_1376") }]}
              >
                <Input.TextArea
                  rows={3}
                  placeholder={translate("eGAllDaySaturdayAndSundayAvailableFor_1377")}
                  className="!rounded-xl"
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                loading={submitting}
                size="large"
                className="w-full h-12 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-md shadow-sky-600/20"
              >

                {translate("confirmRegistration_246")}
              </Button>
            </Form>
          </div>
        )}
      </div>
    </Modal>
  );
};
