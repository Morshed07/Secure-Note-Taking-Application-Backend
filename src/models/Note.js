const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Note content is required'],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Note must belong to a user'],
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

// 1. Compound index for User listing their own notes with chronological sort & pagination
// Follows ESR rule: Equality on userId, Sort on createdAt descending
noteSchema.index({ userId: 1, createdAt: -1 });

// 2. Index for Admin viewing all users' notes with chronological sort & pagination
noteSchema.index({ createdAt: -1 });

// NOTE on GET /api/notes/:id (read operation):
// Single note lookup by {_id, userId} uses MongoDB's default primary {_id: 1} index
// which is unique and resolves in O(1). An extra {_id: 1, userId: 1} index would be
// redundant and unnecessary.

const Note = mongoose.model('Note', noteSchema);

module.exports = Note;
