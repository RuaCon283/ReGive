'use client';

import { useTranslations } from "next-intl";
import React, { useState } from 'react';
import { Modal, Form, Input, Button, Alert, message, DatePicker } from 'antd';
import { Camera, Sparkles } from 'lucide-react';
import { campaignService } from '@/services/campaignService';
import { Campaign } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';

interface AddActivityModalProps {
  campaign: Campaign | null;
  open: boolean;
  onClose: () => void;
  onSuccess: (updatedCampaign: Campaign) => void;
}

export const AddActivityModal: React.FC<AddActivityModalProps> = ({
  campaign,
  open,
  onClose,
  onSuccess,
}) => {
  const translate = useTranslations("ui");

  const { user } = useAuthStore();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!campaign) return null;

  const handleSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      setError(null);

      const activityData = {
        title: values.title,
        content: values.content,
        image: values.image || '',
        author: values.author || user?.fullName || translate("regiveCoordinationTeam_189"),
        date: values.date ? values.date.toISOString() : new Date().toISOString(),
      };

      const updated = await campaignService.addActivity(campaign._id, activityData);
      message.success(translate("fieldUpdatePosted_1263"));
      form.resetFields();
      onSuccess(updated);
      onClose();
    } catch (err: any) {
      setError(err.message || translate("unableToAddTheActivity_1264"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
          <div className="w-8 h-8 rounded-full bg-p-s100 flex items-center justify-center text-p-s600">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-base text-gray-900">{translate("addAFieldUpdate_1265")}</h3>
            <p className="text-xs text-gray-500 font-normal">

              {translate("sharePhotosAndTripProgressWithCampaignSupporters_1266")}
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

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            author: user?.fullName ? `TNV ${user.fullName}` : translate("regiveCoordinationTeam_189"),
          }}
          requiredMark="optional"
        >
          <Form.Item
            label={translate("activityTitle_1267")}
            name="title"
            rules={[{ required: true, message: translate("pleaseEnterAnActivityTitle_1268") }]}
          >
            <Input
              placeholder={translate("eGThursdayMealDistributionInChoLonOr_1269")}
              size="large"
              className="!rounded-xl"
            />
          </Form.Item>

          <Form.Item label={translate("activityDate_1270")} name="date">
            <DatePicker size="large" className="w-full !rounded-xl" />
          </Form.Item>

          <Form.Item
            label={translate("activityDetails_1271")}
            name="content"
            rules={[{ required: true, message: translate("pleaseEnterFieldUpdateContent_1272") }]}
          >
            <Input.TextArea
              rows={4}
              placeholder={translate("describeGiftsDeliveredBeneficiariesExperiencesWeatherAndParticipatingVolunteers_1273")}
              className="!rounded-xl"
            />
          </Form.Item>

          <Form.Item label={translate("fieldPhotoLinkUrl_1274")} name="image">
            <Input
              placeholder={translate("httpsImagesUnsplashComOrAPublicPhotoLink_1275")}
              size="large"
              className="!rounded-xl"
            />
          </Form.Item>

          <Form.Item label={translate("updatedByTeam_1276")} name="author">
            <Input placeholder={translate("regiveCoordinationTeam_189")} size="large" className="!rounded-xl" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            size="large"
            className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm shadow-md shadow-p-s600/20"
          >

            {translate("postFieldUpdate_1277")}
          </Button>
        </Form>
      </div>
    </Modal>
  );
};
