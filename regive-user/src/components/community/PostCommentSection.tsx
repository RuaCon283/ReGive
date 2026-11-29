
'use client';

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import {
  Alert,
  Button,
  Input,
  Spin,
  Modal,
  message,
} from 'antd';
import {
  Send,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { commentService } from '@/services/commentService';
import { useAuthStore } from '@/store/useAuthStore';
import { useLocalizedFormat } from '@/i18n/useLocalizedFormat';
import { Comment } from '@/types';

interface PostCommentSectionProps {
  postId: string;
  onCountChange: (count: number) => void;
}

export const PostCommentSection: React.FC<
  PostCommentSectionProps
> = ({
  postId,
  onCountChange,
}) => {
  const translate = useTranslations('ui');
  const { formatDateTime } = useLocalizedFormat();
  const { user } = useAuthStore();

  const [messageApi, contextHolder] = message.useMessage();

  const [modalApi, modalContextHolder] = Modal.useModal();

  const [comments, setComments] = useState<Comment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const submittingRef = useRef(false);
  const busyRef = useRef(false);
  const confirmRef = useRef(false);

  const limit = 20;

  // ── Load Comments ──
  const loadComments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await commentService.list(
        'post',
        postId,
        { page: 1, limit }
      );

      setComments(data.comments);
      setTotal(data.total);
      setPage(1);

      onCountChange(data.total);

    } catch {
      setError(
        translate('communityCommentLoadError')
      );
    } finally {
      setLoading(false);
    }
  }, [postId, translate, onCountChange]);

  // ── Initial Load ──
  useEffect(() => {
    void loadComments();
  }, [loadComments, user?.id]);

  // ── Load More Comments ──
  const handleLoadMore = async () => {
    if (
      loadingMore ||
      submittingRef.current ||
      busyRef.current
    ) {
      return;
    }

    try {
      setLoadingMore(true);

      const nextPage = page + 1;

      const data = await commentService.list(
        'post',
        postId,
        {
          page: nextPage,
          limit,
        }
      );

      setComments((previous) => {
        const existingIds = new Set(
          previous.map((item) => item._id)
        );

        return [
          ...previous,
          ...data.comments.filter(
            (item) => !existingIds.has(item._id)
          ),
        ];
      });

      setTotal(data.total);
      setPage(nextPage);

      onCountChange(data.total);

    } catch {
      messageApi.error(
        translate('communityCommentLoadError')
      );
    } finally {
      setLoadingMore(false);
    }
  };

  // ── Create Comment ──
  const handleSubmit = async () => {
    const trimmedContent = content.trim();

    if (
      !user ||
      !trimmedContent ||
      trimmedContent.length > 2000 ||
      submittingRef.current ||
      loading ||
      loadingMore ||
      busyRef.current
    ) {
      return;
    }

    try {
      submittingRef.current = true;
      setSubmitting(true);

      await commentService.create(
        'post',
        postId,
        trimmedContent
      );

      setContent('');

      await loadComments();

      messageApi.success(
        translate('commentPosted_1415')
      );

    } catch (err: unknown) {
      console.error('Create comment error:', err);

      messageApi.error(
        err instanceof Error
          ? err.message
          : translate('unableToPostTheComment_1416')
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  // ── Like / Unlike Comment ──
  const handleToggleLike = async (comment: Comment) => {
    if (
      !user ||
      busyRef.current ||
      submittingRef.current ||
      loadingMore
    ) {
      return;
    }

    try {
      busyRef.current = true;
      setBusyId(comment._id);

      const updated = await commentService.toggleLike(
        comment._id
      );

      setComments((previous) =>
        previous.map((item) =>
          item._id === comment._id
            ? {
                ...item,
                likeCount: updated.likeCount,
                likedByMe: updated.likedByMe,
              }
            : item
        )
      );

    } catch (err: unknown) {
      console.error('Like comment error:', err);

      messageApi.error(
        err instanceof Error
          ? err.message
          : translate('unableToLike_1417')
      );
    } finally {
      busyRef.current = false;
      setBusyId(null);
    }
  };

  // ── Author Information ──
  const authorName = (author: Comment['author']) => {
    if (typeof author === 'string') {
      return translate('user_1420');
    }

    return author?.fullName || translate('user_1420');
  };

  // ── Check Comment Ownership ──
  const canDelete = (comment: Comment) => {
    if (!user) {
      return false;
    }

    const authorId =
      typeof comment.author === 'string'
        ? comment.author
        : comment.author?._id || comment.author?.id;

    if (!authorId || !user.id) {
      return false;
    }

    return String(authorId) === String(user.id);
  };

  // ── Delete Comment ──
  const handleDelete = async (comment: Comment) => {
    if (
      !canDelete(comment) ||
      busyRef.current ||
      submittingRef.current ||
      loadingMore
    ) {
      return;
    }

    try {
      busyRef.current = true;
      setBusyId(comment._id);

      console.log(
        'Deleting comment:',
        comment._id
      );

      // Call DELETE API
      await commentService.remove(comment._id);

      // Remove comment from the current UI
      setComments((previous) =>
        previous.filter(
          (item) => item._id !== comment._id
        )
      );

      // Update comment count immediately
      const nextTotal = Math.max(0, total - 1);

      setTotal(nextTotal);
      onCountChange(nextTotal);

      messageApi.success(
        translate('commentDeleted_1418')
      );

      // Synchronize with backend
      await loadComments();

    } catch (err: unknown) {
      console.error('Delete comment error:', err);

      messageApi.error(
        err instanceof Error
          ? err.message
          : translate('unableToDeleteTheComment_1419')
      );

      // Keep confirmation dialog open on failure
      throw err;

    } finally {
      busyRef.current = false;
      setBusyId(null);
    }
  };

  // ── Delete Confirmation Modal ──
  const handleConfirmDelete = (comment: Comment) => {
    if (
      !canDelete(comment) ||
      busyRef.current ||
      submittingRef.current ||
      loadingMore ||
      confirmRef.current
    ) {
      return;
    }

    confirmRef.current = true;

    modalApi.confirm({
      title: translate(
        'communityDeleteCommentTitle'
      ),

      content: translate(
        'communityDeleteCommentDescription'
      ),

      okText: translate('delete_1426'),

      cancelText: translate('communityCancel'),

      centered: true,

      okButtonProps: {
        danger: true,
      },

      onOk: async () => {
        await handleDelete(comment);
      },

      afterClose: () => {
        confirmRef.current = false;
      },
    });
  };

  return (
    <section className="border-t border-n-s200 px-4 sm:px-5 py-4 space-y-4">

      {contextHolder}
      {modalContextHolder}

      {/* ── Error State ── */}
      {error && (
        <Alert
          type="error"
          title={error}
          showIcon
          action={
            <Button
              size="small"
              onClick={loadComments}
            >
              {translate('communityRetry')}
            </Button>
          }
        />
      )}

      {/* ── Comment List ── */}
      {loading ? (

        <div className="flex justify-center py-6">
          <Spin />
        </div>

      ) : !error && comments.length === 0 ? (

        <p className="text-center text-sm text-n-s500 py-3">
          {translate('communityNoComments')}
        </p>

      ) : !error ? (

        <div className="space-y-4">

          {comments.map((comment) => (
            <div
              key={comment._id}
              className="flex items-start gap-2.5"
            >

              {/* ── Comment Avatar ── */}
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-p-s100 to-p-s200 text-p-s700 font-bold flex items-center justify-center shrink-0">

                {authorName(comment.author)
                  .charAt(0)
                  .toUpperCase()}

              </div>

              <div className="flex-1 min-w-0">

                <div className="flex items-center gap-2">

                  {/* ── Comment Bubble ── */}
                  <div className="relative min-w-0 bg-n-s100 rounded-2xl px-4 py-2.5">

                    <p className="text-xs font-bold text-n-s900">
                      {authorName(comment.author)}
                    </p>

                    <p className="text-sm text-n-s800 leading-relaxed whitespace-pre-wrap break-words mt-1">
                      {comment.content}
                    </p>

                    {/* ── Like Counter ── */}
                    {comment.likeCount > 0 && (
                      <div className="absolute -bottom-2 -right-2 flex items-center gap-1 bg-white border border-n-s100 rounded-full px-1.5 py-0.5 shadow-sm">

                        <div className="w-4 h-4 rounded-full bg-p-s600 flex items-center justify-center">

                          <ThumbsUp className="w-2.5 h-2.5 text-white fill-white" />

                        </div>

                        <span className="text-[10px] text-n-s600">
                          {comment.likeCount}
                        </span>

                      </div>
                    )}

                  </div>

                  {/* ── Delete Comment Button ── */}
                  {canDelete(comment) && (
                    <button
                      type="button"
                      disabled={
                        busyId !== null ||
                        submitting ||
                        loadingMore
                      }
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();

                        handleConfirmDelete(comment);
                      }}
                      title={translate('delete_1426')}
                      aria-label={translate('delete_1426')}
                      className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-n-s400 hover:bg-red-50 hover:text-red-500 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >

                      {busyId === comment._id ? (

                        <Spin size="small" />

                      ) : (

                        <Trash2 className="w-4 h-4" />

                      )}

                    </button>
                  )}

                </div>

                {/* ── Comment Actions ── */}
                <div className="flex items-center gap-3 px-2 mt-2 text-[11px] text-n-s500">

                  {/* ── Created Time ── */}
                  <span>
                    {formatDateTime(comment.createdAt)}
                  </span>

                  {/* ── Like / Unlike Button ── */}
                  {user && (
                    <button
                      type="button"
                      disabled={
                        busyId !== null ||
                        submitting ||
                        loadingMore
                      }
                      onClick={() =>
                        handleToggleLike(comment)
                      }
                      aria-pressed={comment.likedByMe}
                      className={`font-bold hover:underline cursor-pointer disabled:opacity-50 ${
                        comment.likedByMe
                          ? 'text-p-s600'
                          : 'text-n-s500'
                      }`}
                    >

                      {comment.likedByMe
                        ? translate('communityLiked')
                        : translate('communityLike')}

                    </button>
                  )}

                </div>

              </div>

            </div>
          ))}

        </div>

      ) : null}

      {/* ── Load More Comments ── */}
      {!loading &&
        !error &&
        comments.length < total && (
          <Button
            type="link"
            loading={loadingMore}
            disabled={
              submitting ||
              busyId !== null
            }
            onClick={handleLoadMore}
            className="!px-0 font-semibold"
          >

            {translate('communityLoadMoreComments')}

          </Button>
        )}

      {/* ── Write Comment ── */}
      {user ? (

        <div className="flex items-start gap-2.5 pt-2">

          {/* ── Current User Avatar ── */}
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-p-s100 to-p-s200 text-p-s700 font-bold flex items-center justify-center shrink-0">

            {user.fullName
              ?.charAt(0)
              .toUpperCase() || '?'}

          </div>

          {/* ── Comment Input ── */}
          <div className="flex-1 min-w-0 bg-n-s100 rounded-2xl px-3 py-2">

            <Input.TextArea
              value={content}
              onChange={(event) =>
                setContent(event.target.value)
              }
              placeholder={translate(
                'communityWriteComment'
              )}
              autoSize={{
                minRows: 1,
                maxRows: 5,
              }}
              maxLength={2000}
              disabled={submitting}
              variant="borderless"
              className="!px-1 text-sm"
              onPressEnter={(event) => {
                if (
                  event.nativeEvent.isComposing ||
                  event.shiftKey
                ) {
                  return;
                }

                event.preventDefault();

                void handleSubmit();
              }}
            />

            {/* ── Send Button ── */}
            <div className="flex items-center justify-end">

              <Button
                type="text"
                loading={submitting}
                disabled={
                  !content.trim() ||
                  loading ||
                  loadingMore ||
                  busyId !== null
                }
                onClick={handleSubmit}
                aria-label={translate('postComment_1423')}
                icon={
                  <Send className="w-4 h-4 text-p-s600" />
                }
              />

            </div>

          </div>

        </div>

      ) : (

        /* ── Guest Login Message ── */
        <div className="bg-n-s100 rounded-xl p-3 text-center text-sm text-n-s600">

          <Link
            href="/login"
            className="font-bold text-p-s600 hover:underline"
          >

            {translate('signIn_293')}

          </Link>

          {' '}

          {translate('toCommentAndLike_1424')}

        </div>

      )}

    </section>
  );
};
