
'use client';

import React, {
  useEffect,
  useState,
} from 'react';
import { useTranslations } from 'next-intl';
import {
  Alert,
  Button,
  Empty,
  Input,
  Modal,
  Spin,
} from 'antd';
import {
  CheckCircle2,
  HeartHandshake,
  Search,
  X,
} from 'lucide-react';
import { campaignService } from '@/services/campaignService';
import { PostCampaign } from '@/types';

interface CampaignSelectorProps {
  value: PostCampaign | null;
  onChange: (campaign: PostCampaign | null) => void;
  disabled?: boolean;
}

export const CampaignSelector: React.FC<
  CampaignSelectorProps
> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const translate = useTranslations('ui');

  const [open, setOpen] = useState(false);

  const [campaigns, setCampaigns] =
    useState<PostCampaign[]>([]);

  const [selected, setSelected] =
    useState<PostCampaign | null>(null);

  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  // ── Load Active Campaigns ──
  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;

    const loadCampaigns = async () => {
      try {
        setLoading(true);
        setError(null);

        const data =
          await campaignService.listPublic({
            status: 'active',
          });

        if (cancelled) {
          return;
        }

        // listPublic returns Campaign[] directly
        const activeCampaigns = data
          .filter(
            (campaign) =>
              campaign.status === 'active'
          )
          .map((campaign) => ({
            _id: campaign._id,
            title: campaign.title,
            status: campaign.status,
          }));

        setCampaigns(activeCampaigns);

      } catch (err: unknown) {
        if (cancelled) {
          return;
        }

        console.error(
          'Load campaigns error:',
          err
        );

        setError(
          translate('communityCampaignLoadError')
        );

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadCampaigns();

    return () => {
      cancelled = true;
    };

  }, [open, translate]);

  // ── Open Campaign Selector ──
  const handleOpen = () => {
    if (disabled) {
      return;
    }

    setSelected(value);
    setSearch('');
    setError(null);
    setOpen(true);
  };

  // ── Confirm Selected Campaign ──
  const handleConfirm = () => {
    if (
      !selected ||
      disabled ||
      loading ||
      error ||
      !campaigns.some(
        (campaign) => campaign._id === selected._id
      )
    ) {
      return;
    }

    onChange(selected);
    setOpen(false);
  };

  // ── Remove Campaign ──
  const handleRemove = () => {
    if (disabled) {
      return;
    }

    onChange(null);
    setSelected(null);
  };

  // ── Normalize Vietnamese Search ──
  const normalizeText = (text: string) => {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  };

  // ── Filter Campaigns ──
  const filteredCampaigns = campaigns.filter(
    (campaign) =>
      normalizeText(campaign.title).includes(
        normalizeText(search)
      )
  );

  return (
    <div className="space-y-3">

      {/* ── Selected Campaign ── */}
      {value && (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-p-s50 border border-p-s100">

          <div className="w-11 h-11 rounded-xl bg-p-s100 flex items-center justify-center shrink-0">

            <HeartHandshake className="w-6 h-6 text-p-s600" />

          </div>

          <div className="flex-1 min-w-0">

            <p className="text-xs text-n-s500">

              {translate(
                'communityAttachedCampaign'
              )}

            </p>

            <p className="text-sm font-semibold text-p-s700 truncate">

              {value.title}

            </p>

          </div>

          {/* ── Remove Campaign Button ── */}
          <button
            type="button"
            disabled={disabled}
            onClick={handleRemove}
            title={translate(
              'communityRemoveCampaign'
            )}
            aria-label={translate(
              'communityRemoveCampaign'
            )}
            className="w-8 h-8 rounded-full flex items-center justify-center text-n-s500 hover:bg-red-50 hover:text-red-500 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >

            <X className="w-4 h-4" />

          </button>

        </div>
      )}

      {/* ── Open Campaign Button ── */}
      <button
        type="button"
        disabled={disabled}
        onClick={handleOpen}
        className="w-full flex items-center justify-between gap-3 p-3 rounded-xl border border-n-s200 hover:bg-n-s50 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >

        <span className="text-sm font-semibold text-n-s700">

          {value
            ? translate(
                'communityChangeCampaign'
              )
            : translate(
                'communityAttachCampaign'
              )}

        </span>

        <HeartHandshake className="w-6 h-6 text-p-s600" />

      </button>

      {/* ── Campaign Selection Modal ── */}
      <Modal
        open={open}
        centered
        width={520}
        onCancel={() => setOpen(false)}
        footer={null}
        title={
          <div className="text-center text-lg font-black text-n-s900 pb-3 border-b border-n-s200">

            {translate(
              'communitySelectCampaign'
            )}

          </div>
        }
      >

        <div className="space-y-4 pt-3">

          {/* ── Search Campaign ── */}
          <Input
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder={translate(
              'communitySearchCampaign'
            )}
            prefix={
              <Search className="w-4 h-4 text-n-s400" />
            }
            allowClear
            size="large"
          />

          {/* ── Error State ── */}
          {error && (
            <Alert
              type="error"
              title={error}
              showIcon
            />
          )}

          {/* ── Campaign List ── */}
          <div className="max-h-[360px] overflow-y-auto space-y-2">

            {loading ? (

              /* ── Loading State ── */
              <div className="flex justify-center py-10">

                <Spin />

              </div>

            ) : !error &&
              filteredCampaigns.length === 0 ? (

              /* ── Empty State ── */
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={translate(
                  'communityNoCampaignFound'
                )}
              />

            ) : !error ? (

              /* ── Campaign Items ── */
              filteredCampaigns.map((campaign) => {
                const isSelected =
                  selected?._id === campaign._id;

                return (
                  <button
                    key={campaign._id}
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      setSelected(campaign)
                    }
                    aria-pressed={isSelected}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left cursor-pointer transition-colors disabled:opacity-50 ${
                      isSelected
                        ? 'border-p-s500 bg-p-s50'
                        : 'border-n-s200 hover:bg-n-s100'
                    }`}
                  >

                    {/* ── Campaign Icon ── */}
                    <div className="w-12 h-12 rounded-xl bg-p-s100 flex items-center justify-center shrink-0">

                      <HeartHandshake className="w-6 h-6 text-p-s600" />

                    </div>

                    {/* ── Campaign Information ── */}
                    <div className="flex-1 min-w-0">

                      <p className="text-sm font-bold text-n-s900">

                        {campaign.title}

                      </p>

                      <p className="text-xs text-green-600 mt-1">

                        {translate(
                          'communityCampaignActive'
                        )}

                      </p>

                    </div>

                    {/* ── Selected Indicator ── */}
                    {isSelected && (
                      <CheckCircle2 className="w-5 h-5 text-p-s600 shrink-0" />
                    )}

                  </button>
                );
              })

            ) : null}

          </div>

          {/* ── Footer Actions ── */}
          <div className="flex items-center gap-3 pt-2">

            {/* ── Cancel Button ── */}
            <Button
              block
              onClick={() => setOpen(false)}
              className="!h-11 rounded-xl"
            >

              {translate('communityCancel')}

            </Button>

            {/* ── Confirm Button ── */}
            <Button
              block
              type="primary"
              disabled={
                disabled ||
                !selected ||
                loading ||
                Boolean(error) ||
                !campaigns.some(
                  (campaign) =>
                    campaign._id === selected._id
                )
              }
              onClick={handleConfirm}
              className="!h-11 rounded-xl font-semibold"
            >

              {translate(
                'communityConfirmCampaign'
              )}

            </Button>

          </div>

        </div>

      </Modal>

    </div>
  );
};
