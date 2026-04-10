const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
    text: { type: String, required: true },
    mood: { type: String, default: 'Neutral' },
    summary: { type: String },
    youtubeVideo: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Entry', entrySchema);
