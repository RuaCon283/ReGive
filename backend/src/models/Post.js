const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      default: null,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    images: {
      type: [String],
      default: [],
    },

    type: {
      type: String,
      enum: [
        'general',
        'campaign_update',
        'volunteer_story',
        'announcement',
      ],
      default: 'general',
    },

    status: {
      type: String,
      enum: ['published', 'hidden'],
      default: 'published',
    },

    isPinned: {
      type: Boolean,
      default: false,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ campaign: 1, createdAt: -1 });
postSchema.index({
  isDeleted: 1,
  status: 1,
  isPinned: -1,
  createdAt: -1,
});

module.exports = mongoose.model('Post', postSchema);