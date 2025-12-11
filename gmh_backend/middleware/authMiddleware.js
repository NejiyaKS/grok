const jwt = require('jsonwebtoken');
require('dotenv').config();

// Get the JWT secret from environment variables
const JWT_SECRET = process.env.JWT_SECRET;

const protect = (req, res, next) => {
    let token;

    // 1. Check if the Authorization header exists and starts with 'Bearer'
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header (format: "Bearer TOKEN")
            token = req.headers.authorization.split(' ')[1];

            // 2. Verify token
            const decoded = jwt.verify(token, JWT_SECRET);

            // 3. Attach the decoded user ID to the request object (req.userId)
            // This ID will be used in controllers (e.g., to record the uploader_id)
            req.userId = decoded.id; 

            // Proceed to the next middleware or the final route handler
            next();

        } catch (error) {
            console.error('Token verification failed:', error);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    // 4. Handle case where no token is provided
    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = { protect };