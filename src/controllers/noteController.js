const Note = require('../models/Note');
const paginate = require('../utils/paginate');

// @desc    Get logged in user's notes (with pagination)
// @route   GET /api/notes
// @access  Private (User & Admin)
const getMyNotes = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    // Filter by userId and sort by createdAt descending
    // Supported by compound index: noteSchema.index({ userId: 1, createdAt: -1 })
    const result = await paginate(
      Note,
      { userId: req.user._id },
      {
        page,
        limit,
        sort: { createdAt: -1 },
      }
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all notes across all users (with pagination)
// @route   GET /api/notes/all
// @access  Private / Admin only
const getAllNotesAdmin = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    // Admin views all notes sorted chronologically
    // Supported by index: noteSchema.index({ createdAt: -1 })
    const result = await paginate(
      Note,
      {},
      {
        page,
        limit,
        sort: { createdAt: -1 },
        populate: { path: 'userId', select: 'name email' },
      }
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single note by ID
// @route   GET /api/notes/:id
// @access  Private (Owner or Admin)
const getNoteById = async (req, res, next) => {
  try {
    // Read operation indexing: uses default unique {_id: 1} index
    const note = await Note.findById(req.params.id).populate('userId', 'name email');

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found.',
      });
    }

    // Role check: Only owner or admin can view
    if (req.user.role !== 'admin' && note.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not have permission to view this note.',
      });
    }

    res.status(200).json({
      success: true,
      note,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new note
// @route   POST /api/notes
// @access  Private
const createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required.',
      });
    }

    const note = await Note.create({
      title,
      content,
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Note created successfully.',
      note,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a note
// @route   PUT /api/notes/:id
// @access  Private (Owner only)
const updateNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found.',
      });
    }

    // Only the owner can update their own note (or admin inheriting)
    if (req.user.role !== 'admin' && note.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You can only update your own notes.',
      });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;

    await note.save();

    res.status(200).json({
      success: true,
      message: 'Note updated successfully.',
      note,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private (Owner only)
const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found.',
      });
    }

    // Only owner can delete their note (or admin inheriting)
    if (req.user.role !== 'admin' && note.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You can only delete your own notes.',
      });
    }

    await Note.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyNotes,
  getAllNotesAdmin,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
};
