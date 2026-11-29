
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Progress, Skeleton } from 'antd';
import {
  HeartHandshake,
  ArrowRight,
  Heart,
  Users,
  Sprout,
} from 'lucide-react';
import { campaignService } from '@/services/campaignService';
import { Campaign } from '@/types';

export const CommunityRightSidebar: React.FC = () => {
  const translate = useTranslations('ui');

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        setError(false);

        const data = await campaignService.listPublic({
          status: 'active',
        });

        if (!cancelled) {
          setCampaigns(
            data
              .filter((campaign) => campaign.status === 'active')
              .slice(0, 3)
          );
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCampaigns();

    return () => {
      cancelled = true;
    };
  }, []);

  const communityValues = [
    {
      icon: Heart,
      label: translate('communityValueLove'),
    },
    {
      icon: Users,
      label: translate('communityValueConnection'),
    },
    {
      icon: Sprout,
      label: translate('communityValuePositive'),
    },
  ];

  return (
    <aside className="space-y-6">

      {/* ── Featured Campaigns ── */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-bold text-n-s700">
            {translate('communityFeaturedCampaigns')}
          </h2>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton
                key={index}
                active
                avatar
                paragraph={{ rows: 1 }}
              />
            ))}
          </div>
        ) : error ? (
          <p className="text-sm text-n-s500">
            {translate('communityCampaignLoadError')}
          </p>
        ) : campaigns.length === 0 ? (
          <p className="text-sm text-n-s500">
            {translate('communityNoCampaigns')}
          </p>
        ) : (
          <div className="space-y-3">
            {campaigns.map((campaign) => {
              const percent =
                campaign.targetAmount > 0
                  ? Math.min(
                      100,
                      Math.max(
                        0,
                        Math.round(
                          (campaign.raisedAmount /
                            campaign.targetAmount) * 100
                        )
                      )
                    )
                  : 0;

              return (
                <Link
                  key={campaign._id}
                  href={`/campaigns/${campaign._id}`}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-white transition-colors no-underline"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-p-s100 flex items-center justify-center shrink-0">
                    {campaign.bannerImage ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={campaign.bannerImage}
                        alt={campaign.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <HeartHandshake className="w-7 h-7 text-p-s600" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-n-s900 line-clamp-2">
                      {campaign.title}
                    </p>

                    <p className="text-xs text-p-s600 mt-1">
                      {translate('communityFundraising')}
                    </p>

                    <Progress
                      percent={percent}
                      size="small"
                      showInfo={false}
                      strokeColor="#16a34a"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <Link
          href="/campaigns"
          className="flex items-center gap-2 mt-4 text-sm font-semibold text-p-s600 hover:text-p-s700 no-underline"
        >
          {translate('communityViewCampaigns')}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      <div className="border-t border-n-s200" />

      {/* ── Community Values ── */}
      <section>
        <h2 className="text-base font-bold text-n-s700 mb-4">
          {translate('communityTitle')}
        </h2>

        <div className="space-y-4">
          {communityValues.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-p-s100 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-p-s600" />
                </div>

                <span className="text-sm text-n-s600">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

    </aside>
  );
};
