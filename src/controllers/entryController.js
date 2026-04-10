const Entry = require('../models/Entry');
const { analyzeDiaryEntry } = require('../services/aiService');

exports.createEntry = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) {
            return res.status(400).json({ error: 'Diary entry text is required' });
        }

        const aiData = await analyzeDiaryEntry(text);
        const mood = aiData.mood || 'Neutral';
        const summary = aiData.summary || 'No summary generated.';
        const youtubeVideo = aiData.youtube_video || 'No video suggestion.';

        const newEntry = new Entry({ text, mood, summary, youtubeVideo });
        const savedEntry = await newEntry.save();

        res.status(201).json({
            message: 'Diary entry saved successfully',
            data: savedEntry
        });
    } catch (error) {
        console.error('Error in createEntry:', error);
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
};

exports.getEntries = async (req, res) => {
    try {
        const entries = await Entry.find().sort({ createdAt: -1 });
        res.json({ data: entries });
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve entries' });
    }
};
