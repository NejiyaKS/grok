const mysql = require('mysql2/promise');
require('dotenv').config(); // Load environment variables from .env

// Create the connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT,
    waitForConnections: true, // Wait if the pool is full
    connectionLimit: 10,      // Max number of simultaneous connections
    queueLimit: 0             // Unlimited queue length
});

console.log('MySQL Connection Pool Initialized.');

// Export the pool so other files (like controllers) can use it
module.exports = pool;