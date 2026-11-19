const User = require('../models/User');
const paginate = require('../utils/paginate');

// @desc    List all users (with pagination)
// @route   GET /api/users
// @access  Private / Admin
const getUsers = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    // Queries User collection sorted by createdAt: -1 (supported by userSchema.index({ createdAt: -1 }))
    const result = await paginate(User, {}, {
      page,
      limit,
      sort: { createdAt: -1 },
      select: '-password',
    });

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private / Admin or Self
const getUserById = async (req, res, next) => {
  try {
    // Only admin or the user themselves can view this profile
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied.',
      });
    }

    // Lookup by _id (supported by default unique {_id: 1} index)
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a user
// @route   POST /api/users
// @access  Private / Admin
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, interests } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Email is already in use.',
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user',
      interests: Array.isArray(interests) ? interests : [],
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully by admin.',
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a user
// @route   PUT /api/users/:id
// @access  Private / Admin
const updateUser = async (req, res, next) => {
  try {
    const { name, email, role, interests } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (role && ['user', 'admin'].includes(role)) user.role = role;
    if (Array.isArray(interests)) user.interests = interests;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private / Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account.',
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
