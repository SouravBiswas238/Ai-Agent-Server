const { parseBufferToRows, fetchGoogleSheetsData, filterDataWithAI } = require('../services/aiFilterService');
const XLSX = require('xlsx');

exports.filterUploadedFile = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
        const { query } = req.body;
        if (!query?.trim()) return res.status(400).json({ error: 'Filter query is required' });

        const data = parseBufferToRows(req.file.buffer);
        if (!data.length) return res.status(400).json({ error: 'File is empty or unreadable' });

        const result = await filterDataWithAI(data, query);
        const columns = Object.keys(data[0] || {});

        res.json({ ...result, columns, totalRows: data.length, source: req.file.originalname });
    } catch (error) {
        console.error('aiFilter upload error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.filterGoogleSheets = async (req, res) => {
    try {
        const { url, query } = req.body;
        if (!url?.trim()) return res.status(400).json({ error: 'Google Sheets URL is required' });
        if (!query?.trim()) return res.status(400).json({ error: 'Filter query is required' });

        const data = await fetchGoogleSheetsData(url);
        if (!data.length) return res.status(400).json({ error: 'Sheet is empty or not publicly accessible' });

        const result = await filterDataWithAI(data, query);
        const columns = Object.keys(data[0] || {});

        res.json({ ...result, columns, totalRows: data.length, source: 'Google Sheets' });
    } catch (error) {
        console.error('sheets filter error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.exportCSV = (req, res) => {
    try {
        const { data, filename = 'ai_filtered_data' } = req.body;
        if (!data?.length) return res.status(400).json({ error: 'No data to export' });

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, 'Filtered');
        const buf = XLSX.write(wb, { type: 'buffer', bookType: 'csv' });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
        res.send(buf);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
