const express = require('express');
const helmet = require('helmet'); // Security: sets various HTTP headers
const rateLimit = require('express-rate-limit'); // Security: prevents brute-force attacks
require('dotenv').config(); // Load environment variables
const pool = require('./config/db'); // Import DB connection pool

// Import Routers
// We will create these files next
const authRoutes = require('./routes/auth'); 
const memeRoutes = require('./routes/memes'); 

const app = express();
const PORT = process.env.PORT || 5000;

// --- Security Middleware ---
app.use(helmet()); // Apply basic security headers

// Rate Limiter configuration
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
});

// Apply the rate limiting middleware to all requests
app.use(limiter);

// --- Core Middleware ---
// Built-in Express middleware to parse JSON request bodies
app.use(express.json()); 

// --- Database Connection Check ---
// A simple test to ensure the connection pool is working
pool.getConnection()
    .then(connection => {
        console.log(`Successfully connected to DB: grokmemehub_db`);
        connection.release(); // Release the connection back to the pool
    })
    .catch(err => {
        console.error('*** FAILED TO CONNECT TO DATABASE ***', err.message);
        // You might want to exit the process here in a production environment
    });


// --- Route Mounting ---
// Mount the routers to their respective base paths
app.use('/api/auth', authRoutes); // Handles registration and login
app.use('/api/memes', memeRoutes); // Handles meme CRUD and reactions

// --- Root Route ---
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Welcome to GrokMemeHub API! Use /api/auth or /api/memes to proceed.',
        status: 'online'
    });
});

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});