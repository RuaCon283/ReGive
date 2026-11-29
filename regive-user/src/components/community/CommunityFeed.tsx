
'use client';

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  Alert,
  Button,
  Modal,
  Pagination,
  Skeleton,
  message,
} from 'antd';
import { RefreshCw } from 'lucide-react';
import { postService } from '@/services/postService';
import { EmptyState } from '@/components/shared/EmptyState';
import { useAuthStore } from '@/store/useAuthStore';
import { Post } from '@/types';
import { CreatePostForm } from './CreatePostForm';
import { PostCard } from './PostCard';
import { EditPostModal } from './EditPostModal';

export const CommunityFeed: React.FC = () => {
  const translate = useTranslations('ui');
  const router = useRouter();

  const { user, initialized } = useAuthStore();

  const userId = user?.id;

  const [messageApi, contextHolder] =
    message.useMessage();

  const [modalApi, modalContextHolder] =
    Modal.useModal();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] =
    useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  // ── Like States ──
  const [likingIds, setLikingIds] =
    useState<string[]>([]);

  const likingRef =
    useRef<Set<string>>(new Set());

  // ── Edit States ──
  const [editingPost, setEditingPost] =
    useState<Post | null>(null);

  const [editOpen, setEditOpen] =
    useState(false);

  // ── Delete States ──
  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const deletingRef = useRef(false);
  const confirmRef = useRef(false);

  const limit = 20;

  // ── Fetch Community Posts ──
  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await postService.list({
        page,
        limit,
      });

      setPosts(data.posts);
      setTotal(data.total);

    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : translate('communityLoadError')
      );

    } finally {
      setLoading(false);
    }
  }, [page, translate]);

  // ── Initial Load ──
  useEffect(() => {
    if (initialized) {
      void fetchPosts();
    }
  }, [fetchPosts, userId, initialized]);

  // ── Refresh After Creating Post ──
  const handlePostCreated = () => {
    if (page === 1) {
      void fetchPosts();
    } else {
      setPage(1);
    }
  };

  // ── Check Post Ownership ──
  const isPostOwner = (post: Post) => {
    return Boolean(
      user?.id &&
      post.author?._id &&
      String(user.id) === String(post.author._id)
    );
  };

  // ── Like / Unlike Post ──
  const handleLike = async (post: Post) => {
    if (!initialized) {
      return;
    }

    if (!user) {
      messageApi.warning(
        translate('communityLoginToLike')
      );

      router.push('/login');
      return;
    }

    if (user.role !== 'USER') {
      messageApi.warning(
        translate('communityLikePermission')
      );

      return;
    }

    const postId = post._id;

    if (
      likingRef.current.has(postId) ||
      deletingRef.current ||
      editOpen
    ) {
      return;
    }

    likingRef.current.add(postId);

    setLikingIds((previous) => [
      ...previous,
      postId,
    ]);

    const previousLiked = post.likedByMe;
    const previousCount = post.likeCount;
    const nextLiked = !previousLiked;

    // ── Optimistic Update ──
    setPosts((previous) =>
      previous.map((item) =>
        item._id === postId
          ? {
              ...item,
              likedByMe: nextLiked,
              likeCount: Math.max(
                0,
                item.likeCount +
                  (nextLiked ? 1 : -1)
              ),
            }
          : item
      )
    );

    try {
      const result = previousLiked
        ? await postService.unlike(postId)
        : await postService.like(postId);

      setPosts((previous) =>
        previous.map((item) =>
          item._id === postId
            ? {
                ...item,
                likedByMe: result.likedByMe,
                likeCount: result.likeCount,
              }
            : item
        )
      );

    } catch (err: unknown) {
      // ── Rollback ──
      setPosts((previous) =>
        previous.map((item) =>
          item._id === postId
            ? {
                ...item,
                likedByMe: previousLiked,
                likeCount: previousCount,
              }
            : item
        )
      );

      messageApi.error(
        err instanceof Error
          ? err.message
          : translate('communityLikeError')
      );

    } finally {
      likingRef.current.delete(postId);

      setLikingIds((previous) =>
        previous.filter(
          (id) => id !== postId
        )
      );
    }
  };

  // ── Open Edit Modal ──
  const handleEdit = (post: Post) => {
    if (
      !isPostOwner(post) ||
      deletingRef.current ||
      confirmRef.current ||
      likingRef.current.size > 0
    ) {
      return;
    }

    setEditingPost(post);
    setEditOpen(true);
  };

  // ── Close Edit Modal ──
  const handleCloseEdit = () => {
    setEditOpen(false);
    setEditingPost(null);
  };

  // ── Update Post In Feed ──
  const handlePostUpdated = (updatedPost: Post) => {
    setPosts((previous) =>
      previous.map((item) =>
        item._id === updatedPost._id
          ? {
              ...item,
              ...updatedPost,
            }
          : item
      )
    );

    messageApi.success(
      translate('communityEditPostSuccess')
    );
  };

  // ── Delete Post API ──
  const handleDeletePost = async (post: Post) => {
    if (
      !isPostOwner(post) ||
      deletingRef.current ||
      likingRef.current.size > 0
    ) {
      throw new Error(
        translate('communityPostActionError')
      );
    }

    try {
      deletingRef.current = true;
      setDeletingId(post._id);

      console.log('Deleting post:', post._id);

      // ── Call Backend API ──
      await postService.remove(post._id);

      // ── Remove Post From Feed ──
      setPosts((previous) =>
        previous.filter(
          (item) => item._id !== post._id
        )
      );

      const nextTotal = Math.max(0, total - 1);

      setTotal(nextTotal);

      messageApi.success(
        translate('communityDeletePostSuccess')
      );

      // ── Adjust Pagination ──
      const lastPage = Math.max(
        1,
        Math.ceil(nextTotal / limit)
      );

      if (page > lastPage) {
        setPage(lastPage);
      } else {
        await fetchPosts();
      }

    } catch (err: unknown) {
      console.error('Delete post error:', err);

      messageApi.error(
        err instanceof Error
          ? err.message
          : translate('communityDeletePostError')
      );

      throw err;

    } finally {
      deletingRef.current = false;
      setDeletingId(null);
    }
  };

  // ── Confirm Delete Post ──
  const handleConfirmDelete = (post: Post) => {
    if (
      !isPostOwner(post) ||
      deletingRef.current ||
      confirmRef.current ||
      editOpen ||
      likingRef.current.size > 0
    ) {
      return;
    }

    confirmRef.current = true;

    modalApi.confirm({
      title: translate(
        'communityDeletePostTitle'
      ),

      content: translate(
        'communityDeletePostDescription'
      ),

      okText: translate('delete_1426'),

      cancelText: translate('communityCancel'),

      centered: true,

      okButtonProps: {
        danger: true,
      },

      onOk: async () => {
        await handleDeletePost(post);
      },

      afterClose: () => {
        confirmRef.current = false;
      },
    });
  };

  const feedBusy =
    likingIds.length > 0 ||
    deletingId !== null ||
    editOpen;

  return (
    <div className="space-y-4">

      {contextHolder}
      {modalContextHolder}

      {/* ── Create Post ── */}
      <CreatePostForm
        onCreated={handlePostCreated}
      />

      {/* ── Edit Post Modal ── */}
      <EditPostModal
        open={editOpen}
        post={editingPost}
        onClose={handleCloseEdit}
        onUpdated={handlePostUpdated}
      />

      {/* ── Feed Header ── */}
      <div className="flex items-center justify-between gap-3 px-1">

        <div>

          <h1 className="text-xl font-black text-n-s900">
            {translate('communityFeed')}
          </h1>

          <p className="text-xs text-n-s500 mt-1">
            {translate('communityPostCount', {
              count: total,
            })}
          </p>

        </div>

        <Button
          icon={
            <RefreshCw className="w-4 h-4" />
          }
          loading={loading}
          disabled={feedBusy}
          onClick={fetchPosts}
          className="rounded-xl"
        >
          {translate('communityRefresh')}
        </Button>

      </div>

      {/* ── Error State ── */}
      {error && (
        <Alert
          type="error"
          title={error}
          showIcon
          action={
            <Button
              size="small"
              disabled={feedBusy}
              onClick={fetchPosts}
            >
              {translate('communityRetry')}
            </Button>
          }
        />
      )}

      {/* ── Loading State ── */}
      {loading ? (

        <div className="space-y-4">

          {Array.from({ length: 3 }).map(
            (_, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl border border-n-s200 p-5 shadow-sm"
              >

                <Skeleton
                  avatar
                  active
                  paragraph={{ rows: 4 }}
                />

              </div>
            )
          )}

        </div>

      ) : !error && posts.length === 0 ? (

        /* ── Empty State ── */
        <EmptyState
          title={translate('communityEmptyTitle')}
          description={translate(
            'communityEmptyDescription'
          )}
        />

      ) : !error ? (

        /* ── Community Posts ── */
        <div className="space-y-4">

          {posts.map((post) => (
            <div
              key={post._id}
              className={
                deletingId === post._id
                  ? 'opacity-50 pointer-events-none transition-opacity'
                  : ''
              }
            >

              <PostCard
                post={post}
                onLike={handleLike}
                liking={
                  likingIds.includes(post._id)
                }
                onEdit={
                  isPostOwner(post) && !feedBusy
                    ? handleEdit
                    : undefined
                }
                onDelete={
                  isPostOwner(post) && !feedBusy
                    ? handleConfirmDelete
                    : undefined
                }
              />

            </div>
          ))}

        </div>

      ) : null}

      {/* ── Pagination ── */}
      {!loading && !error && total > limit && (
        <div className="flex justify-center py-5">

          <Pagination
            current={page}
            pageSize={limit}
            total={total}
            disabled={feedBusy}
            onChange={(nextPage) =>
              setPage(nextPage)
            }
            showSizeChanger={false}
          />

        </div>
      )}

    </div>
  );
};
