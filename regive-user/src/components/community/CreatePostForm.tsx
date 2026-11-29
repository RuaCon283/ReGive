
'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import {
  Alert,
  Button,
  Input,
  Modal,
  Select,
} from 'antd';
import {
  ImagePlus,
  HeartHandshake,
  SquarePen,
  Globe,
  UserRound,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { postService } from '@/services/postService';
import { uploadService } from '@/services/uploadService';
import { PostImageUploader } from './PostImageUploader';
import { CampaignSelector } from './CampaignSelector';
import { PostType, PostCampaign } from '@/types';

interface CreatePostFormProps {
  onCreated: () => void;
}

export const CreatePostForm: React.FC<
  CreatePostFormProps
> = ({
  onCreated,
}) => {
  const translate = useTranslations('ui');
  const { user, initialized } = useAuthStore();

  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [type, setType] = useState<PostType>('general');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submittingRef = useRef(false);

  // ── Image Upload States ──
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  const [showImageUploader, setShowImageUploader] =
    useState(false);

  const [uploading, setUploading] = useState(false);

  const [uploadedImages, setUploadedImages] =
    useState<string[]>([]);

  // ── Campaign States ──
  const [selectedCampaign, setSelectedCampaign] =
    useState<PostCampaign | null>(null);

  const [showCampaignSelector, setShowCampaignSelector] =
    useState(false);

  const canCreate = user?.role === 'USER';

  // ── Reset Form ──
  const resetForm = () => {
    setContent('');
    setType('general');
    setError(null);

    // Reset Images
    setImageFiles([]);
    setShowImageUploader(false);
    setUploading(false);
    setUploadedImages([]);

    // Reset Campaign
    setSelectedCampaign(null);
    setShowCampaignSelector(false);
  };

  // ── Close Modal ──
  const handleClose = () => {
    if (submittingRef.current) {
      return;
    }

    setOpen(false);
    resetForm();
  };

  // ── Open Image Uploader ──
  const handleOpenImageUploader = () => {
    if (submittingRef.current) {
      return;
    }

    setShowImageUploader(true);
    setOpen(true);
  };

  // ── Open Campaign Selector ──
  const handleOpenCampaignSelector = () => {
    if (submittingRef.current) {
      return;
    }

    setShowCampaignSelector(true);
    setOpen(true);
  };

  // ── Handle Image Changes ──
  const handleImageChange = (files: File[]) => {
    if (submittingRef.current) {
      return;
    }

    setImageFiles(files);
    setUploadedImages([]);
  };

  // ── Handle Campaign Changes ──
  const handleCampaignChange = (
    campaign: PostCampaign | null
  ) => {
    if (submittingRef.current) {
      return;
    }

    setSelectedCampaign(campaign);

    // Automatically select Campaign Update
    if (campaign) {
      setType('campaign_update');
    }

    // Reset post type when removing campaign
    if (!campaign && type === 'campaign_update') {
      setType('general');
    }

    setError(null);
  };

  // ── Create Post ──
  const handleSubmit = async () => {
    const trimmedContent = content.trim();

    if (
      !canCreate ||
      submittingRef.current
    ) {
      return;
    }

    if (
      !trimmedContent ||
      trimmedContent.length > 5000
    ) {
      setError(
        translate('communityInvalidContent')
      );

      return;
    }

    try {
      submittingRef.current = true;
      setSubmitting(true);
      setError(null);

      let images = uploadedImages;

      // ── Upload Images ──
      if (
        imageFiles.length > 0 &&
        images.length === 0
      ) {
        setUploading(true);

        const uploadResult =
          await uploadService.uploadMultipleImages(
            imageFiles
          );

        images = uploadResult.files.map(
          (file) => file.url
        );

        setUploadedImages(images);
        setUploading(false);
      }

      // ── Create Post With Campaign ──
      await postService.create({
        content: trimmedContent,
        type,
        images,
        campaign: selectedCampaign?._id || null,
      });

      // ── Reset Form After Success ──
      setOpen(false);
      resetForm();

      // ── Refresh Community Feed ──
      onCreated();

    } catch (err: unknown) {
      console.error('Create post error:', err);

      setError(
        err instanceof Error
          ? err.message
          : translate('communityCreateError')
      );

    } finally {
      submittingRef.current = false;
      setUploading(false);
      setSubmitting(false);
    }
  };

  // ── Authentication Loading ──
  if (!initialized) {
    return null;
  }

  // ── Guest User ──
  if (!user) {
    return (
      <div className="bg-white rounded-2xl border border-n-s200 shadow-sm p-5">

        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-full bg-p-s100 flex items-center justify-center shrink-0">

            <UserRound className="w-5 h-5 text-p-s600" />

          </div>

          <p className="text-sm text-n-s600 flex-1">

            {translate('communityLoginToPost')}

          </p>

          <Link href="/login">

            <Button type="primary">

              {translate('communityLogin')}

            </Button>

          </Link>

        </div>

      </div>
    );
  }

  // ── Role Permission ──
  if (!canCreate) {
    return null;
  }

  return (
    <>
      {/* ── Create Post Card ── */}
      <div className="bg-white rounded-2xl border border-n-s200 shadow-sm p-4">

        <div className="flex items-center gap-3">

          {/* ── User Avatar ── */}
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-p-s100 to-p-s200 text-p-s700 font-black flex items-center justify-center shrink-0">

            {user.fullName
              ?.charAt(0)
              .toUpperCase() || '?'}

          </div>

          {/* ── Create Post Trigger ── */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex-1 min-w-0 bg-n-s100 hover:bg-n-s200 transition-colors rounded-full px-5 py-3 text-left text-sm text-n-s500 cursor-pointer"
          >

            {translate(
              'communityCreatePlaceholder'
            )}

          </button>

        </div>

        {/* ── Quick Actions ── */}
        <div className="border-t border-n-s200 mt-4 pt-2 grid grid-cols-3 gap-1">

          {/* ── Photo Button ── */}
          <button
            type="button"
            onClick={handleOpenImageUploader}
            className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-n-s600 hover:bg-n-s100 cursor-pointer transition-colors"
          >

            <ImagePlus className="w-5 h-5 text-green-600 shrink-0" />

            <span>
              {translate('communityPhoto')}
            </span>

          </button>

          {/* ── Campaign Button ── */}
          <button
            type="button"
            onClick={handleOpenCampaignSelector}
            className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-n-s600 hover:bg-n-s100 cursor-pointer transition-colors"
          >

            <HeartHandshake className="w-5 h-5 text-amber-500 shrink-0" />

            <span>
              {translate('communityCampaign')}
            </span>

          </button>

          {/* ── Create Post Button ── */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-n-s600 hover:bg-n-s100 cursor-pointer transition-colors"
          >

            <SquarePen className="w-5 h-5 text-p-s600 shrink-0" />

            <span>
              {translate('communityPublish')}
            </span>

          </button>

        </div>

      </div>

      {/* ── Create Post Modal ── */}
      <Modal
        open={open}
        onCancel={handleClose}
        footer={null}
        centered
        width={560}
        closable={!submitting}
        mask={{ closable: !submitting }}
        keyboard={!submitting}
        title={
          <div className="text-center text-xl font-bold text-n-s900 pb-3 border-b border-n-s200">

            {translate('communityCreateTitle')}

          </div>
        }
      >

        <div className="space-y-4 pt-2">

          {/* ── Author Information ── */}
          <div className="flex items-center gap-3">

            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-p-s100 to-p-s200 text-p-s700 font-black flex items-center justify-center shrink-0">

              {user.fullName
                ?.charAt(0)
                .toUpperCase() || '?'}

            </div>

            <div>

              <p className="font-bold text-n-s900">

                {user.fullName}

              </p>

              <div className="inline-flex items-center gap-1.5 bg-n-s100 rounded-md px-2 py-1 mt-1 text-xs font-semibold text-n-s600">

                <Globe className="w-3 h-3" />

                {translate('communityPublic')}

              </div>

            </div>

          </div>

          {/* ── Error Message ── */}
          {error && (
            <Alert
              type="error"
              title={error}
              showIcon
            />
          )}

          {/* ── Post Content ── */}
          <Input.TextArea
            value={content}
            onChange={(event) =>
              setContent(event.target.value)
            }
            placeholder={translate(
              'communityCreatePlaceholder'
            )}
            autoSize={{
              minRows: 5,
              maxRows: 10,
            }}
            maxLength={5000}
            showCount
            disabled={submitting}
            variant="borderless"
            className="text-base"
          />

          {/* ── Image Uploader ── */}
          {showImageUploader && (
            <PostImageUploader
              files={imageFiles}
              onChange={handleImageChange}
              disabled={submitting}
            />
          )}

          {/* ── Campaign Selector ── */}
          {showCampaignSelector && (
            <CampaignSelector
              value={selectedCampaign}
              onChange={handleCampaignChange}
              disabled={submitting}
            />
          )}

          {/* ── Post Type ── */}
          <div className="space-y-2">

            <label className="text-sm font-semibold text-n-s700">

              {translate('communityPostType')}

            </label>

            <Select<PostType>
              value={type}
              onChange={(value) => setType(value)}
              disabled={submitting}
              className="w-full"
              options={[
                {
                  value: 'general',
                  label: translate(
                    'communityTypeGeneral'
                  ),
                },
                {
                  value: 'campaign_update',
                  label: translate(
                    'communityTypeCampaign'
                  ),
                },
                {
                  value: 'volunteer_story',
                  label: translate(
                    'communityTypeVolunteer'
                  ),
                },
              ]}
            />

          </div>

          {/* ── Additional Actions ── */}
          <div className="flex items-center justify-between gap-3 border border-n-s200 rounded-xl p-4">

            <span className="text-sm font-bold text-n-s700">

              {translate('communityAddToPost')}

            </span>

            <div className="flex items-center gap-4">

              {/* ── Add Photo ── */}
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  setShowImageUploader(true)
                }
                className="hover:scale-110 cursor-pointer transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                title={translate('communityPhoto')}
                aria-label={translate(
                  'communityPhoto'
                )}
              >

                <ImagePlus className="w-6 h-6 text-green-600" />

              </button>

              {/* ── Attach Campaign ── */}
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  setShowCampaignSelector(true)
                }
                title={translate(
                  'communityAttachCampaign'
                )}
                aria-label={translate(
                  'communityAttachCampaign'
                )}
                className={`relative hover:scale-110 cursor-pointer transition-transform disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedCampaign
                    ? 'text-p-s600'
                    : 'text-amber-500'
                }`}
              >

                <HeartHandshake className="w-6 h-6" />

                {/* ── Selected Indicator ── */}
                {selectedCampaign && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-green-500 border border-white" />
                )}

              </button>

            </div>

          </div>

          {/* ── Submit Button ── */}
          <Button
            type="primary"
            block
            size="large"
            loading={submitting}
            disabled={
              submitting ||
              !content.trim() ||
              content.length > 5000
            }
            onClick={handleSubmit}
            className="rounded-xl font-bold"
          >

            {uploading
              ? translate('communityUploadingImages')
              : submitting
                ? translate('communityPublishing')
                : translate('communityPublish')}

          </Button>

        </div>

      </Modal>
    </>
  );
};
