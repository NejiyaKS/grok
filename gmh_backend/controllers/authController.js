// controllers/authController.js

const dbService = require('../services/dbService');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Helper function to generate JWT (private to this controller)
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d', 
    });
};

/**
 * Handles user registration.
 */
exports.registerUser = async (req, res) => {
    const { username, email, password, location_lat, location_long } = req.body;

    try {
        // 1. Check if user already exists (Business Logic)
        const existingUser = await dbService.findUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // 2. Hash the password (Security Logic)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Save to DB (Service Call)
        const userId = await dbService.registerUser(
            username, 
            hashedPassword, 
            email, 
            location_lat || null, 
            location_long || null
        );

        // 4. Respond
        res.status(201).json({
            message: 'User registered successfully',
            id: userId,
            username,
            token: generateToken(userId),
        });

    } catch (error) {
        console.error('Registration error:', error.message);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

/**
 * Handles user login and token generation.
 */
exports.loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Find user (Service Call)
        const user = await dbService.findUserByEmail(email);

        if (user) {
            // 2. Compare password (Security Logic)
            const isMatch = await bcrypt.compare(password, user.password);

            if (isMatch) {
                // 3. Respond
                res.json({
                    message: 'Login successful',
                    id: user.id,
                    username: user.username,
                    token: generateToken(user.id),
                });
            } else {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
        } else {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

    } catch (error) {
        console.error('Login error:', error.message);
        res.status(500).json({ message: 'Server error during login' });
    }
};