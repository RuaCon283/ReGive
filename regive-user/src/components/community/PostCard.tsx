
'use client';

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import {
  ThumbsUp,
  MessageCircle,
  MoreHorizontal,
  Globe,
  Pin,
  Pencil,
  Trash2,
  HeartHandshake,
  ChevronRight,
} from 'lucide-react';
import { Post } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import { PostImageGrid } from './PostImageGrid';
import { PostCommentSection } from './PostCommentSection';

interface PostCardProps {
  post: Post;
  liking?: boolean;
  onLike?: (post: Post) => void;
  onEdit?: (post: Post) => void;
  onDelete?: (post: Post) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  liking = false,
  onLike,
  onEdit,
  onDelete,
}) => {
  const translate = useTranslations('ui');
  const locale = useLocale();

  const user = useAuthStore((state) => state.user);

  // ── Comment States ──
  const [showComments, setShowComments] = useState(false);

  const [commentCount, setCommentCount] = useState(
    post.commentCount
  );

  // ── Action Menu States ──
  const [showMenu, setShowMenu] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // ── Owner Permission ──
  const isOwner = Boolean(
    user?.id &&
    post.author?._id &&
    String(user.id) === String(post.author._id)
  );

  // ── Synchronize Comment Count ──
  useEffect(() => {
    setCommentCount(post.commentCount);
  }, [post._id, post.commentCount]);

  // ── Close Menu When Clicking Outside ──
  useEffect(() => {
    if (!showMenu) {
      return;
    }

    const handleClickOutside = (event: PointerEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setShowMenu(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowMenu(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener(
      'pointerdown',
      handleClickOutside
    );

    document.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleClickOutside
      );

      document.removeEventListener(
        'keydown',
        handleKeyDown
      );
    };
  }, [showMenu]);

  // ── Close Menu When Post Or User Changes ──
  useEffect(() => {
    setShowMenu(false);
  }, [post._id, user?.id]);

  // ── Update Comment Count ──
  const handleCommentCountChange = useCallback(
    (count: number) => {
      setCommentCount(count);
    },
    []
  );

  // ── Toggle Comment Section ──
  const handleToggleComments = () => {
    setShowComments((previous) => !previous);
    setShowMenu(false);
  };

  // ── Toggle Action Menu ──
  const handleToggleMenu = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    setShowMenu((previous) => !previous);
  };

  // ── Edit Post ──
  const handleEditPost = () => {
    setShowMenu(false);

    if (isOwner && onEdit) {
      onEdit(post);
    }
  };

  // ── Delete Post ──
  const handleDeletePost = () => {
    setShowMenu(false);

    if (isOwner && onDelete) {
      onDelete(post);
    }
  };

  // ── Relative Time ──
  const formatPostTime = (date: string) => {
    const timestamp = new Date(date).getTime();

    if (Number.isNaN(timestamp)) {
      return date;
    }

    const seconds = Math.max(
      0,
      Math.floor((Date.now() - timestamp) / 1000)
    );

    if (seconds < 60) {
      return translate('communityJustNow');
    }

    const formatter = new Intl.RelativeTimeFormat(
      locale,
      {
        numeric: 'auto',
      }
    );

    if (seconds < 3600) {
      return formatter.format(
        -Math.floor(seconds / 60),
        'minute'
      );
    }

    if (seconds < 86400) {
      return formatter.format(
        -Math.floor(seconds / 3600),
        'hour'
      );
    }

    if (seconds < 604800) {
      return formatter.format(
        -Math.floor(seconds / 86400),
        'day'
      );
    }

    return new Date(date).toLocaleDateString(locale);
  };

  return (
    <article
      className={`relative bg-white rounded-2xl border border-n-s200 shadow-sm ${
        showMenu ? 'z-30' : ''
      }`}
    >

      {/* ── Pinned Post ── */}
      {post.isPinned && (
        <div className="flex items-center gap-2 px-5 pt-4 text-xs font-semibold text-p-s600">

          <Pin className="w-4 h-4" />

          {translate('communityPinned')}

        </div>
      )}

      {/* ── Post Header ── */}
      <div className="flex items-start gap-3 px-5 pt-4">

        {/* ── Avatar ── */}
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-p-s100 to-p-s200 flex items-center justify-center text-p-s700 font-black shrink-0">

          {post.author?.fullName
            ?.charAt(0)
            .toUpperCase() || '?'}

        </div>

        {/* ── Author Information ── */}
        <div className="flex-1 min-w-0">

          <div className="flex items-center gap-2 flex-wrap">

            <p className="font-bold text-sm text-n-s900">

              {post.author?.fullName ||
                translate('communityUnknownAuthor')}

            </p>

            {/* ── Admin Badge ── */}
            {post.author?.role === 'ADMIN' && (
              <span className="px-2 py-0.5 rounded-full bg-p-s100 text-p-s700 text-[10px] font-bold">

                Admin

              </span>
            )}

            {/* ── Employee Badge ── */}
            {post.author?.role === 'EMPLOYEE' && (
              <span className="px-2 py-0.5 rounded-full bg-sec-s100 text-sec-s700 text-[10px] font-bold">

                {translate('communityEmployee')}

              </span>
            )}

          </div>

          {/* ── Created Time ── */}
          <div className="flex items-center gap-1.5 text-xs text-n-s500 mt-1">

            <span
              title={new Date(
                post.createdAt
              ).toLocaleString(locale)}
            >

              {formatPostTime(post.createdAt)}

            </span>

            <span>·</span>

            <Globe className="w-3 h-3" />

          </div>

        </div>

        {/* ── More Actions ── */}
        {isOwner && (
          <div
            ref={menuRef}
            className="relative shrink-0"
          >

            {/* ── Three Dots Button ── */}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={handleToggleMenu}
              aria-label={translate(
                'communityPostActions'
              )}
              aria-expanded={showMenu}
              title={translate(
                'communityPostActions'
              )}
              className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                showMenu
                  ? 'bg-n-s100 text-n-s900'
                  : 'text-n-s500 hover:bg-n-s100'
              }`}
            >

              <MoreHorizontal className="w-6 h-6" />

            </button>

            {/* ── Custom Action Menu ── */}
            {showMenu && (
              <div
                className="absolute right-0 top-11 z-50 w-56 bg-white border border-n-s200 rounded-xl shadow-xl p-1.5"
                onClick={(event) =>
                  event.stopPropagation()
                }
              >

                {/* ── Edit Post Action ── */}
                <button
                  type="button"
                  disabled={!onEdit}
                  onClick={handleEditPost}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left text-sm font-semibold text-n-s900 hover:bg-n-s100 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >

                  <Pencil className="w-4 h-4 shrink-0" />

                  <span>
                    {translate('communityEditPost')}
                  </span>

                </button>

                {/* ── Menu Divider ── */}
                <div className="border-t border-n-s100 mx-2 my-1" />

                {/* ── Delete Post Action ── */}
                <button
                  type="button"
                  disabled={!onDelete}
                  onClick={handleDeletePost}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left text-sm font-semibold text-red-600 hover:bg-red-50 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >

                  <Trash2 className="w-4 h-4 shrink-0" />

                  <span>
                    {translate('communityDeletePost')}
                  </span>

                </button>

              </div>
            )}

          </div>
        )}

      </div>

      {/* ── Post Content ── */}
      <div className="px-5 py-4">

        <p className="text-sm text-n-s900 leading-relaxed whitespace-pre-wrap break-words">

          {post.content}

        </p>

      </div>

      {/* ── Linked Campaign ── */}
      {post.campaign && (
        <Link
          href={`/campaigns/${post.campaign._id}`}
          className="mx-5 mb-4 flex items-center gap-3 p-3 rounded-xl bg-p-s50 border border-p-s100 hover:bg-p-s100 hover:border-p-s300 transition-all duration-200 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-p-s600"
        >

          {/* ── Campaign Icon ── */}
          <div className="w-11 h-11 rounded-xl bg-p-s100 flex items-center justify-center shrink-0">

            <HeartHandshake className="w-6 h-6 text-p-s600" />

          </div>

          {/* ── Campaign Information ── */}
          <div className="flex-1 min-w-0">

            <p className="text-xs text-n-s500">

              {translate(
                'communityAttachedCampaign'
              )}

            </p>

            <p className="text-sm font-semibold text-p-s700 break-words">

              {post.campaign.title}

            </p>

            <p className="text-xs font-medium text-p-s600 mt-1">

              {translate(
                'communityViewCampaignDetail'
              )}

            </p>

          </div>

          {/* ── Navigate To Campaign Detail ── */}
          <ChevronRight className="w-5 h-5 text-p-s600 shrink-0" />

        </Link>
      )}

      {/* ── Post Images ── */}
      <PostImageGrid images={post.images} />

      {/* ── Interaction Statistics ── */}
      <div className="px-5 py-3 flex items-center justify-between text-sm text-n-s500">

        {/* ── Like Counter ── */}
        <div className="flex items-center gap-2">

          {post.likeCount > 0 && (
            <div className="w-5 h-5 rounded-full bg-p-s600 flex items-center justify-center">

              <ThumbsUp className="w-3 h-3 text-white fill-white" />

            </div>
          )}

          <span>{post.likeCount}</span>

        </div>

        {/* ── Comment Counter ── */}
        <button
          type="button"
          onClick={handleToggleComments}
          aria-expanded={showComments}
          className="hover:underline cursor-pointer"
        >

          {translate('communityCommentCount', {
            count: commentCount,
          })}

        </button>

      </div>

      {/* ── Interaction Actions ── */}
      <div className="mx-4 border-t border-n-s200 grid grid-cols-2 py-1">

        {/* ── Like / Unlike Button ── */}
        <button
          type="button"
          disabled={!onLike || liking}
          onClick={() => onLike?.(post)}
          aria-pressed={post.likedByMe}
          aria-busy={liking}
          className={`flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold cursor-pointer transition-all duration-200 active:scale-95 disabled:cursor-default ${
            post.likedByMe
              ? 'text-p-s600 hover:bg-p-s50'
              : 'text-n-s500 hover:bg-n-s100'
          }`}
        >

          <ThumbsUp
            className={`w-5 h-5 transition-all duration-200 ${
              post.likedByMe
                ? 'fill-current scale-110'
                : ''
            }`}
          />

          {post.likedByMe
            ? translate('communityLiked')
            : translate('communityLike')}

        </button>

        {/* ── Comment Button ── */}
        <button
          type="button"
          onClick={handleToggleComments}
          aria-expanded={showComments}
          className={`flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
            showComments
              ? 'text-p-s600 bg-p-s50'
              : 'text-n-s500 hover:bg-n-s100'
          }`}
        >

          <MessageCircle className="w-5 h-5" />

          {translate('communityComment')}

        </button>

      </div>

      {/* ── Comment Section ── */}
      {showComments && (
        <PostCommentSection
          postId={post._id}
          onCountChange={handleCommentCountChange}
        />
      )}

    </article>
  );
};
