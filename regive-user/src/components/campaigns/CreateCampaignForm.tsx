'use client';
import { useTranslations } from "next-intl";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, DatePicker, Form, Input, InputNumber, message, Select, Space } from 'antd';
import type { Dayjs } from 'dayjs';
import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { campaignService } from '@/services/campaignService';
import { useAuthStore } from '@/store/useAuthStore';
import { Campaign } from '@/types';
interface CreateCampaignFormProps {
  onSuccess?: (newCampaign: Campaign) => void;
}

interface TargetItemInput {
  name?: string;
  targetQty?: number | null;
  unit?: string;
}

interface CreateCampaignFormValues {
  title: string;
  shortDescription?: string;
  description: string;
  goal: string;
  location: string;
  category?: string;
  targetAmount?: number | null;
  dateRange: [Dayjs, Dayjs];
  bannerImage?: string;
  organization?: string;
  representative?: string;
  phone?: string;
  email?: string;
  volunteerConditions?: string;
  targetItems?: TargetItemInput[];
  tagsString?: string;
}



export const CreateCampaignForm: React.FC<CreateCampaignFormProps> = ({ onSuccess }) => {
  const translate = useTranslations("ui");
  const CATEGORY_OPTIONS = [
    { value: 'children', label: translate("childrenWarmClothingForRemoteAreas_1291") },
    { value: 'disaster_relief', label: translate("floodNaturalDisasterRelief_1292") },
    { value: 'poverty_alleviation', label: translate("mealsPovertyRelief_1293") },
    { value: 'education', label: translate("booksEducation_1294") },
    { value: 'environment', label: translate("cleanWaterEnvironment_1295") },
    { value: 'healthcare', label: translate("communityHealthcareChildrenSSmiles_1296") },
    { value: 'other', label: translate("other_76") },
  ];

  const router = useRouter();
  const { user } = useAuthStore();
  const [form] = Form.useForm<CreateCampaignFormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getErrorMessage = (err: unknown) => {
    return err instanceof Error ? err.message : translate("unableToCreateTheCampaign_1297");
  };

  const handleSubmit = async (values: CreateCampaignFormValues) => {
    if (!user) {
      message.info(translate("pleaseSignInToProposeACampaign_1298"));
      router.push(`/login?redirect=${encodeURIComponent('/campaigns/create')}`);
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const targetItems = (values.targetItems || [])
        .filter((it): it is TargetItemInput & { name: string; targetQty: number } => Boolean(it?.name && it?.targetQty))
        .map((it) => ({
          name: it.name.trim(),
          targetQty: Number(it.targetQty),
          receivedQty: 0,
          unit: it.unit || translate("items_426"),
        }));

      const tags = values.tagsString
        ? values.tagsString
          .split(',')
          .map((t: string) => t.trim())
          .filter(Boolean)
        : [];

      const payload: Partial<Campaign> = {
        title: values.title,
        shortDescription: values.shortDescription || '',
        description: values.description,
        goal: values.goal,
        location: values.location,
        category: values.category || 'other',
        targetAmount: values.targetAmount || 0,
        startDate: values.dateRange[0].toISOString(),
        endDate: values.dateRange[1].toISOString(),
        bannerImage:
          values.bannerImage ||
          'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80',
        organization: values.organization || user.fullName,
        contactInfo: {
          representative: values.representative || user.fullName,
          phone: values.phone || user.phone || '',
          email: values.email || user.email || '',
        },
        volunteerConditions: values.volunteerConditions || '',
        targetItems,
        tags,
      };

      const created = await campaignService.create(payload);
      message.success(translate("charityCampaignProposedSuccessfully_1299"));
      form.resetFields();
      onSuccess?.(created);
      router.push('/campaigns');
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-5 sm:px-7 py-5 border-b border-gray-100 bg-slate-50/70">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-p-s50 text-p-s700 text-xs font-bold border border-p-s100 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{translate("proposeCampaign_1300")}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-gray-950">

          {translate("proposeACharityCampaign_1301")}
        </h2>
        <p className="text-sm text-gray-600 mt-1 max-w-3xl">

          {translate("registerAFundraisingCampaignRequestItemDonationsAndConnect_1302")}
        </p>
      </div>

      <div className="p-5 sm:p-7">
        {error && (
          <Alert
            message={translate("campaignCreationError_1303")}
            description={error}
            type="error"
            showIcon
            className="mb-5"
          />
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            category: 'children',
            organization: user?.fullName ? translate("charityTeam_1304", { value1: user.fullName }) : '',
            representative: user?.fullName || '',
            phone: user?.phone || '',
            email: user?.email || '',
            targetItems: [{ name: '', targetQty: 100, unit: translate("pieces_1305") }],
          }}
          requiredMark="optional"
        >
          <Form.Item
            label={translate("campaignName_1306")}
            name="title"
            rules={[{ required: true, message: translate("pleaseEnterACampaignName_1307") }]}
          >
            <Input placeholder={translate("eGWarmCoatsForChildrenMountainWinter2026_1308")} size="large" className="!rounded-xl" />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Form.Item
              label={translate("activityCategory_1309")}
              name="category"
              rules={[{ required: true, message: translate("pleaseSelectACategory_113") }]}
            >
              <Select options={CATEGORY_OPTIONS} size="large" className="!rounded-xl" />
            </Form.Item>

            <Form.Item
              label={translate("activityLocation_1310")}
              name="location"
              rules={[{ required: true, message: translate("pleaseEnterTheLocationDistrictProvince_1311") }]}
            >
              <Input placeholder={translate("eGDongVanHaGiang_1312")} size="large" className="!rounded-xl" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Form.Item
              label={translate("moneyFundraisingGoalVnd_1313")}
              name="targetAmount"
              rules={[{ required: true, message: translate("pleaseEnterTheTargetAmount_1314") }]}
            >
              <InputNumber
                min={0}
                step={1000000}
                formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                placeholder={translate("eG100000000_1315")}
                size="large"
                className="!w-full !rounded-xl"
              />
            </Form.Item>

            <Form.Item
              label={translate("campaignDates_1316")}
              name="dateRange"
              rules={[{ required: true, message: translate("pleaseSelectTheStartAndEndDates_1317") }]}
            >
              <DatePicker.RangePicker size="large" className="w-full !rounded-xl" />
            </Form.Item>
          </div>

          <Form.Item
            label={translate("specificGoal_1318")}
            name="goal"
            rules={[{ required: true, message: translate("pleaseEnterAShortTermGoal_1319") }]}
          >
            <Input
              placeholder={translate("eGProvide1200WarmClothingSetsAnd_1320")}
              size="large"
              className="!rounded-xl"
            />
          </Form.Item>

          <Form.Item label={translate("summary12Sentences_1321")} name="shortDescription">
            <Input placeholder={translate("aShortSummaryForTheCampaignCard_1322")} className="!rounded-xl" />
          </Form.Item>

          <Form.Item
            label={translate("detailedStoryPlan_1323")}
            name="description"
            rules={[{ required: true, message: translate("pleaseWriteADetailedDescription_1324") }]}
          >
            <Input.TextArea
              rows={5}
              placeholder={translate("backgroundTripScheduleGiftDistributionRounds_1325")}
              className="!rounded-xl"
            />
          </Form.Item>

          <Form.Item label={translate("highQualityBannerImageLinkUrl_1326")} name="bannerImage">
            <Input placeholder="https://images.unsplash.com/..." size="large" className="!rounded-xl" />
          </Form.Item>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3 mb-6">
            <h3 className="font-bold text-xs uppercase tracking-wider text-gray-700">

              {translate("organizerContactInformation_1327")}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Form.Item label={translate("organizationTeamName_1328")} name="organization" className="!mb-2">
                <Input placeholder={translate("eGKindHeartsClub_1329")} className="!rounded-xl" />
              </Form.Item>
              <Form.Item label={translate("contactRepresentative_1330")} name="representative" className="!mb-2">
                <Input placeholder={translate("representativeSFullName_1331")} className="!rounded-xl" />
              </Form.Item>
              <Form.Item label={translate("contactPhoneNumber_443")} name="phone" className="!mb-2">
                <Input placeholder="09xxxxxxxx" className="!rounded-xl" />
              </Form.Item>
              <Form.Item label={translate("contactEmail_1332")} name="email" className="!mb-2">
                <Input placeholder="contact@clb.org.vn" className="!rounded-xl" />
              </Form.Item>
            </div>
          </div>

          <Form.Item label={translate("volunteerEligibilityRequirements_1333")} name="volunteerConditions">
            <Input.TextArea
              rows={2}
              placeholder={translate("eGOver18PhysicallyFitWithExperienceTravelling_1334")}
              className="!rounded-xl"
            />
          </Form.Item>

          <div className="p-4 bg-sec-s50/60 rounded-2xl border border-sec-s100 space-y-2 mb-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-bold text-xs uppercase tracking-wider text-sec-s900">

                {translate("requestedDonationItems_1335")}
              </h3>
              <span className="text-[11px] text-sec-s700 whitespace-nowrap">{translate("optional_1336")}</span>
            </div>
            <Form.List name="targetItems">
              {(fields, { add, remove }) => (
                <div className="space-y-2">
                  {fields.map(({ key, name, ...restField }) => (
                    <Space key={key} className="flex w-full flex-wrap" align="baseline">
                      <Form.Item {...restField} name={[name, 'name']} className="!mb-1">
                        <Input placeholder={translate("itemName_581")} className="!rounded-xl w-44" />
                      </Form.Item>
                      <Form.Item {...restField} name={[name, 'targetQty']} className="!mb-1">
                        <InputNumber min={1} placeholder={translate("quantity_114")} className="!rounded-xl w-28" />
                      </Form.Item>
                      <Form.Item {...restField} name={[name, 'unit']} className="!mb-1">
                        <Input placeholder={translate("unit_1337")} className="!rounded-xl w-24" />
                      </Form.Item>
                      <Button
                        type="text"
                        danger
                        aria-label={translate("removeItem_1338")}
                        icon={<Trash2 className="w-4 h-4" />}
                        onClick={() => remove(name)}
                      />
                    </Space>
                  ))}
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    block
                    icon={<Plus className="w-4 h-4" />}
                    className="rounded-xl border-sec-s300 text-sec-s800"
                  >

                    {translate("addARequestedItem_1339")}
                  </Button>
                </div>
              )}
            </Form.List>
          </div>

          <Form.Item label={translate("keywordTagsCommaSeparated_1340")} name="tagsString">
            <Input placeholder={translate("mountainsWarmClothingFloodsEmergency_1341")} size="large" className="!rounded-xl" />
          </Form.Item>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
            <Button size="large" className="rounded-xl" onClick={() => router.push('/campaigns')}>

              {translate("cancel_1342")}
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              size="large"
              className="h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm shadow-md shadow-p-s600/20"
            >

              {translate("submitForApproval_1343")}
            </Button>
          </div>
        </Form>
      </div>
    </section>
  );
};
