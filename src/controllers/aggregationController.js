const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');

// ============================================================================
// Scenario 1: Group by Interests
// Constraint: You must use exactly one collection.aggregate() call.
// Do not use any other methods.
// Context: User profiles contain a list of interests (e.g., ['chess', 'reading']).
// Index used: userSchema.index({ interests: 1 })
// ============================================================================
// @route   GET /api/aggregations/users-by-interest
// @access  Private
const getUsersByInterest = async (req, res, next) => {
  try {
    const result = await User.aggregate([
      // 1. Filter out users who do not have any interests defined
      {
        $match: {
          interests: { $exists: true, $ne: [] },
        },
      },
      // 2. Unwind the interests array to produce a document per interest
      {
        $unwind: '$interests',
      },
      // 3. Group by interest name and aggregate user details
      {
        $group: {
          _id: '$interests',
          userCount: { $sum: 1 },
          users: {
            $push: {
              _id: '$_id',
              name: '$name',
              email: '$email',
              role: '$role',
            },
          },
        },
      },
      // 4. Sort alphabetically by interest name
      {
        $sort: { _id: 1 },
      },
      // 5. Rename _id to interest for clarity
      {
        $project: {
          _id: 0,
          interest: '$_id',
          userCount: 1,
          users: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      scenario: 'Scenario 1: Group by Interests',
      totalGroups: result.length,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// Scenario 2: User Posts ($lookup)
// Constraint: Use a single aggregation pipeline with a $lookup stage.
// Task: Retrieve all posts belonging to a particular user.
// Index used: postSchema.index({ userId: 1, createdAt: -1 })
// ============================================================================
// @route   GET /api/aggregations/user-posts/:userId
// @access  Private / Public
const getUserPosts = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid userId format.',
      });
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);

    // Single aggregation pipeline using $lookup
    // Starting from User collection to retrieve the user and all their posts
    const result = await User.aggregate([
      // 1. Match the target user (uses default unique _id index)
      {
        $match: {
          _id: userObjectId,
        },
      },
      // 2. Single $lookup stage to join with Posts collection
      // Supported by postSchema.index({ userId: 1, createdAt: -1 })
      {
        $lookup: {
          from: 'posts',
          localField: '_id',
          foreignField: 'userId',
          as: 'posts',
        },
      },
      // 3. Project safe fields (exclude password and version)
      {
        $project: {
          name: 1,
          email: 1,
          role: 1,
          interests: 1,
          createdAt: 1,
          postsCount: { $size: '$posts' },
          posts: 1,
        },
      },
    ]);

    if (!result || result.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      scenario: 'Scenario 2: User Posts ($lookup)',
      data: result[0],
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsersByInterest,
  getUserPosts,
};
