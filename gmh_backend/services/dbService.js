const pool = require('../config/db'); // Import the central connection pool

/**
 * Executes a SELECT query to find a user by email.
 * @param {string} email - The user's email address.
 * @returns {object|null} The user object or null if not found.
 */
exports.findUserByEmail = async (email) => {
    const [users] = await pool.query('SELECT id, password, username FROM users WHERE email = ?', [email]);
    return users.length > 0 ? users[0] : null;
};

/**
 * Inserts a new user into the database.
 */
exports.registerUser = async (username, hashedPassword, email, lat, long) => {
    const query = `
        INSERT INTO users (username, email, password, location_lat, location_long)
        VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(query, [
        username, 
        email, 
        hashedPassword, 
        lat, 
        long
    ]);
    return result.insertId; // Return the ID of the newly created user
};

/**
 * Fetches all memes with optional sorting/filtering logic.
 */
exports.getMemes = async (sort, lat, long) => {
    let query = `
        SELECT 
            m.id, m.title, m.caption, m.image_url, m.category, m.created_at, u.username as uploader,
            (SELECT COUNT(*) FROM reactions r WHERE r.meme_id = m.id) AS reaction_count
        FROM memes m
        JOIN users u ON m.uploader_id = u.id
    `;
    let params = [];
    
    // Logic for "Local Meme Trends"
    if (lat && long) {
        query += `
            ORDER BY 
                (ABS(u.location_lat - ?) + ABS(u.location_long - ?)),
                reaction_count DESC, 
                m.created_at DESC
        `;
        params = [lat, long];
    } 
    // Logic for "Trending Memes"
    else if (sort === 'trending') {
        query += ` ORDER BY reaction_count DESC, m.created_at DESC `;
    }
    // Default sort
    else {
        query += ` ORDER BY m.created_at DESC `;
    }
    
    const [memes] = await pool.query(query, params);
    return memes;
};

/**
 * Inserts a new meme into the database.
 */
exports.uploadMeme = async (title, caption, image_url, category, uploader_id) => {
    const query = `
        INSERT INTO memes (title, caption, image_url, category, uploader_id)
        VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(query, [title, caption, image_url, category, uploader_id]);
    return result.insertId;
};

/**
 * Inserts or updates a user's reaction on a meme.
 */
exports.upsertReaction = async (meme_id, user_id, reaction_type) => {
    const query = `
        INSERT INTO reactions (meme_id, user_id, reaction_type)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE 
            reaction_type = VALUES(reaction_type),
            created_at = CURRENT_TIMESTAMP
    `;
    await pool.query(query, [meme_id, user_id, reaction_type]);
    // Upsert operation doesn't return a specific ID, just confirms success
    return true; 
};

/**
 * Searches memes by keyword in title, caption, or category.
 */
exports.searchMemes = async (queryTerm) => {
    const searchQuery = `%${queryTerm}%`;
    const query = `
        SELECT * FROM memes 
        WHERE title LIKE ? OR caption LIKE ? OR category LIKE ?
        ORDER BY created_at DESC
    `;
    const [memes] = await pool.query(query, [searchQuery, searchQuery, searchQuery]);
    return memes;
};