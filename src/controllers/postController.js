const Post = require('../models/Post');
const paginate = require('../utils/paginate');

// @desc    Get all public posts (with pagination)
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    // Supported by postSchema.index({ createdAt: -1 })
    const result = await paginate(
      Post,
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

// @desc    Create a post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required.',
      });
    }

    const post = await Post.create({
      title,
      content,
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Post created successfully.',
      post,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPosts,
  createPost,
};
