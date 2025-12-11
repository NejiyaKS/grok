// controllers/memeController.js

const dbService = require('../services/dbService');

/**
 * Fetches memes based on query parameters (trending, local, default).
 */
exports.getMemes = async (req, res) => {
    const { sort, lat, long } = req.query; 

    try {
        // Service Call handles the complex query logic
        const memes = await dbService.getMemes(sort, lat, long);
        res.json(memes);
    } catch (error) {
        console.error('Fetch memes error:', error.message);
        res.status(500).json({ message: 'Server error fetching memes' });
    }
};

/**
 * Handles meme search by keyword.
 */
exports.searchMemes = async (req, res) => {
    const { q } = req.query; 

    if (!q) {
        return res.status(400).json({ message: 'Search query (q) is required' });
    }

    try {
        const memes = await dbService.searchMemes(q);
        res.json(memes);
    } catch (error) {
        console.error('Search error:', error.message);
        res.status(500).json({ message: 'Server error during search' });
    }
};

/**
 * Handles the upload of a new meme.
 */
exports.uploadMeme = async (req, res) => {
    // uploader_id is set by the protect middleware
    const uploader_id = req.userId; 
    const { title, caption, image_url, category } = req.body;

    // Basic validation
    if (!title || !caption || !image_url || !category) {
        return res.status(400).json({ message: 'Please include title, caption, image_url, and category' });
    }

    try {
        const memeId = await dbService.uploadMeme(title, caption, image_url, category, uploader_id);

        res.status(201).json({
            message: 'Meme uploaded successfully',
            id: memeId,
            uploader_id,
        });

    } catch (error) {
        console.error('Upload error:', error.message);
        res.status(500).json({ message: 'Server error during meme upload' });
    }
};

/**
 * Handles adding or updating a reaction to a meme.
 */
exports.addReaction = async (req, res) => {
    const user_id = req.userId;
    const { meme_id, reaction_type } = req.body;

    if (!meme_id || !reaction_type) {
        return res.status(400).json({ message: 'Meme ID and reaction type are required' });
    }
    
    // Validate reaction type (Business Logic)
    const validReactions = ['laugh', 'robot', 'think', 'fire'];
    if (!validReactions.includes(reaction_type)) {
        return res.status(400).json({ message: `Invalid reaction type. Must be one of: ${validReactions.join(', ')}` });
    }

    try {
        await dbService.upsertReaction(meme_id, user_id, reaction_type);
        
        res.status(201).json({
            message: 'Reaction added/updated successfully',
            meme_id,
            reaction_type
        });

    } catch (error) {
        console.error('Reaction error:', error.message);
        res.status(500).json({ message: 'Server error processing reaction' });
    }
};