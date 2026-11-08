'use client';
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, InputNumber, Select, Button, Alert, message } from 'antd';
import { Settings, Sparkles } from 'lucide-react';
import { campaignService } from '@/services/campaignService';
import { Campaign } from '@/types';
interface EditCampaignModalProps {
  campaign: Campaign | null;
  open: boolean;
  onClose: () => void;
  onSuccess: (updatedCampaign: Campaign) => void;
}



export const EditCampaignModal: React.FC<EditCampaignModalProps> = ({
  campaign,
  open,
  onClose,
  onSuccess,
}) => {
  const translate = useTranslations("ui");
  const STATUS_OPTIONS = [
    { value: 'active', label: translate("active_1344") },
    { value: 'closed', label: translate("completedClosed_1345") },
    { value: 'draft', label: translate("draftPendingApproval_1346") },
    { value: 'cancelled', label: translate("cancelled_1347") },
  ];

  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (campaign && open) {
      form.setFieldsValue({
        title: campaign.title,
        shortDescription: campaign.shortDescription,
        goal: campaign.goal,
        location: campaign.location,
        status: campaign.status,
        targetAmount: campaign.targetAmount,
        bannerImage: campaign.bannerImage,
        organization: campaign.organization,
        volunteerConditions: campaign.volunteerConditions,
      });
    }
  }, [campaign, open, form]);

  if (!campaign) return null;

  const handleSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      setError(null);

      const updated = await campaignService.update(campaign._id, values);
      message.success(translate("campaignUpdatedSuccessfully_1348"));
      onSuccess(updated);
      onClose();
    } catch (err: any) {
      setError(err.message || translate("unableToUpdateTheCampaign_1349"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
          <div className="w-8 h-8 rounded-full bg-p-s100 flex items-center justify-center text-p-s600">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-base text-gray-900">{translate("manageEditCampaign_1350")}</h3>
            <p className="text-xs text-gray-500 font-normal truncate max-w-sm">
              {campaign.title}
            </p>
          </div>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      destroyOnHidden
      width={600}
      className="rounded-2xl"
    >
      <div className="py-3 space-y-4">
        {error && <Alert message={translate("updateError_1143")} description={error} type="error" showIcon />}

        <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark="optional">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item label={translate("campaignStatus_1351")} name="status" required>
              <Select options={STATUS_OPTIONS} size="large" className="!rounded-xl" />
            </Form.Item>

            <Form.Item label={translate("fundraisingGoalVnd_1352")} name="targetAmount">
              <InputNumber
                min={0}
                step={1000000}
                formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                size="large"
                className="w-full !rounded-xl"
              />
            </Form.Item>
          </div>

          <Form.Item
            label={translate("campaignName_1306")}
            name="title"
            rules={[{ required: true, message: translate("pleaseEnterAName_1353") }]}
          >
            <Input size="large" className="!rounded-xl" />
          </Form.Item>

          <Form.Item label={translate("shortTermGoal_1354")} name="goal">
            <Input size="large" className="!rounded-xl" />
          </Form.Item>

          <Form.Item label={translate("summary_1355")} name="shortDescription">
            <Input className="!rounded-xl" />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item label={translate("location_986")} name="location">
              <Input className="!rounded-xl" />
            </Form.Item>

            <Form.Item label={translate("organizer_1356")} name="organization">
              <Input className="!rounded-xl" />
            </Form.Item>
          </div>

          <Form.Item label={translate("bannerImageLink_1357")} name="bannerImage">
            <Input className="!rounded-xl" />
          </Form.Item>

          <Form.Item label={translate("volunteerEligibility_1358")} name="volunteerConditions">
            <Input.TextArea rows={2} className="!rounded-xl" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            size="large"
            className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm shadow-md shadow-p-s600/20"
          >

            {translate("saveChanges_1154")}
          </Button>
        </Form>
      </div>
    </Modal>
  );
};
