import { useTranslations } from "next-intl";
import React from 'react';
import Link from 'next/link';
import { Button } from 'antd';
import {
  Heart,
  ShieldCheck,
  Repeat,
  Users,
  Target,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export default function AboutPage() {
  const translate = useTranslations("ui");

  return (
    <div className="space-y-16 pb-20">
      {/* Hero */}
      <section className="bg-gradient-to-b from-p-s50/70 via-sec-s50/30 to-slate-50 py-16 sm:py-24 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-p-s100 text-p-s700 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{translate("aSustainableMissionOfKindness_0")}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight">

            {translate("aboutRegiveACircularGivingPlatform_1")}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">

            {translate("weBelieveSharingCanGoBeyondAMomentOf_2")}
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-p-s100 text-p-s700 flex items-center justify-center font-bold">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-black text-gray-900">{translate("ourMission_3")}</h3>
          <p className="text-sm text-gray-600 leading-relaxed">

            {translate("connectGenerousDonorsDedicatedVolunteersAndPeopleInNeed_4")}
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-sec-s100 text-sec-s700 flex items-center justify-center font-bold">
            <Repeat className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-black text-gray-900">{translate("theCircularGivingModel_5")}</h3>
          <p className="text-sm text-gray-600 leading-relaxed">

            {translate("itemsYouNoLongerNeedAreCleanedInspectedAnd_6")}
          </p>
        </div>
      </section>

      {/* 3 Core Values */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-black text-gray-900">{translate("ourCoreValues_7")}</h2>
          <p className="text-sm text-gray-500 mt-2">

            {translate("threePillarsShapeHowRegiveWorksAndServesThe_8")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-xl bg-p-s50 text-p-s600 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-gray-900 text-lg">{translate("completeTransparency_9")}</h4>
            <p className="text-xs text-gray-500 leading-relaxed">

              {translate("allDonationsAndPurchasesAreAutomaticallyRecordedInReal_10")}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-xl bg-sec-s50 text-sec-s600 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-gray-900 text-lg">{translate("theRightSupportForTheRightPeople_11")}</h4>
            <p className="text-xs text-gray-500 leading-relaxed">

              {translate("supportRequestsAreCarefullyVerifiedToEnsureResourcesReach_12")}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-xl bg-sec-s50 text-sec-s600 flex items-center justify-center">
              <Heart className="w-6 h-6 fill-sec-s600 text-sec-s600" />
            </div>
            <h4 className="font-bold text-gray-900 text-lg">{translate("respectCompassion_13")}</h4>
            <p className="text-xs text-gray-500 leading-relaxed">

              {translate("giveWithEmpathyAndRespectForTheDignityOf_14")}
            </p>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="max-w-4xl mx-auto px-4 text-center">
        <div className="bg-gradient-to-br from-p-s100 via-sec-s50 to-i-s50 rounded-3xl p-10 space-y-4 shadow-md border-2 border-p-s200/30">
          <h3 className="text-2xl sm:text-3xl font-black text-n-s900">{translate("makeADifferenceWithRegive_15")}</h3>
          <p className="text-xs sm:text-sm text-n-s500 max-w-xl mx-auto">

            {translate("everySmallActionBringsHopeToSomeoneInNeed_16")}
          </p>
          <div className="pt-2">
            <Link href="/campaigns">
              <Button
                type="primary"
                size="large"
                className="h-12 px-8 rounded-xl bg-p-s500 hover:bg-p-s600 text-white font-bold text-sm"
              >

                {translate("exploreCampaignsNow_17")}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
