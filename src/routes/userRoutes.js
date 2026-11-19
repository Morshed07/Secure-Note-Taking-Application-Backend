const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// All user routes require authentication
router.use(authenticateToken);

// User profile retrieval (self or admin)
router.get('/:id', getUserById);

// Admin-only user management routes
router.get('/', requireRole('admin'), getUsers);
router.post('/', requireRole('admin'), createUser);
router.put('/:id', requireRole('admin'), updateUser);
router.delete('/:id', requireRole('admin'), deleteUser);

module.exports = router;
