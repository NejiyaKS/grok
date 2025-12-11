// routes/memes.js (Updated to use Controller)

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const memeController = require('../controllers/memeController');

// @route   GET /api/memes
router.get('/', memeController.getMemes);

// @route   GET /api/memes/search
router.get('/search', memeController.searchMemes);

// @route   POST /api/memes
router.post('/', protect, memeController.uploadMeme);

// @route   POST /api/reactions
router.post('/reactions', protect, memeController.addReaction);

module.exports = router;