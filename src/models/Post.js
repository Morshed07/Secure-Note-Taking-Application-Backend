const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Post must belong to a user'],
    },
  },
  {
    timestamps: true,
  }
);

// ============================================================================
// CRITICAL INTERVIEW REQUIREMENT: Explicit schema.index() definitions
// Only create indexes strictly required by queries/aggregations (zero bloat)
// ============================================================================

// 1. Compound index supporting Scenario 2 Aggregation ($lookup join on foreignField: "userId")
// and querying all posts by a specific user sorted chronologically.
postSchema.index({ userId: 1, createdAt: -1 });

// 2. Index for public post feed sorted by creation date with pagination
postSchema.index({ createdAt: -1 });

const Post = mongoose.model('Post', postSchema);

module.exports = Post;
