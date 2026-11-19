const express = require('express');
const router = express.Router();
const {
  getUsersByInterest,
  getUserPosts,
} = require('../controllers/aggregationController');
const { authenticateToken } = require('../middleware/auth');

// Scenario 1: Group by Interests (requires authentication)
router.get('/users-by-interest', authenticateToken, getUsersByInterest);

// Scenario 2: User Posts using $lookup (can be viewed by authenticated users)
router.get('/user-posts/:userId', authenticateToken, getUserPosts);

module.exports = router;
