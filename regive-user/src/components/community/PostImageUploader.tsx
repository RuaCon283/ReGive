
'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Upload, Alert } from 'antd';
import { ImagePlus, X } from 'lucide-react';

interface PostImageUploaderProps {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
}

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];

export const PostImageUploader: React.FC<
  PostImageUploaderProps
> = ({
  files,
  onChange,
  disabled = false,
}) => {
  const translate = useTranslations('ui');

  const [error, setError] = useState<string | null>(null);
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(() => {
    const urls = files.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  const handleRemove = (index: number) => {
    if (disabled) return;

    onChange(
      files.filter((_, fileIndex) => fileIndex !== index)
    );

    setError(null);
  };

  return (
    <div className="border border-n-s200 rounded-xl p-3 space-y-3">

      {/* ── Upload Error ── */}
      {error && (
        <Alert
          type="warning"
          title={error}
          showIcon
        />
      )}

      {/* ── Upload Area ── */}
      {files.length < MAX_IMAGES && (
        <Upload
          accept="image/jpeg,image/png,image/gif,image/webp"
          multiple
          showUploadList={false}
          disabled={disabled}
          beforeUpload={(file, fileList) => {
            if (file !== fileList[0]) {
              return Upload.LIST_IGNORE;
            }

            const validFiles = fileList.filter(
              (item) =>
                ALLOWED_TYPES.includes(item.type) &&
                item.size <= MAX_FILE_SIZE
            );

            const availableSlots = MAX_IMAGES - files.length;

            if (validFiles.length !== fileList.length) {
              setError(
                translate('communityInvalidImage')
              );
            } else if (validFiles.length > availableSlots) {
              setError(
                translate('communityMaxImages')
              );
            } else {
              setError(null);
            }

            onChange([
              ...files,
              ...validFiles.slice(0, availableSlots),
            ]);

            return Upload.LIST_IGNORE;
          }}
        >
          <div className="flex items-center gap-2 px-4 py-3 bg-n-s100 hover:bg-n-s200 rounded-xl cursor-pointer transition-colors">
            <ImagePlus className="w-5 h-5 text-p-s600" />

            <span className="text-sm font-semibold text-n-s700">
              {translate('communityAddPhotos')}
            </span>
          </div>
        </Upload>
      )}

      {/* ── Image Preview Grid ── */}
      {previews.length > 0 && (
        <div
          className={`grid gap-2 ${
            previews.length === 1
              ? 'grid-cols-1'
              : 'grid-cols-2'
          }`}
        >
          {previews.map((preview, index) => (
            <div
              key={preview}
              className="relative rounded-xl overflow-hidden bg-n-s100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt={`${translate('communityPostImage')} ${index + 1}`}
                className={`w-full object-cover ${
                  previews.length === 1
                    ? 'max-h-[300px]'
                    : 'h-36'
                }`}
              />

              <button
                type="button"
                disabled={disabled}
                onClick={() => handleRemove(index)}
                aria-label={translate('communityRemovePhoto')}
                className="absolute top-2 right-2 w-8 h-8 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-colors disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ── Image Counter ── */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-n-s500">
          {translate('communityImageHint')}
        </span>

        <span className="text-xs font-semibold text-n-s600 shrink-0">
          {files.length}/{MAX_IMAGES}
        </span>
      </div>

    </div>
  );
};
