// routes/auth.js (Updated to use Controller)

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { body, validationResult } = require('express-validator');

// Validation middleware function
const handleValidation = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

// @route   POST /api/auth/register
router.post('/register', 
    [
        body('username').trim().isLength({ min: 3 }),
        body('email').isEmail().normalizeEmail(),
        body('password').isLength({ min: 6 }),
        body('location_lat').optional().isDecimal().toFloat(),
        body('location_long').optional().isDecimal().toFloat(),
    ],
    handleValidation, // Check for validation errors
    authController.registerUser // Call the controller function
);

// @route   POST /api/auth/login
router.post('/login', authController.loginUser); // Call the controller function

module.exports = router;