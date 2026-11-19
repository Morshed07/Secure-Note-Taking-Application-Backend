const express = require('express');
const router = express.Router();
const { getPosts, createPost } = require('../controllers/postController');
const { authenticateToken } = require('../middleware/auth');

// Public post listing
router.get('/', getPosts);

// Authenticated post creation
router.post('/', authenticateToken, createPost);

module.exports = router;
