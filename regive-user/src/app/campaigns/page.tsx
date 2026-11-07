'use client';
import { useTranslations } from "next-intl";
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { Select, Button, Alert } from 'antd';
import {
  RefreshCw,
  Plus,
  Sparkles,
} from 'lucide-react';
import { campaignService } from '@/services/campaignService';
import { Campaign } from '@/types';
import { CampaignCard } from '@/components/shared/CampaignCard';
import { CardSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { SearchInput } from '@/components/shared/SearchInput';
import { CampaignQuickViewDrawer } from '@/components/campaigns/CampaignQuickViewDrawer';
import { QuickDonateModal } from '@/components/campaigns/QuickDonateModal';
import { QuickVolunteerModal } from '@/components/campaigns/QuickVolunteerModal';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";


export default function CampaignsPage() {
  const { formatVND } = useLocalizedFormat();
  const translate = useTranslations("ui");
  const CAUSE_CATEGORIES = [
    { id: 'all', label: translate("allCampaigns_19") },
    { id: 'children', label: translate("childrenWarmClothing_20") },
    { id: 'disaster_relief', label: translate("floodDisasterRelief_21") },
    { id: 'poverty_alleviation', label: translate("mealsWithLove_22") },
    { id: 'education', label: translate("booksEducation_23") },
    { id: 'environment', label: translate("cleanWaterForRuralCommunities_24") },
    { id: 'healthcare', label: translate("healthcareSmiles_25") },
  ];

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');

  // Modals & Drawers state
  const [quickViewCampaign, setQuickViewCampaign] = useState<Campaign | null>(null);
  const [donateModalCampaign, setDonateModalCampaign] = useState<Campaign | null>(null);
  const [volunteerModalCampaign, setVolunteerModalCampaign] = useState<Campaign | null>(null);

  const fetchCampaigns = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // Luôn chỉ lấy chiến dịch đang hoạt động cho trang công khai
      const data = await campaignService.listPublic({ status: 'active' });
      setCampaigns(data);
    } catch (err: any) {
      setError(err.message || translate("unableToLoadCampaigns_26"));
    } finally {
      setLoading(false);
    }
  }, [translate]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  // Unique locations from data
  const locations = useMemo(() => {
    const locSet = new Set<string>();
    campaigns.forEach((c) => {
      if (c.location) locSet.add(c.location);
    });
    return Array.from(locSet);
  }, [campaigns]);

  // Aggregates
  const totalRaised = useMemo(() => {
    return campaigns.reduce((sum, c) => sum + (c.raisedAmount || 0), 0);
  }, [campaigns]);

  // Filter and sort logic
  const filteredCampaigns = useMemo(() => {
    return campaigns
      .filter((c) => {
        const matchesSearch =
          c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.goal?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.organization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.location?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory = selectedCategory === 'all' || c.category === selectedCategory;
        const matchesLocation = locationFilter === 'all' || c.location === locationFilter;
        const matchesStatus = statusFilter === 'all' || c.status === statusFilter;

        return matchesSearch && matchesCategory && matchesLocation && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.startDate || b.createdAt).getTime() - new Date(a.startDate || a.createdAt).getTime();
        }
        if (sortBy === 'progress') {
          const pA = a.targetAmount ? a.raisedAmount / a.targetAmount : 0;
          const pB = b.targetAmount ? b.raisedAmount / b.targetAmount : 0;
          return pB - pA;
        }
        if (sortBy === 'urgent') {
          // Ưu tiên theo mức khẩn cấp thật (emergency > urgent > normal), tie-break bằng ngày kết thúc gần nhất
          const urgencyRank: Record<string, number> = { emergency: 0, urgent: 1, normal: 2 };
          const uA = urgencyRank[a.urgency ?? 'normal'] ?? 2;
          const uB = urgencyRank[b.urgency ?? 'normal'] ?? 2;
          if (uA !== uB) return uA - uB;
          return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
        }
        if (sortBy === 'targetAsc') {
          return a.targetAmount - b.targetAmount;
        }
        return 0;
      });
  }, [campaigns, searchQuery, selectedCategory, locationFilter, statusFilter, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header with Action Button & Live Stats */}
      <div className="bg-gradient-to-r from-p-s100 via-sec-s50 to-i-s50 rounded-3xl p-8 sm:p-10 shadow-md relative overflow-hidden border-2 border-p-s200/30">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-p-s100 text-p-s700 text-xs font-bold border border-p-s200">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{translate("regiveCircularGivingPlatform_27")}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-n-s900 tracking-tight">

              {translate("charityCampaigns_28")}
            </h1>
            <p className="text-n-s500 text-sm leading-relaxed">

              {translate("discoverAndSupportFundraisingItemDonationAndVolunteerInitiatives_29")}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <Link
              href="/campaigns/create"
              className="inline-flex h-12 items-center justify-center gap-2 px-6 rounded-2xl bg-p-s500 hover:bg-p-s400 text-white font-bold text-sm shadow-md border-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{translate("proposeACampaign_30")}</span>
            </Link>
          </div>
        </div>

        {/* Live Aggregates Strip */}
        <div className="mt-8 pt-6 border-t border-p-s200/40 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-n-s400 block mb-0.5">{translate("activeFundraisingCampaigns_31")}</span>
            <strong className="text-p-s700 text-lg font-black">{campaigns.length}  {translate("projects_32")}</strong>
          </div>
          <div>
            <span className="text-n-s400 block mb-0.5">{translate("totalContributions_33")}</span>
            <strong className="text-p-s700 text-lg font-black">{formatVND(totalRaised)}</strong>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="text-n-s400 block mb-0.5">{translate("inspectionProcess_34")}</span>
            <strong className="text-p-s700 text-lg font-black">{translate("100Transparent_35")}</strong>
          </div>
        </div>
      </div>

      {/* Cause Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CAUSE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all border ${selectedCategory === cat.id
                ? 'bg-p-s700 border-p-s700 text-white shadow-sm'
                : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
              }`}
          >
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Search & Multifaceted Filter Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex-1">
          <SearchInput
            placeholder={translate("searchByCampaignGoalOrganizationOrLocation_36")}
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
          <Select
            value={locationFilter}
            onChange={setLocationFilter}
            size="large"
            className="min-w-[140px]"
            options={[
              { label: translate("allLocations_37"), value: 'all' },
              ...locations.map((loc) => ({ label: loc, value: loc })),
            ]}
          />

          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            size="large"
            className="min-w-[130px]"
            options={[
              { label: translate("allStatuses_38"), value: 'all' },
              { label: translate("active_39"), value: 'active' },
              { label: translate("completed_40"), value: 'closed' },
            ]}
          />

          <Select
            value={sortBy}
            onChange={setSortBy}
            size="large"
            className="min-w-[160px]"
            options={[
              { label: translate("newest_41"), value: 'newest' },
              { label: translate("highestProgress_42"), value: 'progress' },
              { label: translate("urgentSupportNeeded_43"), value: 'urgent' },
              { label: translate("fundraisingGoal_44"), value: 'targetAsc' },
            ]}
          />

          <Button
            icon={<RefreshCw className="w-4 h-4" />}
            onClick={fetchCampaigns}
            size="large"
            className="rounded-xl"
            title={translate("refreshData_45")}
          />
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <Alert
          message={translate("unableToLoadData_46")}
          description={error}
          type="error"
          showIcon
          action={
            <Button size="small" type="primary" onClick={fetchCampaigns}>

              {translate("tryAgain_47")}
            </Button>
          }
        />
      )}

      {/* Campaigns Grid */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : filteredCampaigns.length === 0 ? (
        <EmptyState
          title={translate("noMatchingCampaigns_48")}
          description={translate("tryChangingYourSearchOrClearingTheCategoryFilters_49")}
          actionText={translate("resetFilters_50")}
          onAction={() => {
            setSearchQuery('');
            setSelectedCategory('all');
            setLocationFilter('all');
            setStatusFilter('all');
            setSortBy('newest');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCampaigns.map((c) => (
            <CampaignCard
              key={c._id}
              campaign={c}
              onQuickView={(camp) => setQuickViewCampaign(camp)}
              onQuickDonate={(camp) => setDonateModalCampaign(camp)}
            />
          ))}
        </div>
      )}

      {/* Drawer: Quick View Campaign */}
      <CampaignQuickViewDrawer
        campaign={quickViewCampaign}
        open={Boolean(quickViewCampaign)}
        onClose={() => setQuickViewCampaign(null)}
        onOpenDonateMoney={(camp) => setDonateModalCampaign(camp)}
        onOpenVolunteer={(camp) => setVolunteerModalCampaign(camp)}
      />

      {/* Modal: Quick Donate Money */}
      <QuickDonateModal
        campaign={donateModalCampaign}
        open={Boolean(donateModalCampaign)}
        onClose={() => setDonateModalCampaign(null)}
      />

      {/* Modal: Quick Volunteer Registration */}
      <QuickVolunteerModal
        campaign={volunteerModalCampaign}
        open={Boolean(volunteerModalCampaign)}
        onClose={() => setVolunteerModalCampaign(null)}
        onSuccess={() => fetchCampaigns()}
      />
    </div>
  );
}
