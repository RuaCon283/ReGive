
'use client';

import React, {
  useEffect,
  useRef,
  useState,
} from 'react';
import { useTranslations } from 'next-intl';
import {
  Alert,
  Button,
  Input,
  Modal,
  Select,
} from 'antd';
import {
  Globe,
  ImagePlus,
  X,
} from 'lucide-react';
import {
  Post,
  PostType,
  PostCampaign,
} from '@/types';
import { postService } from '@/services/postService';
import { uploadService } from '@/services/uploadService';
import { PostImageUploader } from './PostImageUploader';
import { CampaignSelector } from './CampaignSelector';

interface EditPostModalProps {
  open: boolean;
  post: Post | null;
  onClose: () => void;
  onUpdated: (post: Post) => void;
}

export const EditPostModal: React.FC<
  EditPostModalProps
> = ({
  open,
  post,
  onClose,
  onUpdated,
}) => {
  const translate = useTranslations('ui');

  const [content, setContent] = useState('');
  const [type, setType] = useState<PostType>('general');

  // ── Campaign State ──
  const [selectedCampaign, setSelectedCampaign] =
    useState<PostCampaign | null>(null);

  // ── Image States ──
  const [existingImages, setExistingImages] =
    useState<string[]>([]);

  const [imageFiles, setImageFiles] =
    useState<File[]>([]);

  const [uploadedImages, setUploadedImages] =
    useState<string[]>([]);

  const [showUploader, setShowUploader] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [uploading, setUploading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const submittingRef = useRef(false);

  const maxImages = 5;

  // ── Initialize Edit Form ──
  useEffect(() => {
    if (open && post) {
      setContent(post.content);
      setType(post.type);

      // Load existing campaign
      setSelectedCampaign(post.campaign ?? null);

      // Load existing images
      setExistingImages([...post.images]);

      setImageFiles([]);
      setUploadedImages([]);
      setShowUploader(false);
      setError(null);
    }
  }, [open, post]);

  // ── Close Modal ──
  const handleClose = () => {
    if (submittingRef.current) {
      return;
    }

    onClose();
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
    } else {
      // Reset type when removing campaign
      setType((previous) =>
        previous === 'campaign_update'
          ? 'general'
          : previous
      );
    }

    setError(null);
  };

  // ── Remove Existing Image ──
  const handleRemoveImage = (index: number) => {
    if (submittingRef.current) {
      return;
    }

    setExistingImages((previous) =>
      previous.filter(
        (_, imageIndex) => imageIndex !== index
      )
    );

    setError(null);
  };

  // ── Select New Images ──
  const handleImageChange = (files: File[]) => {
    if (submittingRef.current) {
      return;
    }

    const remainingSlots =
      maxImages - existingImages.length;

    if (files.length > remainingSlots) {
      setError(
        translate('communityEditImageLimit')
      );

      return;
    }

    setImageFiles(files);
    setUploadedImages([]);
    setError(null);
  };

  // ── Save Changes ──
  const handleSubmit = async () => {
    if (!post || submittingRef.current) {
      return;
    }

    const trimmedContent = content.trim();

    if (
      !trimmedContent ||
      trimmedContent.length > 5000
    ) {
      setError(
        translate('communityInvalidContent')
      );

      return;
    }

    if (
      existingImages.length + imageFiles.length >
      maxImages
    ) {
      setError(
        translate('communityEditImageLimit')
      );

      return;
    }

    try {
      submittingRef.current = true;
      setSubmitting(true);
      setError(null);

      let newImages = uploadedImages;

      // ── Upload New Images ──
      if (
        imageFiles.length > 0 &&
        newImages.length === 0
      ) {
        setUploading(true);

        const uploadResult =
          await uploadService.uploadMultipleImages(
            imageFiles
          );

        newImages = uploadResult.files.map(
          (file) => file.url
        );

        setUploadedImages(newImages);
        setUploading(false);
      }

      // ── Combine Existing And New Images ──
      const images = [
        ...existingImages,
        ...newImages,
      ];

      // ── Update Post API ──
      const updatedPost =
        await postService.update(post._id, {
          content: trimmedContent,
          type,
          images,
          campaign: selectedCampaign?._id ?? null,
        });

      // ── Update Community Feed ──
      onUpdated(updatedPost);

      // ── Close Modal ──
      onClose();

    } catch (err: unknown) {
      console.error('Update post error:', err);

      setError(
        err instanceof Error
          ? err.message
          : translate('communityEditPostError')
      );

    } finally {
      submittingRef.current = false;
      setSubmitting(false);
      setUploading(false);
    }
  };

  if (!post) {
    return null;
  }

  const totalImages =
    existingImages.length + imageFiles.length;

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      centered
      width={560}
      closable={!submitting}
      keyboard={!submitting}
      mask={{ closable: !submitting }}
      title={
        <div className="text-center text-lg font-black text-n-s900 pb-3 border-b border-n-s200">

          {translate('communityEditPost')}

        </div>
      }
    >

      <div className="space-y-4 pt-3">

        {/* ── Author Information ── */}
        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-p-s100 to-p-s200 flex items-center justify-center text-p-s700 font-black shrink-0">

            {post.author?.fullName
              ?.charAt(0)
              .toUpperCase() || '?'}

          </div>

          <div>

            <p className="text-sm font-bold text-n-s900">

              {post.author?.fullName ||
                translate('communityUnknownAuthor')}

            </p>

            <div className="inline-flex items-center gap-1.5 bg-n-s100 rounded-md px-2 py-1 mt-1 text-xs text-n-s600">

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

        {/* ── Edit Content ── */}
        <Input.TextArea
          value={content}
          onChange={(event) =>
            setContent(event.target.value)
          }
          placeholder={translate(
            'communityCreatePlaceholder'
          )}
          maxLength={5000}
          showCount
          disabled={submitting}
          autoSize={{
            minRows: 4,
            maxRows: 10,
          }}
          variant="borderless"
          className="!px-0 !text-base"
        />

        {/* ── Existing Images ── */}
        {existingImages.length > 0 && (
          <div className="space-y-2">

            <p className="text-sm font-semibold text-n-s700">

              {translate('communityExistingImages')}

            </p>

            <div className="grid grid-cols-2 gap-2">

              {existingImages.map((image, index) => (
                <div
                  key={`${image}-${index}`}
                  className="relative rounded-xl overflow-hidden border border-n-s200 bg-n-s100"
                >

                  <img
                    src={image}
                    alt={`${translate('communityPostImage')} ${index + 1}`}
                    className="w-full h-32 sm:h-40 object-cover"
                  />

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() =>
                      handleRemoveImage(index)
                    }
                    aria-label={translate(
                      'communityRemovePhoto'
                    )}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer disabled:opacity-50"
                  >

                    <X className="w-4 h-4" />

                  </button>

                </div>
              ))}

            </div>

          </div>
        )}

        {/* ── New Image Uploader ── */}
        {showUploader && (
          <PostImageUploader
            files={imageFiles}
            onChange={handleImageChange}
            disabled={submitting}
          />
        )}

        {/* ── Add More Images ── */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-n-s200 p-3">

          <div>

            <p className="text-sm font-semibold text-n-s700">

              {translate('communityAddPhotos')}

            </p>

            <p className="text-xs text-n-s500 mt-1">

              {totalImages}/{maxImages}

            </p>

          </div>

          <Button
            type="text"
            disabled={
              submitting ||
              totalImages >= maxImages
            }
            onClick={() => setShowUploader(true)}
            icon={
              <ImagePlus className="w-6 h-6 text-p-s600" />
            }
          />

        </div>

        {/* ── Campaign Selector ── */}
        <CampaignSelector
          value={selectedCampaign}
          onChange={handleCampaignChange}
          disabled={submitting}
        />

        {/* ── Post Type ── */}
        <div className="space-y-2">

          <p className="text-sm font-semibold text-n-s700">

            {translate('communityPostType')}

          </p>

          <Select<PostType>
            value={type}
            onChange={setType}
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
              ...(post.type === 'announcement'
                ? [
                    {
                      value: 'announcement' as PostType,
                      label: 'Announcement',
                    },
                  ]
                : []),
            ]}
          />

        </div>

        {/* ── Footer Actions ── */}
        <div className="flex items-center gap-3 pt-2">

          <Button
            block
            disabled={submitting}
            onClick={handleClose}
            className="!h-11 rounded-xl"
          >

            {translate('communityCancel')}

          </Button>

          <Button
            block
            type="primary"
            loading={submitting}
            disabled={
              submitting ||
              !content.trim() ||
              content.trim().length > 5000 ||
              totalImages > maxImages
            }
            onClick={handleSubmit}
            className="!h-11 rounded-xl font-semibold"
          >

            {uploading
              ? translate('communityUploadingImages')
              : submitting
                ? translate('communitySavingPost')
                : translate('communitySaveChanges')}

          </Button>

        </div>

      </div>

    </Modal>
  );
};
