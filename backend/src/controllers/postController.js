const { body, param, query } = require('express-validator');
const Post = require('../models/Post');
const PostReaction = require('../models/PostReaction');
const Comment = require('../models/Comment');
const Campaign = require('../models/Campaign');
const { ApiError, success, asyncHandler } = require('../utils/api');

const POST_TYPES = [
  'general',
  'campaign_update',
  'volunteer_story',
  'announcement',
];

const idParam = [param('id').isMongoId()];

const listValidators = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('campaign').optional().isMongoId(),
  query('type').optional().isIn(POST_TYPES),
];

// Admin list validators
const adminListValidators = [
  ...listValidators,
  query('search').optional().isString().bail().trim()
    .isLength({ max: 200 }),
  query('status').optional().isIn(['published', 'hidden']),
  query('isPinned').optional().isBoolean().toBoolean(),
];

const createValidators = [
  body('content').isString().bail().trim()
    .isLength({ min: 1, max: 5000 }),
  body('images').optional().isArray({ max: 5 }),
  body('images.*').isString().notEmpty(),
  body('campaign').optional({ nullable: true }).isMongoId(),
  body('type').optional().isIn(POST_TYPES),
];

const updateValidators = [
  ...idParam,
  body('content').optional().isString().bail().trim()
    .isLength({ min: 1, max: 5000 }),
  body('images').optional().isArray({ max: 5 }),
  body('images.*').isString().notEmpty(),
  body('campaign').optional({ nullable: true }).isMongoId(),
  body('type').optional().isIn(POST_TYPES),
];

const statusValidators = [
  ...idParam,
  body('status').isIn(['published', 'hidden']),
];

const pinValidators = [
  ...idParam,
  body('isPinned').isBoolean().toBoolean(),
];

// Escape special characters for safe text search
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Check campaign
async function assertCampaignExists(campaignId) {
  if (!campaignId) return;

  const campaign = await Campaign.findById(campaignId);

  if (!campaign) {
    throw new ApiError(404, 'Không tìm thấy chiến dịch');
  }
}

// Check post
async function findPostOrFail(id, publicOnly = false) {
  const filter = {
    _id: id,
    isDeleted: false,
  };

  if (publicOnly) {
    filter.status = 'published';
  }

  const post = await Post.findOne(filter);

  if (!post) {
    throw new ApiError(404, 'Không tìm thấy bài viết');
  }

  return post;
}

// Check ownership
function assertCanManage(post, user) {
  const isOwner =
    post.author.toString() === user._id.toString();

  const isAdmin = user.role === 'ADMIN';

  if (!isOwner && !isAdmin) {
    throw new ApiError(
      403,
      'Bạn không có quyền quản lý bài viết này'
    );
  }
}

function assertAdmin(user) {
  if (!user || user.role !== 'ADMIN') {
    throw new ApiError(403, 'Bạn không có quyền truy cập');
  }
}

function assertPostType(type, user) {
  if (type === 'announcement' && user.role !== 'ADMIN') {
    throw new ApiError(
      403,
      'Chỉ quản trị viên được đăng thông báo'
    );
  }
}

// Populate public information
async function populatePost(post) {
  await post.populate([
    { path: 'author', select: 'fullName role' },
    { path: 'campaign', select: 'title status' },
  ]);

  return post;
}

// Format response
async function toPostPayload(post, userId) {
  const [likeCount, commentCount, reaction] =
    await Promise.all([
      PostReaction.countDocuments({
        post: post._id,
      }),

      Comment.countDocuments({
        targetType: 'post',
        targetId: post._id,
        isDeleted: false,
      }),

      userId
        ? PostReaction.exists({
            post: post._id,
            user: userId,
          })
        : Promise.resolve(null),
    ]);

  return {
    _id: post._id,
    author: post.author,
    campaign: post.campaign,
    content: post.content,
    images: post.images,
    type: post.type,
    status: post.status,
    isPinned: post.isPinned,
    likeCount,
    commentCount,
    likedByMe: Boolean(reaction),
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

// Get community feed
const list = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;

  const limit = Math.min(
    parseInt(req.query.limit, 10) || 20,
    50
  );

  const skip = (page - 1) * limit;

  const filter = {
    isDeleted: false,
    status: 'published',
  };

  if (req.query.campaign) {
    filter.campaign = req.query.campaign;
  }

  if (req.query.type) {
    filter.type = req.query.type;
  }

  const [total, posts] = await Promise.all([
    Post.countDocuments(filter),

    Post.find(filter)
      .sort({ isPinned: -1, createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'fullName role')
      .populate('campaign', 'title status')
      .lean(),
  ]);

  const userId = req.user ? req.user._id : null;

  const items = await Promise.all(
    posts.map((post) => toPostPayload(post, userId))
  );

  return success(res, {
    posts: items,
    total,
    page,
    limit,
  });
});

// Get public post details
const getById = asyncHandler(async (req, res) => {
  const post = await findPostOrFail(req.params.id, true);

  await populatePost(post);

  return success(res, {
    post: await toPostPayload(
      post,
      req.user ? req.user._id : null
    ),
  });
});

// Admin: get post details including hidden posts
const adminGetById = asyncHandler(async (req, res) => {
  assertAdmin(req.user);

  const post = await findPostOrFail(req.params.id);

  await populatePost(post);

  return success(res, {
    post: await toPostPayload(post, req.user._id),
  });
});

// Create post
const create = asyncHandler(async (req, res) => {
  const {
    content,
    images = [],
    campaign = null,
    type = 'general',
  } = req.body;

  assertPostType(type, req.user);

  await assertCampaignExists(campaign);

  const post = await Post.create({
    author: req.user._id,
    campaign,
    content,
    images,
    type,
  });

  await populatePost(post);

  return success(
    res,
    {
      post: await toPostPayload(post, req.user._id),
    },
    'Bài viết đã được đăng',
    201
  );
});

// Update post
const update = asyncHandler(async (req, res) => {
  const post = await findPostOrFail(req.params.id);

  assertCanManage(post, req.user);

  const { content, images, campaign, type } = req.body;

  if (content !== undefined) {
    post.content = content;
  }

  if (images !== undefined) {
    post.images = images;
  }

  if (campaign !== undefined) {
    await assertCampaignExists(campaign);
    post.campaign = campaign;
  }

  if (type !== undefined) {
    assertPostType(type, req.user);
    post.type = type;
  }

  await post.save();
  await populatePost(post);

  return success(
    res,
    {
      post: await toPostPayload(post, req.user._id),
    },
    'Bài viết đã được cập nhật'
  );
});

// Soft delete post
const remove = asyncHandler(async (req, res) => {
  const post = await findPostOrFail(req.params.id);

  assertCanManage(post, req.user);

  post.isDeleted = true;
  post.isPinned = false;

  await post.save();

  return success(res, null, 'Bài viết đã được xóa');
});

// Like post
const like = asyncHandler(async (req, res) => {
  const post = await findPostOrFail(req.params.id, true);

  try {
    await PostReaction.updateOne(
      {
        post: post._id,
        user: req.user._id,
      },
      {
        $setOnInsert: { type: 'like' },
      },
      { upsert: true }
    );
  } catch (err) {
    if (err.code !== 11000) throw err;
  }

  const likeCount = await PostReaction.countDocuments({
    post: post._id,
  });

  return success(res, {
    post: {
      _id: post._id,
      likeCount,
      likedByMe: true,
    },
  });
});

// Unlike post
const unlike = asyncHandler(async (req, res) => {
  const post = await findPostOrFail(req.params.id, true);

  await PostReaction.deleteOne({
    post: post._id,
    user: req.user._id,
  });

  const likeCount = await PostReaction.countDocuments({
    post: post._id,
  });

  return success(res, {
    post: {
      _id: post._id,
      likeCount,
      likedByMe: false,
    },
  });
});

// Admin: get all posts with search and filters
const adminList = asyncHandler(async (req, res) => {
  assertAdmin(req.user);

  const page = parseInt(req.query.page, 10) || 1;

  const limit = Math.min(
    parseInt(req.query.limit, 10) || 20,
    50
  );

  const skip = (page - 1) * limit;

  const filter = {
    isDeleted: false,
  };

  // Filter by campaign
  if (req.query.campaign) {
    filter.campaign = req.query.campaign;
  }

  // Filter by post type
  if (req.query.type) {
    filter.type = req.query.type;
  }

  // Filter by status
  if (req.query.status) {
    filter.status = req.query.status;
  }

  // Filter by pinned status
  if (req.query.isPinned !== undefined) {
    filter.isPinned =
      req.query.isPinned === true ||
      req.query.isPinned === 'true';
  }

  // Search post content
  if (req.query.search) {
    const keyword = escapeRegex(
      String(req.query.search).trim()
    );

    if (keyword) {
      filter.content = {
        $regex: keyword,
        $options: 'i',
      };
    }
  }

  const [total, posts] = await Promise.all([
    Post.countDocuments(filter),

    Post.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'fullName role')
      .populate('campaign', 'title status')
      .lean(),
  ]);

  const items = await Promise.all(
    posts.map((post) =>
      toPostPayload(post, req.user._id)
    )
  );

  return success(res, {
    posts: items,
    total,
    page,
    limit,
  });
});

// Admin: community statistics
const adminStats = asyncHandler(async (req, res) => {
  assertAdmin(req.user);

  const baseFilter = {
    isDeleted: false,
  };

  const [
    totalPosts,
    publishedPosts,
    hiddenPosts,
    pinnedPosts,
    generalPosts,
    campaignPosts,
    volunteerPosts,
    announcementPosts,
  ] = await Promise.all([
    Post.countDocuments(baseFilter),

    Post.countDocuments({
      ...baseFilter,
      status: 'published',
    }),

    Post.countDocuments({
      ...baseFilter,
      status: 'hidden',
    }),

    Post.countDocuments({
      ...baseFilter,
      status: 'published',
      isPinned: true,
    }),

    Post.countDocuments({
      ...baseFilter,
      type: 'general',
    }),

    Post.countDocuments({
      ...baseFilter,
      type: 'campaign_update',
    }),

    Post.countDocuments({
      ...baseFilter,
      type: 'volunteer_story',
    }),

    Post.countDocuments({
      ...baseFilter,
      type: 'announcement',
    }),
  ]);

  const postIds = await Post.distinct(
    '_id',
    baseFilter
  );

  const [totalLikes, totalComments] =
    await Promise.all([
      PostReaction.countDocuments({
        post: { $in: postIds },
      }),

      Comment.countDocuments({
        targetType: 'post',
        targetId: { $in: postIds },
        isDeleted: false,
      }),
    ]);

  return success(res, {
    totalPosts,
    publishedPosts,
    hiddenPosts,
    pinnedPosts,
    totalLikes,
    totalComments,

    byType: {
      general: generalPosts,
      campaign_update: campaignPosts,
      volunteer_story: volunteerPosts,
      announcement: announcementPosts,
    },
  });
});

// Admin: hide or publish post
const updateStatus = asyncHandler(async (req, res) => {
  assertAdmin(req.user);

  const post = await findPostOrFail(req.params.id);

  post.status = req.body.status;

  if (post.status === 'hidden') {
    post.isPinned = false;
  }

  await post.save();
  await populatePost(post);

  return success(
    res,
    {
      post: await toPostPayload(post, req.user._id),
    },
    'Trạng thái bài viết đã được cập nhật'
  );
});

// Admin: pin or unpin post
const togglePin = asyncHandler(async (req, res) => {
  assertAdmin(req.user);

  const post = await findPostOrFail(req.params.id, true);

  post.isPinned = req.body.isPinned;

  await post.save();
  await populatePost(post);

  return success(
    res,
    {
      post: await toPostPayload(post, req.user._id),
    },
    'Đã cập nhật trạng thái ghim bài viết'
  );
});

module.exports = {
  idParam,
  listValidators,
  adminListValidators,
  createValidators,
  updateValidators,
  statusValidators,
  pinValidators,
  list,
  getById,
  adminGetById,
  create,
  update,
  remove,
  like,
  unlike,
  adminList,
  adminStats,
  updateStatus,
  togglePin,
};