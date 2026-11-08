'use client';

import { useTranslations } from "next-intl";
import React from 'react';
import { Collapse } from 'antd';
import { HelpCircle, ChevronRight } from 'lucide-react';

export default function FAQPage() {
  const translate = useTranslations("ui");

  const faqItems = [
    {
      key: '1',
      label: translate("howCanIDonateMoneyToACampaign_248"),
      children: (
        <p className="text-sm text-gray-600 leading-relaxed">

          {translate("visitThe_249")} <strong>{translate("campaigns_250")}</strong>{translate("pageChooseACampaignAndClick_251")} <strong>{translate("donateMoney_252")}</strong>{translate("chooseAnAmountAndPayThroughRegiveSSandbox_253")}
        </p>
      ),
    },
    {
      key: '2',
      label: translate("howDoesDonatingItemsSuchAsClothingBooksAnd_254"),
      children: (
        <p className="text-sm text-gray-600 leading-relaxed">

          {translate("whenYouSelect_255")} <strong>{translate("donateItems_256")}</strong>  {translate("onACampaignEnterTheItemNameQuantityAnd_257")}
        </p>
      ),
    },
    {
      key: '3',
      label: translate("howAreMarketplaceProceedsUsed_258"),
      children: (
        <p className="text-sm text-gray-600 leading-relaxed">

          {translate("marketplaceItemsAreDonatedGoodsThatHaveBeenInspected_259")}
        </p>
      ),
    },
    {
      key: '4',
      label: translate("canIVolunteerForSpecificActivities_260"),
      children: (
        <p className="text-sm text-gray-600 leading-relaxed">

          {translate("yesEveryCampaignHasA_261")} <strong>{translate("volunteerRegistration_262")}</strong>{translate("sectionEnterYourSkillsAndAvailabilityOnceApprovedYou_263")}
        </p>
      ),
    },
    {
      key: '5',
      label: translate("whoCanSubmitABeneficiarySupportRequestOnRegive_264"),
      children: (
        <p className="text-sm text-gray-600 leading-relaxed">

          {translate("anyIndividualOrHouseholdRepresentativeInDifficultCircumstancesWho_265")} <strong>{translate("beneficiaryBeneficiary_266")}</strong>  {translate("canSubmitASupportRequestCoordinatorsWillVerifyThe_267")}
        </p>
      ),
    },
    {
      key: '6',
      label: translate("doSandboxPaymentsCostRealMoney_268"),
      children: (
        <p className="text-sm text-gray-600 leading-relaxed">

          {translate("noTheSandboxGatewayTestsAndSimulatesTransfersAnd_269")}
        </p>
      ),
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-2 border-b border-gray-200 pb-8">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-p-s100 text-p-s700 flex items-center justify-center mb-2">
          <HelpCircle className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-black text-gray-900">{translate("frequentlyAskedQuestionsFaq_270")}</h1>
        <p className="text-sm text-gray-500 max-w-lg mx-auto">

          {translate("answersToCommonQuestionsAboutDonationsVolunteeringAndReceiving_271")}
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
        <Collapse
          defaultActiveKey={['1', '2']}
          items={faqItems}
          bordered={false}
          className="bg-transparent"
        />
      </div>
    </div>
  );
}
