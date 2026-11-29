import { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  Pin,
  PinOff,
  ThumbsUp,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  X,
} from 'lucide-react';

import {
  postApi,
  campaignApi,
  uploadApi,
} from '../api/client';

import {
  Button,
  Card,
  PageHeader,
  StatCard,
  Input,
  Select,
  Textarea,
  Field,
  FilterSelect,
  Table,
  TableSkeleton,
  DataState,
  Modal,
  ConfirmDialog,
  ErrorBox,
  Spinner,
} from '../components/ui';

import { useToast } from '../context/ToastContext';
import { formatDate } from '../lib/format';

// ========================================
// CONSTANTS
// ========================================

const PAGE_SIZE = 10;
const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];

const POST_TYPES = {
  general: 'Bài viết thông thường',
  campaign_update: 'Cập nhật chiến dịch',
  volunteer_story: 'Câu chuyện tình nguyện',
  announcement: 'Thông báo',
};

const POST_STATUSES = {
  published: 'Đang hiển thị',
  hidden: 'Đã ẩn',
};

const ROLE_LABELS = {
  ADMIN: 'Quản trị viên',
  EMPLOYEE: 'Nhân viên',
  USER: 'Người dùng',
  BENEFICIARY: 'Người thụ hưởng',
};

const TYPE_OPTIONS = Object.entries(POST_TYPES).map(
  ([value, label]) => ({ value, label })
);

const STATUS_OPTIONS = Object.entries(POST_STATUSES).map(
  ([value, label]) => ({ value, label })
);

const PIN_OPTIONS = [
  { value: 'true', label: 'Đã ghim' },
  { value: 'false', label: 'Chưa ghim' },
];

const EMPTY_FORM = {
  content: '',
  type: 'general',
  campaign: '',
  images: [],
  files: [],
};

// ========================================
// HELPER FUNCTIONS
// ========================================

function getId(value) {
  if (!value) return '';

  if (typeof value === 'string') {
    return value;
  }

  return String(value._id || value.id || '');
}

function getAuthorName(post) {
  return post?.author?.fullName || 'Người dùng không xác định';
}

function getImageUrl(image) {
  if (typeof image === 'string') {
    return image;
  }

  return (
    image?.url ||
    image?.secure_url ||
    image?.imageUrl ||
    image?.path ||
    ''
  );
}

function extractUploadedImages(response) {
  const data = response?.data || response;

  const images = Array.isArray(data)
    ? data
    : data?.images ||
      data?.urls ||
      data?.files ||
      data?.uploads ||
      [];

  if (!Array.isArray(images)) {
    return [];
  }

  return images.map(getImageUrl).filter(Boolean);
}

// ========================================
// STATUS BADGE
// ========================================

function PostStatusBadge({ status }) {
  const published = status === 'published';

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
        published
          ? 'bg-moss/12 text-moss'
          : 'bg-rose/10 text-rose'
      }`}
    >
      {published ? <Eye size={13} /> : <EyeOff size={13} />}

      {POST_STATUSES[status] || status}
    </span>
  );
}

// ========================================
// POST TYPE BADGE
// ========================================

function PostTypeBadge({ type }) {
  const styles = {
    general: 'bg-ink/8 text-ink/70',
    campaign_update: 'bg-moss/12 text-moss',
    volunteer_story: 'bg-clay/12 text-clay',
    announcement: 'bg-leaf/12 text-leaf',
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[type] || styles.general
      }`}
    >
      {POST_TYPES[type] || type}
    </span>
  );
}

// ========================================
// ACTION BUTTON
// ========================================

function ActionButton({
  icon: Icon,
  label,
  onClick,
  danger = false,
  disabled = false,
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss ${
        danger
          ? 'text-rose hover:bg-rose/10'
          : 'text-forest hover:bg-moss/10'
      }`}
    >
      <Icon size={17} />
    </button>
  );
}

// ========================================
// IMAGE PREVIEW
// ========================================

function LocalImagePreview({ file, onRemove, disabled }) {
  const [url, setUrl] = useState('');

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);

    setUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-forest/10">
      {url && (
        <img
          src={url}
          alt={file.name}
          className="h-28 w-full object-cover"
        />
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={onRemove}
        aria-label="Xóa ảnh"
        className="absolute right-2 top-2 rounded-full bg-rose p-1.5 text-white cursor-pointer disabled:opacity-50"
      >
        <X size={14} />
      </button>
    </div>
  );
}

// ========================================
// MULTIPLE IMAGE UPLOAD
// ========================================

function PostImageUpload({
  images,
  files,
  onChange,
  disabled,
}) {
  const inputRef = useRef(null);
  const toast = useToast();

  const totalImages = images.length + files.length;

  function handleFiles(event) {
    const selectedFiles = Array.from(
      event.target.files || []
    );

    event.target.value = '';

    if (!selectedFiles.length) return;

    const validFiles = [];

    for (const file of selectedFiles) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error(
          `Ảnh ${file.name} không đúng định dạng`
        );
        continue;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        toast.error(
          `Ảnh ${file.name} vượt quá 5MB`
        );
        continue;
      }

      validFiles.push(file);
    }

    const remaining = MAX_IMAGES - totalImages;

    if (validFiles.length > remaining) {
      toast.info('Mỗi bài viết chỉ được tối đa 5 ảnh');
    }

    onChange({
      images,
      files: [
        ...files,
        ...validFiles.slice(0, remaining),
      ],
    });
  }

  function removeExistingImage(index) {
    onChange({
      images: images.filter((_, i) => i !== index),
      files,
    });
  }

  function removeNewImage(index) {
    onChange({
      images,
      files: files.filter((_, i) => i !== index),
    });
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/gif,image/webp"
        className="hidden"
        disabled={disabled}
        onChange={handleFiles}
      />

      {totalImages > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image, index) => (
            <div
              key={`${image}-${index}`}
              className="relative overflow-hidden rounded-2xl border border-forest/10"
            >
              <img
                src={image}
                alt={`Ảnh bài viết ${index + 1}`}
                className="h-28 w-full object-cover"
              />

              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  removeExistingImage(index)
                }
                aria-label="Xóa ảnh"
                className="absolute right-2 top-2 rounded-full bg-rose p-1.5 text-white cursor-pointer disabled:opacity-50"
              >
                <X size={14} />
              </button>
            </div>
          ))}

          {files.map((file, index) => (
            <LocalImagePreview
              key={`${file.name}-${file.lastModified}-${index}`}
              file={file}
              disabled={disabled}
              onRemove={() => removeNewImage(index)}
            />
          ))}
        </div>
      )}

      {totalImages < MAX_IMAGES && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-forest/20 bg-forest/5 px-4 py-6 text-forest transition hover:bg-forest/10 cursor-pointer disabled:opacity-50"
        >
          <ImagePlus size={26} />

          <span className="text-sm font-medium">
            Thêm hình ảnh
          </span>

          <span className="text-xs text-ink/50">
            JPG, PNG, GIF, WEBP — tối đa 5MB/ảnh
          </span>
        </button>
      )}

      <p className="text-xs text-ink/50">
        {totalImages}/{MAX_IMAGES} hình ảnh
      </p>
    </div>
  );
}

// ========================================
// PAGINATION
// ========================================

function Pagination({
  page,
  total,
  pageSize,
  onChange,
  loading,
}) {
  const totalPages = Math.max(
    1,
    Math.ceil(total / pageSize)
  );

  const start =
    total === 0 ? 0 : (page - 1) * pageSize + 1;

  const end = Math.min(page * pageSize, total);

  const firstPage = Math.max(
    1,
    Math.min(page - 2, totalPages - 4)
  );

  const lastPage = Math.min(
    totalPages,
    firstPage + 4
  );

  const pages = Array.from(
    { length: lastPage - firstPage + 1 },
    (_, index) => firstPage + index
  );

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-forest/10 pt-4">
      <p className="text-sm text-ink/60">
        Hiển thị {start}–{end} trên {total} bài viết
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1 || loading}
          onClick={() => onChange(page - 1)}
          aria-label="Trang trước"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-forest/10 text-forest hover:bg-mist cursor-pointer disabled:opacity-40"
        >
          <ChevronLeft size={18} />
        </button>

        {pages.map((number) => (
          <button
            key={number}
            type="button"
            disabled={loading}
            aria-current={
              page === number ? 'page' : undefined
            }
            onClick={() => onChange(number)}
            className={`h-9 min-w-9 rounded-xl px-2 text-sm font-medium cursor-pointer ${
              page === number
                ? 'bg-forest text-lime'
                : 'text-forest hover:bg-mist'
            }`}
          >
            {number}
          </button>
        ))}

        <button
          type="button"
          disabled={page >= totalPages || loading}
          onClick={() => onChange(page + 1)}
          aria-label="Trang tiếp theo"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-forest/10 text-forest hover:bg-mist cursor-pointer disabled:opacity-40"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

// ========================================
// COMMUNITY PAGE
// ========================================

export default function CommunityPage() {
  const toast = useToast();

  // List state
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter state
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [isPinned, setIsPinned] = useState('');

  // Refresh state
  const [refreshKey, setRefreshKey] = useState(0);

  // Statistics
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);

  // Campaigns
  const [campaigns, setCampaigns] = useState([]);
  const [campaignLoading, setCampaignLoading] =
    useState(false);
  const [campaignError, setCampaignError] =
    useState(null);
  const [campaignRefreshKey, setCampaignRefreshKey] =
    useState(0);

  // Detail modal
  const [detailId, setDetailId] = useState('');
  const [detailPost, setDetailPost] = useState(null);
  const [detailLoading, setDetailLoading] =
    useState(false);
  const [detailError, setDetailError] = useState(null);
  const [detailRefreshKey, setDetailRefreshKey] =
    useState(0);

  // Create / Edit modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [form, setForm] = useState({
    ...EMPTY_FORM,
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  // Confirmation
  const [confirmAction, setConfirmAction] =
    useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  // Prevent duplicate mutation requests
  const mutationRef = useRef(false);

  // ======================================
  // DEBOUNCE SEARCH
  // ======================================

  useEffect(() => {
    const timer = setTimeout(() => {
      const keyword = searchInput.trim();

      if (keyword !== search) {
        setSearch(keyword);
        setPage(1);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, search]);

  // ======================================
  // LOAD POSTS
  // ======================================

  useEffect(() => {
    let active = true;

    async function loadPosts() {
      setLoading(true);
      setError(null);

      try {
        const response = await postApi.listAll({
          page,
          limit: PAGE_SIZE,
          search,
          type,
          status,
          isPinned,
        });

        if (!active) return;

        const data = response?.data || {};

        const nextTotal = Number(data.total || 0);

        const lastPage = Math.max(
          1,
          Math.ceil(nextTotal / PAGE_SIZE)
        );

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setPosts(
          Array.isArray(data.posts) ? data.posts : []
        );

        setTotal(nextTotal);
      } catch (err) {
        if (active) {
          setError(err);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadPosts();

    return () => {
      active = false;
    };
  }, [
    page,
    search,
    type,
    status,
    isPinned,
    refreshKey,
  ]);

  // ======================================
  // LOAD STATISTICS
  // ======================================

  useEffect(() => {
    let active = true;

    async function loadStats() {
      setStatsLoading(true);
      setStatsError(null);

      try {
        const response = await postApi.stats();

        if (active) {
          setStats(response?.data || {});
        }
      } catch (err) {
        if (active) {
          setStatsError(err);
        }
      } finally {
        if (active) {
          setStatsLoading(false);
        }
      }
    }

    loadStats();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  // ======================================
  // LOAD CAMPAIGNS
  // ======================================

  useEffect(() => {
    if (!formOpen) return undefined;

    let active = true;

    async function loadCampaigns() {
      setCampaignLoading(true);
      setCampaignError(null);

      try {
        const response = await campaignApi.listAll({
          page: 1,
          limit: 50,
        });

        const data = response?.data;

        const items = Array.isArray(data)
          ? data
          : data?.campaigns || data?.items || [];

        if (active) {
          setCampaigns(
            Array.isArray(items) ? items : []
          );
        }
      } catch (err) {
        if (active) {
          setCampaignError(err);
        }
      } finally {
        if (active) {
          setCampaignLoading(false);
        }
      }
    }

    loadCampaigns();

    return () => {
      active = false;
    };
  }, [formOpen, campaignRefreshKey]);

  // ======================================
  // LOAD POST DETAIL
  // ======================================

  useEffect(() => {
    if (!detailId) return undefined;

    let active = true;

    async function loadDetail() {
      setDetailLoading(true);
      setDetailError(null);
      setDetailPost(null);

      try {
        const response =
          await postApi.getAdmin(detailId);

        if (active) {
          setDetailPost(response?.data?.post || null);
        }
      } catch (err) {
        if (active) {
          setDetailError(err);
        }
      } finally {
        if (active) {
          setDetailLoading(false);
        }
      }
    }

    loadDetail();

    return () => {
      active = false;
    };
  }, [detailId, detailRefreshKey]);

  // ======================================
  // COMMON HANDLERS
  // ======================================

  function refreshData() {
    setRefreshKey((previous) => previous + 1);
  }

  function changeFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  function resetFilters() {
    setSearchInput('');
    setSearch('');
    setType('');
    setStatus('');
    setIsPinned('');
    setPage(1);
  }

  function openDetail(post) {
    setDetailPost(null);
    setDetailError(null);
    setDetailLoading(true);
    setDetailId(getId(post));
  }

  function closeDetail() {
    setDetailId('');
    setDetailPost(null);
    setDetailError(null);
  }

  // ======================================
  // CREATE POST
  // ======================================

  function openCreate() {
    setEditingPost(null);

    setForm({
      ...EMPTY_FORM,
      images: [],
      files: [],
    });

    setFormError(null);
    setFormOpen(true);
  }

  // ======================================
  // EDIT POST
  // ======================================

  function openEdit(post) {
    closeDetail();

    setEditingPost(post);

    setForm({
      content: post.content || '',
      type: post.type || 'general',
      campaign: getId(post.campaign),
      images: Array.isArray(post.images)
        ? [...post.images]
        : [],
      files: [],
    });

    setFormError(null);
    setFormOpen(true);
  }

  function closeForm() {
    if (mutationRef.current) return;

    setFormOpen(false);
    setEditingPost(null);
    setFormError(null);

    setForm({
      ...EMPTY_FORM,
      images: [],
      files: [],
    });
  }

  function updateForm(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setFormError(null);
  }

  // ======================================
  // SAVE POST
  // ======================================

  async function handleSave(event) {
    event.preventDefault();

    if (mutationRef.current) return;

    const content = form.content.trim();

    if (!content) {
      setFormError(
        new Error('Vui lòng nhập nội dung bài viết')
      );
      return;
    }

    if (content.length > 5000) {
      setFormError(
        new Error(
          'Nội dung không được vượt quá 5000 ký tự'
        )
      );
      return;
    }

    if (!POST_TYPES[form.type]) {
      setFormError(
        new Error('Loại bài viết không hợp lệ')
      );
      return;
    }

    if (
      form.images.length + form.files.length >
      MAX_IMAGES
    ) {
      setFormError(
        new Error('Chỉ được đính kèm tối đa 5 ảnh')
      );
      return;
    }

    mutationRef.current = true;
    setSaving(true);
    setFormError(null);

    try {
      let uploadedImages = [];

      if (form.files.length > 0) {
        const response = await uploadApi.multiple(
          form.files
        );

        uploadedImages =
          extractUploadedImages(response);

        if (
          uploadedImages.length !== form.files.length
        ) {
          throw new Error(
            'Không nhận được đầy đủ đường dẫn ảnh từ hệ thống'
          );
        }

        // Keep uploaded URLs if saving the post fails.
        setForm((previous) => ({
          ...previous,
          images: [
            ...previous.images,
            ...uploadedImages,
          ],
          files: [],
        }));
      }

      const payload = {
        content,
        type: form.type,
        campaign: form.campaign || null,
        images: [
          ...form.images,
          ...uploadedImages,
        ],
      };

      if (editingPost) {
        await postApi.update(
          getId(editingPost),
          payload
        );

        toast.success(
          'Đã cập nhật bài viết thành công'
        );
      } else {
        await postApi.create(payload);

        toast.success(
          'Đã đăng bài viết thành công'
        );

        setPage(1);
      }

      setFormOpen(false);
      setEditingPost(null);

      setForm({
        ...EMPTY_FORM,
        images: [],
        files: [],
      });

      refreshData();
    } catch (err) {
      setFormError(err);
      toast.error(err.message);
    } finally {
      mutationRef.current = false;
      setSaving(false);
    }
  }

  // ======================================
  // MODERATION ACTIONS
  // ======================================

  function requestAction(action, post) {
    if (mutationRef.current) return;

    setConfirmAction({
      action,
      post,
    });
  }

  function closeConfirmation() {
    if (mutationRef.current) return;

    setConfirmAction(null);
  }

  async function handleConfirmAction() {
    if (
      !confirmAction ||
      mutationRef.current
    ) {
      return;
    }

    const { action, post } = confirmAction;
    const id = getId(post);

    mutationRef.current = true;
    setActionBusy(true);

    try {
      switch (action) {
        case 'hide':
          await postApi.hide(id);
          toast.success('Đã ẩn bài viết');
          break;

        case 'publish':
          await postApi.publish(id);
          toast.success('Đã hiện lại bài viết');
          break;

        case 'pin':
          await postApi.pin(id);
          toast.success('Đã ghim bài viết');
          break;

        case 'unpin':
          await postApi.unpin(id);
          toast.success('Đã bỏ ghim bài viết');
          break;

        case 'delete':
          await postApi.remove(id);
          toast.success('Đã xóa bài viết');
          break;

        default:
          throw new Error(
            'Thao tác không hợp lệ'
          );
      }

      setConfirmAction(null);

      if (detailId === id) {
        if (action === 'delete') {
          closeDetail();
        } else {
          setDetailRefreshKey(
            (previous) => previous + 1
          );
        }
      }

      refreshData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      mutationRef.current = false;
      setActionBusy(false);
    }
  }

  // ======================================
  // CONFIRMATION CONTENT
  // ======================================

  const actionMeta = {
    hide: {
      title: 'Ẩn bài viết',
      description:
        'Bài viết sẽ không còn xuất hiện trên cộng đồng. Nếu bài viết đang được ghim, hệ thống sẽ tự động bỏ ghim.',
      confirmLabel: 'Ẩn bài viết',
      tone: 'danger',
    },

    publish: {
      title: 'Hiện lại bài viết',
      description:
        'Bài viết sẽ xuất hiện trở lại trên cộng đồng.',
      confirmLabel: 'Hiện bài viết',
      tone: 'primary',
    },

    pin: {
      title: 'Ghim bài viết',
      description:
        'Bài viết sẽ được ưu tiên hiển thị ở đầu bảng tin cộng đồng.',
      confirmLabel: 'Ghim bài viết',
      tone: 'primary',
    },

    unpin: {
      title: 'Bỏ ghim bài viết',
      description:
        'Bài viết sẽ không còn được ưu tiên hiển thị ở đầu bảng tin.',
      confirmLabel: 'Bỏ ghim',
      tone: 'primary',
    },

    delete: {
      title: 'Xóa bài viết',
      description:
        'Bài viết sẽ bị xóa khỏi cộng đồng. Thao tác này không thể hoàn tác từ giao diện hiện tại.',
      confirmLabel: 'Xóa bài viết',
      tone: 'danger',
    },
  };

  const currentAction = confirmAction
    ? actionMeta[confirmAction.action]
    : null;

  // ======================================
  // STATISTICS CONFIGURATION
  // ======================================

  const statItems = [
    {
      label: 'Tổng bài viết',
      value: stats?.totalPosts,
      hint: 'Tất cả bài viết chưa bị xóa',
    },
    {
      label: 'Đang hiển thị',
      value: stats?.publishedPosts,
      hint: 'Bài viết công khai',
    },
    {
      label: 'Đã ẩn',
      value: stats?.hiddenPosts,
      hint: 'Bài viết đã bị ẩn',
    },
    {
      label: 'Đã ghim',
      value: stats?.pinnedPosts,
      hint: 'Bài viết được ưu tiên',
    },
    {
      label: 'Lượt thích',
      value: stats?.totalLikes,
      hint: 'Tổng tương tác thích',
    },
    {
      label: 'Bình luận',
      value: stats?.totalComments,
      hint: 'Tổng bình luận chưa bị xóa',
    },
  ];

  // ======================================
  // TABLE COLUMNS
  // ======================================

  const columns = [
    {
      key: 'content',
      header: 'Bài viết',

      render: (row) => (
        <div className="min-w-48 max-w-72 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-ink">
              {getAuthorName(row)}
            </p>

            {row.isPinned && (
              <span className="inline-flex items-center gap-1 rounded-full bg-clay/12 px-2 py-0.5 text-xs text-clay">
                <Pin size={12} />
                Đã ghim
              </span>
            )}
          </div>

          <p className="text-xs text-ink/50">
            {ROLE_LABELS[row.author?.role] ||
              row.author?.role ||
              '—'}
          </p>

          <p className="line-clamp-2 whitespace-pre-wrap break-words text-sm text-ink/70">
            {row.content}
          </p>

          {row.images?.length > 0 && (
            <div className="flex items-center gap-1.5">
              {row.images
                .slice(0, 3)
                .map((image, index) => (
                  <img
                    key={`${image}-${index}`}
                    src={image}
                    alt={`Ảnh ${index + 1}`}
                    loading="lazy"
                    className="h-10 w-10 rounded-lg border border-forest/10 object-cover"
                  />
                ))}

              {row.images.length > 3 && (
                <span className="text-xs text-ink/50">
                  +{row.images.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      ),
    },

    {
      key: 'type',
      header: 'Loại bài viết',
      render: (row) => (
        <PostTypeBadge type={row.type} />
      ),
    },

    {
      key: 'campaign',
      header: 'Chiến dịch',

      render: (row) => (
        <p className="max-w-40 text-sm text-ink/70">
          {row.campaign?.title || '—'}
        </p>
      ),
    },

    {
      key: 'status',
      header: 'Trạng thái',

      render: (row) => (
        <PostStatusBadge status={row.status} />
      ),
    },

    {
      key: 'interactions',
      header: 'Tương tác',

      render: (row) => (
        <div className="space-y-2 text-xs text-ink/65">
          <div className="flex items-center gap-1.5">
            <ThumbsUp size={14} />
            {row.likeCount || 0}
          </div>

          <div className="flex items-center gap-1.5">
            <MessageCircle size={14} />
            {row.commentCount || 0}
          </div>
        </div>
      ),
    },

    {
      key: 'createdAt',
      header: 'Ngày đăng',

      render: (row) => (
        <span className="whitespace-nowrap text-xs text-ink/60">
          {formatDate(row.createdAt)}
        </span>
      ),
    },

    {
      key: 'actions',
      header: 'Thao tác',
      className: 'text-right',

      render: (row) => (
        <div className="flex min-w-28 flex-wrap justify-end gap-1">
          <ActionButton
            icon={Eye}
            label="Xem chi tiết"
            onClick={() => openDetail(row)}
          />

          <ActionButton
            icon={Pencil}
            label="Chỉnh sửa bài viết"
            onClick={() => openEdit(row)}
            disabled={actionBusy}
          />

          {row.status === 'published' && (
            <ActionButton
              icon={row.isPinned ? PinOff : Pin}
              label={
                row.isPinned
                  ? 'Bỏ ghim bài viết'
                  : 'Ghim bài viết'
              }
              disabled={actionBusy}
              onClick={() =>
                requestAction(
                  row.isPinned ? 'unpin' : 'pin',
                  row
                )
              }
            />
          )}

          <ActionButton
            icon={
              row.status === 'published'
                ? EyeOff
                : Eye
            }
            label={
              row.status === 'published'
                ? 'Ẩn bài viết'
                : 'Hiện lại bài viết'
            }
            disabled={actionBusy}
            onClick={() =>
              requestAction(
                row.status === 'published'
                  ? 'hide'
                  : 'publish',
                row
              )
            }
          />

          <ActionButton
            icon={Trash2}
            label="Xóa bài viết"
            danger
            disabled={actionBusy}
            onClick={() =>
              requestAction('delete', row)
            }
          />
        </div>
      ),
    },
  ];

  // ======================================
  // MAIN INTERFACE
  // ======================================

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Quản lý cộng đồng"
        description="Quản lý bài viết, nội dung, thông báo và hoạt động tương tác trong cộng đồng ReGive."
        actions={
          <>
            <Button
              variant="outline"
              onClick={refreshData}
              disabled={loading || statsLoading}
            >
              <RefreshCw
                size={17}
                className={
                  loading || statsLoading
                    ? 'animate-spin'
                    : ''
                }
              />
              Làm mới
            </Button>

            <Button onClick={openCreate}>
              <Plus size={18} />
              Tạo bài viết
            </Button>
          </>
        }
      />

      {/* ================================ */}
      {/* STATISTICS */}
      {/* ================================ */}

      {statsError && (
        <ErrorBox
          error={statsError}
          onRetry={refreshData}
          className="mb-4"
        />
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
        {statItems.map((item) => (
          <StatCard
            key={item.label}
            label={item.label}
            value={
              statsLoading && !stats
                ? '…'
                : item.value ?? '—'
            }
            hint={item.hint}
          />
        ))}
      </div>

      {/* ================================ */}
      {/* POST TYPE OVERVIEW */}
      {/* ================================ */}

      {stats?.byType && (
        <Card className="mb-6">
          <h2 className="mb-4 font-display text-xl text-ink">
            Phân loại bài viết
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Object.entries(POST_TYPES).map(
              ([key, label]) => {
                const count =
                  stats.byType[key] || 0;

                const percentage =
                  stats.totalPosts > 0
                    ? Math.min(
                        100,
                        (count /
                          stats.totalPosts) *
                          100
                      )
                    : 0;

                return (
                  <div
                    key={key}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-ink/65">
                        {label}
                      </span>

                      <span className="text-sm font-semibold text-forest">
                        {count}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-forest/8">
                      <div
                        className="h-full rounded-full bg-moss transition-all"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </Card>
      )}

      {/* ================================ */}
      {/* SEARCH AND FILTERS */}
      {/* ================================ */}

      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <div className="relative sm:col-span-2">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40"
            />

            <Input
              value={searchInput}
              maxLength={200}
              aria-label="Tìm kiếm bài viết"
              placeholder="Tìm kiếm nội dung bài viết..."
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              className="w-full rounded-2xl border border-forest/12 bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-moss/40 focus:ring-4 focus:ring-lime/40"
            />
          </div>

          <FilterSelect
            label="Loại bài viết"
            allLabel="Tất cả loại bài viết"
            value={type}
            options={TYPE_OPTIONS}
            onChange={(value) =>
              changeFilter(setType, value)
            }
          />

          <FilterSelect
            label="Trạng thái bài viết"
            allLabel="Tất cả trạng thái"
            value={status}
            options={STATUS_OPTIONS}
            onChange={(value) =>
              changeFilter(setStatus, value)
            }
          />

          <FilterSelect
            label="Trạng thái ghim"
            allLabel="Tất cả trạng thái ghim"
            value={isPinned}
            options={PIN_OPTIONS}
            onChange={(value) =>
              changeFilter(setIsPinned, value)
            }
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-ink/50">
            Tìm thấy {total} bài viết
          </p>

          {(searchInput ||
            type ||
            status ||
            isPinned) && (
            <Button
              variant="ghost"
              onClick={resetFilters}
            >
              <X size={15} />
              Xóa bộ lọc
            </Button>
          )}
        </div>
      </Card>

      {/* ================================ */}
      {/* POSTS TABLE */}
      {/* ================================ */}

      <DataState
        loading={loading}
        error={error}
        isEmpty={!posts.length}
        onRetry={refreshData}
        skeleton={
          <TableSkeleton
            rows={6}
            columns={7}
          />
        }
        emptyTitle="Không có bài viết"
        emptyDescription="Chưa có bài viết phù hợp. Hãy thử thay đổi bộ lọc hoặc tạo bài viết mới."
        emptyAction={
          <Button
            variant="outline"
            onClick={resetFilters}
          >
            Xóa bộ lọc
          </Button>
        }
      >
        <Card>
          <Table
            label="Danh sách bài viết cộng đồng"
            rowKey={getId}
            rows={posts}
            columns={columns}
          />

          <Pagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            loading={loading}
            onChange={setPage}
          />
        </Card>
      </DataState>

      {/* ================================ */}
      {/* DETAIL MODAL */}
      {/* ================================ */}

      <Modal
        open={Boolean(detailId)}
        title="Chi tiết bài viết"
        onClose={closeDetail}
        wide
      >
        {detailLoading ? (
          <Spinner />
        ) : detailError ? (
          <ErrorBox
            error={detailError}
            onRetry={() =>
              setDetailRefreshKey(
                (previous) => previous + 1
              )
            }
          />
        ) : detailPost ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-moss/12 font-display text-xl text-moss">
                  {getAuthorName(detailPost)
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <p className="font-semibold text-ink">
                    {getAuthorName(detailPost)}
                  </p>

                  <p className="text-xs text-ink/50">
                    {ROLE_LABELS[
                      detailPost.author?.role
                    ] ||
                      detailPost.author?.role ||
                      '—'}
                  </p>

                  <p className="mt-1 text-xs text-ink/50">
                    {formatDate(
                      detailPost.createdAt
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <PostStatusBadge
                  status={detailPost.status}
                />

                <PostTypeBadge
                  type={detailPost.type}
                />

                {detailPost.isPinned && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-clay/12 px-2.5 py-1 text-xs text-clay">
                    <Pin size={13} />
                    Đã ghim
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-forest/10 bg-white p-4">
              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-ink">
                {detailPost.content}
              </p>
            </div>

            {detailPost.campaign && (
              <div className="rounded-2xl border border-moss/15 bg-moss/5 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-moss">
                  Chiến dịch đính kèm
                </p>

                <p className="mt-2 font-medium text-forest">
                  {detailPost.campaign.title}
                </p>
              </div>
            )}

            {detailPost.images?.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {detailPost.images.map(
                  (image, index) => (
                    <img
                      key={`${image}-${index}`}
                      src={image}
                      alt={`Ảnh bài viết ${index + 1}`}
                      className="max-h-80 w-full rounded-2xl border border-forest/10 object-contain bg-mist"
                    />
                  )
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-5 border-t border-forest/10 pt-4 text-sm text-ink/65">
              <div className="flex items-center gap-2">
                <ThumbsUp size={17} />

                {detailPost.likeCount || 0} lượt thích
              </div>

              <div className="flex items-center gap-2">
                <MessageCircle size={17} />

                {detailPost.commentCount || 0} bình luận
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="ghost"
                onClick={closeDetail}
              >
                Đóng
              </Button>

              <Button
                onClick={() =>
                  openEdit(detailPost)
                }
              >
                <Pencil size={16} />
                Chỉnh sửa
              </Button>
            </div>
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-ink/60">
            Không tìm thấy bài viết.
          </p>
        )}
      </Modal>

      {/* ================================ */}
      {/* CREATE / EDIT MODAL */}
      {/* ================================ */}

      <Modal
        open={formOpen}
        title={
          editingPost
            ? 'Chỉnh sửa bài viết'
            : 'Tạo bài viết mới'
        }
        onClose={closeForm}
        wide
      >
        <form
          onSubmit={handleSave}
          className="space-y-5"
        >
          {formError && (
            <ErrorBox error={formError} />
          )}

          <Field label="Loại bài viết" required>
            <Select
              value={form.type}
              disabled={saving}
              onChange={(event) =>
                updateForm(
                  'type',
                  event.target.value
                )
              }
            >
              {TYPE_OPTIONS.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Nội dung bài viết"
            required
            hint={`${form.content.length}/5000 ký tự`}
          >
            <Textarea
              value={form.content}
              maxLength={5000}
              rows={7}
              required
              disabled={saving}
              placeholder="Nhập nội dung muốn chia sẻ với cộng đồng ReGive..."
              onChange={(event) =>
                updateForm(
                  'content',
                  event.target.value
                )
              }
            />
          </Field>

          <Field label="Chiến dịch đính kèm">
            <Select
              value={form.campaign}
              disabled={saving || campaignLoading}
              onChange={(event) =>
                updateForm(
                  'campaign',
                  event.target.value
                )
              }
            >
              <option value="">
                {campaignLoading
                  ? 'Đang tải chiến dịch...'
                  : 'Không đính kèm chiến dịch'}
              </option>

              {form.campaign &&
                !campaigns.some(
                  (campaign) =>
                    getId(campaign) ===
                    form.campaign
                ) && (
                  <option value={form.campaign}>
                    {editingPost?.campaign?.title ||
                      'Chiến dịch hiện tại'}
                  </option>
                )}

              {campaigns.map((campaign) => (
                <option
                  key={getId(campaign)}
                  value={getId(campaign)}
                >
                  {campaign.title}
                </option>
              ))}
            </Select>
          </Field>

          {campaignError && (
            <ErrorBox
              error={campaignError}
              onRetry={() =>
                setCampaignRefreshKey(
                  (previous) => previous + 1
                )
              }
            />
          )}

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink/60">
              Hình ảnh bài viết
            </p>

            <PostImageUpload
              images={form.images}
              files={form.files}
              disabled={saving}
              onChange={({ images, files }) =>
                setForm((previous) => ({
                  ...previous,
                  images,
                  files,
                }))
              }
            />
          </div>

          {!editingPost && (
            <div className="rounded-2xl bg-moss/8 p-3 text-sm text-moss">
              Bài viết sẽ được đăng công khai trên
              cộng đồng ReGive sau khi tạo thành công.
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 border-t border-forest/10 pt-4">
            <Button
              variant="ghost"
              disabled={saving}
              onClick={closeForm}
            >
              Hủy
            </Button>

            <Button
              type="submit"
              loading={saving}
              disabled={!form.content.trim()}
            >
              {saving
                ? 'Đang lưu...'
                : editingPost
                  ? 'Lưu thay đổi'
                  : 'Đăng bài viết'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ================================ */}
      {/* CONFIRM ACTION MODAL */}
      {/* ================================ */}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={currentAction?.title || ''}
        description={
          currentAction?.description || ''
        }
        confirmLabel={
          currentAction?.confirmLabel || 'Xác nhận'
        }
        tone={currentAction?.tone || 'danger'}
        busy={actionBusy}
        onConfirm={handleConfirmAction}
        onClose={closeConfirmation}
      />
    </div>
  );
}