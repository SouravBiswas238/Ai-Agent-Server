const express = require('express');
const cors = require('cors');
const entryRoutes = require('./routes/entryRoutes');
const aiFilterRoutes = require('./routes/aiFilterRoutes');
const leadsRoutes = require('./routes/leadsRoutes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.use('/api/entries', entryRoutes);
app.use('/api/ai-filter', aiFilterRoutes);
app.use('/api/leads', leadsRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = app;
