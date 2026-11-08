import { useTranslations } from "next-intl";
import React from 'react';
import { ShieldCheck, FileText, Lock, RefreshCw } from 'lucide-react';

export default function PolicyPage() {
  const translate = useTranslations("ui");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="border-b border-gray-200 pb-6 text-center">
        <h1 className="text-3xl font-black text-gray-900">{translate("policiesTermsOfOperation_1129")}</h1>
        <p className="text-xs text-gray-400 mt-2">{translate("lastUpdatedSeptember2026_1130")}</p>
      </div>

      <div className="space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-gray-100 shadow-sm text-sm text-gray-600 leading-relaxed">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-p-s600" />
            <span>{translate("1FinancialTransparency_1131")}</span>
          </h2>
          <p>

            {translate("regiveRecordsAllDonationsDirectlyInActualCampaignProgress_1132")}
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-sec-s600" />
            <span>{translate("2DonatedItemAcceptancePolicy_1133")}</span>
          </h2>
          <p>

            {translate("forBeneficiarySafetyAndHygieneRegiveAcceptsOnlyIntact_1134")}
          </p>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Lock className="w-5 h-5 text-sky-600" />
            <span>{translate("3PrivacyPersonalData_1135")}</span>
          </h2>
          <p>

            {translate("namesPhoneNumbersAddressesAndBeneficiaryCircumstancesAreStored_1136")}
          </p>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <span>{translate("4VolunteerRightsResponsibilities_1137")}</span>
          </h2>
          <p>

            {translate("volunteersParticipateWillinglyAndMustFollowSafetyRulesAnd_1138")}
          </p>
        </section>
      </div>
    </div>
  );
}
