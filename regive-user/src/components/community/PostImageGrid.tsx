
'use client';

import React from 'react';
import { Image } from 'antd';
import { useTranslations } from 'next-intl';

interface PostImageGridProps {
  images: string[];
}

export const PostImageGrid: React.FC<PostImageGridProps> = ({
  images,
}) => {
  const translate = useTranslations('ui');

  if (!images || images.length === 0) {
    return null;
  }

  const total = images.length;

  const getGridClass = () => {
    if (total === 1) {
      return 'grid-cols-1';
    }

    if (total === 2) {
      return 'grid-cols-2 h-[320px] sm:h-[420px]';
    }

    return 'grid-cols-2 grid-rows-2 h-[320px] sm:h-[420px]';
  };

  return (
    <Image.PreviewGroup>
      <div
        className={`grid gap-1 bg-n-s100 overflow-hidden ${getGridClass()}`}
      >
        {images.map((image, index) => {
          const hidden = index >= 4;

          const isLargeImage =
            total === 3 && index === 0;

          const showRemaining =
            total > 4 && index === 3;

          return (
            <div
              key={`${image}-${index}`}
              className={`relative min-w-0 min-h-0 overflow-hidden ${
                hidden ? 'hidden' : ''
              } ${
                isLargeImage ? 'row-span-2' : ''
              }`}
            >
              <Image
                src={image}
                alt={`${translate('communityPostImage')} ${index + 1}`}
                width="100%"
                height={total === 1 ? undefined : '100%'}
                className={
                  total === 1
                    ? 'w-full max-h-[520px] object-contain'
                    : 'w-full h-full object-cover'
                }
                preview={{
                  mask: (
                    <span className="text-sm font-semibold">
                      {translate('communityViewPhoto')}
                    </span>
                  ),
                }}
              />

              {showRemaining && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none">
                  <span className="text-white text-4xl font-bold">
                    +{total - 3}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Image.PreviewGroup>
  );
};
