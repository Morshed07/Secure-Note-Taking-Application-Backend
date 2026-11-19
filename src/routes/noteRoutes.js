const express = require('express');
const router = express.Router();
const {
  getMyNotes,
  getAllNotesAdmin,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
} = require('../controllers/noteController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// All note routes require authentication
router.use(authenticateToken);

// Admin-only: view everyone's notes with pagination
router.get('/all', requireRole('admin'), getAllNotesAdmin);

// Standard note operations
router.get('/', getMyNotes);
router.post('/', createNote);
router.get('/:id', getNoteById);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);

module.exports = router;
