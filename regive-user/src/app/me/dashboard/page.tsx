'use client';
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button, Progress } from 'antd';
import {
  Gift,
  HandHeart,
  Package,
  CreditCard,
  LifeBuoy,
  ArrowRight,
  TrendingUp,
  Award,
  Sparkles,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { donationService } from '@/services/donationService';
import { volunteerService } from '@/services/volunteerService';
import { orderService } from '@/services/orderService';
import { supportService } from '@/services/supportService';
import { Donation, VolunteerRegistration, Order, SupportRequest } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { StatusBadge } from '@/components/shared/StatusBadge';
import { CardSkeleton } from '@/components/shared/LoadingSkeleton';


export default function UserDashboardPage() {
  const { formatVND, formatDate, formatCompact, formatMonth } = useLocalizedFormat();
  const translate = useTranslations("ui");
  function getImpactBadge(totalMoney: number, volCount: number) {
    if (totalMoney >= 5000000 || volCount >= 5) {
      return { title: translate("charityAmbassador_449"), level: translate("platinum_450"), color: 'from-amber-500 to-yellow-600', icon: '', nextGoal: translate("highestRankAchieved_451") };
    }
    if (totalMoney >= 1000000 || volCount >= 2) {
      return { title: translate("goldenHeart_452"), level: translate("gold_453"), color: 'from-p-s600 to-sec-s700', icon: '', nextGoal: translate("contributeMoreToReachPlatinum_454") };
    }
    return { title: translate("seedOfHope_455"), level: translate("companion_456"), color: 'from-sec-s600 to-sky-700', icon: '', nextGoal: translate("contributeVnd1000000ToBecomeAGolden_457") };
  }

  function buildMonthlyData(donations: Donation[]) {
    const now = new Date();
    const months: { key: string; label: string; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: formatMonth(d), total: 0 });
    }
    donations.forEach((don) => {
      if (don.type !== 'money' || don.status !== 'completed') return;
      const d = new Date(don.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const m = months.find((x) => x.key === key);
      if (m) m.total += don.amount || 0;
    });
    return months;
  }

  const { user } = useAuthStore();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerRegistration[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [supports, setSupports] = useState<SupportRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        const [dList, vList, oList] = await Promise.all([
          donationService.getMyDonations().catch(() => []),
          volunteerService.getMyRegistrations().catch(() => []),
          orderService.getMyOrders().catch(() => []),
        ]);
        setDonations(dList);
        setVolunteers(vList);
        setOrders(oList);

        if (user?.role === 'BENEFICIARY') {
          const sList = await supportService.getMyRequests().catch(() => []);
          setSupports(sList);
        }
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, [user]);

  const totalDonatedMoney = donations
    .filter((d) => d.type === 'money' && d.status === 'completed')
    .reduce((acc, d) => acc + (d.amount || 0), 0);

  const productDonations = donations.filter((d) => d.type === 'product');
  const badgeInfo = getImpactBadge(totalDonatedMoney, volunteers.length);
  const monthlyData = buildMonthlyData(donations);
  const maxMonthly = Math.max(...monthlyData.map((m) => m.total), 1);

  return (
    <DashboardLayout
      title={translate("hello_458", { value1: user?.fullName || translate("regiveMember_1146") })}
      subtitle={translate("yourPersonalDashboardAndGivingJourneyOnRegive_459")}
    >
      <div className="space-y-8">
        {/* Metric Cards */}
        {loading ? (
          <CardSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-p-s50 text-p-s600 flex items-center justify-center shrink-0">
                <Gift className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-400 font-medium block">{translate("totalMoneyDonated_460")}</span>
                <span className="text-lg font-black text-gray-900 truncate block">
                  {formatVND(totalDonatedMoney)}
                </span>
                <span className="text-[11px] text-p-s600 font-semibold">
                  {donations.length}  {translate("contributions_461")}{productDonations.length}  {translate("itemDonations_462")}
                </span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <HandHeart className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-400 font-medium block">{translate("volunteers_210")}</span>
                <span className="text-xl font-black text-gray-900 block">
                  {volunteers.length}
                </span>
                <span className="text-[11px] text-sky-600 font-semibold">

                  {translate("registeredCampaigns_463")}
                </span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-sec-s50 text-sec-s600 flex items-center justify-center shrink-0">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-400 font-medium block">{translate("marketplaceOrders_464")}</span>
                <span className="text-xl font-black text-gray-900 block">{orders.length}</span>
                <span className="text-[11px] text-sec-s600 font-semibold">{translate("donatedItems_465")}</span>
              </div>
            </div>

            {user?.role === 'BENEFICIARY' ? (
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <LifeBuoy className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-gray-400 font-medium block">{translate("supportRequests_466")}</span>
                  <span className="text-xl font-black text-gray-900 block">{supports.length}</span>
                  <span className="text-[11px] text-indigo-600 font-semibold">{translate("beneficiaryProfile_467")}</span>
                </div>
              </div>
            ) : (
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs text-gray-400 font-medium block">{translate("membershipRank_468")}</span>
                  <span className="text-base font-black text-gray-900 block truncate">
                    {badgeInfo.title}
                  </span>
                  <span className="text-[11px] text-amber-600 font-semibold">

                    {translate("level_469")} {badgeInfo.level}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Donation Trend Chart */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-5">
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-p-s600" />
              <span>{translate("donationTrends_470")}</span>
            </h3>
            <span className="text-xs text-gray-400">{translate("last6Months_471")}</span>
          </div>
          <div className="flex items-end gap-3 sm:gap-4">
            {monthlyData.map((m) => (
              <div key={m.key} className="flex-1 flex flex-col items-center gap-1.5 min-w-0">
                <span className="text-[10px] font-bold text-n-s700 truncate">
                  {m.total > 0 ? formatCompact(m.total) : ''}
                </span>
                <div
                  className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-p-s500 to-sec-s400 transition-all"
                  style={{ height: `${m.total > 0 ? Math.max(8, (m.total / maxMonthly) * 140) : 4}px` }}
                  title={m.total > 0 ? formatVND(m.total) : translate("noData_472")}
                />
                <span className="text-[10px] text-n-s500">{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Impact Passport Card */}
        <div className={`rounded-3xl p-6 sm:p-8 text-white shadow-xl bg-gradient-to-r ${badgeInfo.color} relative overflow-hidden`}>
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold border border-white/20">
                <Award className="w-3.5 h-3.5 text-amber-300" />
                <span>{translate("regiveGivingPassport_473")}</span>
              </div>
              <h3 className="text-2xl font-black">
                {badgeInfo.icon} {badgeInfo.title} — {user?.fullName}
              </h3>
              <p className="text-xs sm:text-sm text-white/90 max-w-lg leading-relaxed">

                {translate("thankYouForSupportingTheRegiveCommunityEveryContribution_474")}
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 min-w-[240px] space-y-2 text-xs">
              <div className="flex justify-between items-center text-white/90">
                <span>{translate("currentLevel_475")}</span>
                <span className="font-bold text-amber-300">{badgeInfo.level}</span>
              </div>
              <div className="flex justify-between items-center text-white/90">
                <span>{translate("activityPoints_476")}</span>
                <span className="font-bold text-white">{donations.length * 10 + volunteers.length * 20}  {translate("points_477")}</span>
              </div>
              <p className="text-[11px] text-white/80 pt-1 border-t border-white/10">

                {translate("goal_216")} {badgeInfo.nextGoal}
              </p>
            </div>
          </div>
        </div>

        {/* Personal ESG & Green Footprint */}
        <div className="bg-gradient-to-br from-p-s50 via-sec-s50 to-cyan-50 rounded-3xl p-6 sm:p-8 border border-p-s200/80 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-p-s100 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl"></span>
              <div>
                <h4 className="font-extrabold text-gray-900 text-base">{translate("yourEnvironmentalFootprintSocialImpact_478")}</h4>
                <p className="text-xs text-gray-500">{translate("measureTheEnvironmentalAndCommunityValueOfYourGiving_479")}</p>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-p-s600 text-white self-start sm:self-auto">

              {translate("personalEsgMetrics_480")}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
            <div className="bg-white/90 p-4 rounded-2xl border border-p-s100 shadow-xs">
              <span className="text-xs text-gray-400 font-medium block">{translate("itemsRecirculated_481")}</span>
              <span className="text-2xl font-black text-p-s800 font-mono mt-1 block">
                {productDonations.length}  {translate("items_426")}
              </span>
              <span className="text-[10px] text-p-s600 font-semibold block mt-1">{translate("savedFromLandfill_482")}</span>
            </div>

            <div className="bg-white/90 p-4 rounded-2xl border border-p-s100 shadow-xs">
              <span className="text-xs text-gray-400 font-medium block">{translate("wasteReduced_483")}</span>
              <span className="text-2xl font-black text-sec-s800 font-mono mt-1 block">
                ~{(productDonations.length * 1.2).toFixed(1)} kg
              </span>
              <span className="text-[10px] text-sec-s600 font-semibold block mt-1">{translate("redirectedForReuse_484")}</span>
            </div>

            <div className="bg-white/90 p-4 rounded-2xl border border-p-s100 shadow-xs">
              <span className="text-xs text-gray-400 font-medium block">{translate("reducedCo2Emissions_387")}</span>
              <span className="text-2xl font-black text-sky-800 font-mono mt-1 block">
                ~{(productDonations.length * 1.2 * 2.5).toFixed(1)} kg
              </span>
              <span className="text-[10px] text-sky-600 font-semibold block mt-1">{translate("manufacturingEnergySaved_485")}</span>
            </div>

            <div className="bg-white/90 p-4 rounded-2xl border border-p-s100 shadow-xs">
              <span className="text-xs text-gray-400 font-medium block">{translate("nutritiousMealsProvided_486")}</span>
              <span className="text-2xl font-black text-amber-700 font-mono mt-1 block">
                ~{Math.max(1, Math.floor(totalDonatedMoney / 30000))}  {translate("meals_487")}
              </span>
              <span className="text-[10px] text-amber-600 font-semibold block mt-1">{translate("forChildrenInRemoteAreas_488")}</span>
            </div>
          </div>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="bg-gradient-to-r from-p-s50 via-sec-s50 to-i-s50 rounded-3xl p-6 sm:p-8 shadow-sm border-2 border-p-s200/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-n-s900">{translate("keepSpreadingKindness_489")}</h3>
            <p className="text-xs text-n-s500 max-w-md">

              {translate("continueDonatingMoneyGivingUsableItemsOrJoiningThe_490")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/campaigns">
              <Button type="primary" className="h-10 rounded-xl bg-p-s500 hover:bg-p-s600 text-white font-bold border-0">

                {translate("supportACampaign_491")}
              </Button>
            </Link>
            <Link href="/marketplace">
              <Button className="h-10 rounded-xl border-2 border-p-s300 text-p-s700 font-semibold hover:border-p-s400 bg-white">

                {translate("itemMarketplace_492")}
              </Button>
            </Link>
            {user?.role === 'BENEFICIARY' && (
              <Link href="/support/new">
                <Button className="h-10 rounded-xl bg-w-s500 hover:bg-w-s600 text-white font-bold border-0">

                  {translate("createASupportRequest_493")}
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Recent Activity Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Donations */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <Gift className="w-4 h-4 text-p-s600" />
                <span>{translate("recentDonations_494")}</span>
              </h3>
              <Link href="/me/donations" className="text-xs font-semibold text-p-s600 hover:underline">

                {translate("viewAll_495")}{donations.length})
              </Link>
            </div>

            {donations.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">{translate("noDonationsYet_496")}</p>
            ) : (
              <div className="space-y-3">
                {donations.slice(0, 4).map((d) => (
                  <div
                    key={d._id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-gray-800">
                        {typeof d.campaign === 'object' && d.campaign?.title
                          ? d.campaign.title
                          : translate("charityCampaigns_200")}
                      </p>
                      <p className="text-gray-500 mt-0.5">
                        {d.type === 'money' ? formatVND(d.amount) : translate("items_497", { value1: d.productInfo?.name || translate("item_408") })} • {formatDate(d.createdAt)}
                      </p>
                    </div>
                    <StatusBadge type="donation" status={d.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Volunteer Registrations */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <HandHeart className="w-4 h-4 text-sky-600" />
                <span>{translate("volunteerActivities_498")}</span>
              </h3>
              <Link href="/me/volunteers" className="text-xs font-semibold text-sky-600 hover:underline">

                {translate("viewAll_495")}{volunteers.length})
              </Link>
            </div>

            {volunteers.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">{translate("youHavenTRegisteredToVolunteerForACampaign_499")}</p>
            ) : (
              <div className="space-y-3">
                {volunteers.slice(0, 4).map((v) => (
                  <div
                    key={v._id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-gray-800">
                        {typeof v.campaign === 'object' && v.campaign?.title
                          ? v.campaign.title
                          : translate("charityCampaigns_200")}
                      </p>
                      <p className="text-gray-500 mt-0.5">
                        {v.schedule?.date ? (
                          <>📅 {formatDate(v.schedule.date)} {v.schedule.timeSlot ? `• ${v.schedule.timeSlot}` : translate("allDay_500")}{v.schedule.location ? ` • 📍 ${v.schedule.location}` : ''}</>
                        ) : (
                          <>{translate("schedule_180")} {v.schedule?.timeSlot || translate("allDay_181")} • {formatDate(v.createdAt)}</>
                        )}
                      </p>
                    </div>
                    <StatusBadge type="volunteer" status={v.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
