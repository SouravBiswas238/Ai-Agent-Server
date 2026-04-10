const { GoogleGenerativeAI } = require('@google/generative-ai');
const XLSX = require('xlsx');
const axios = require('axios');

const parseBufferToRows = (buffer) => {
    try {
        const workbook = XLSX.read(buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        return XLSX.utils.sheet_to_json(sheet, { defval: '' });
    } catch (e) {
        throw new Error('Failed to parse file: ' + e.message);
    }
};

const fetchGoogleSheetsData = async (url) => {
    const sheetIdMatch = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (!sheetIdMatch) throw new Error('Invalid Google Sheets URL. Example: https://docs.google.com/spreadsheets/d/SHEET_ID/...');

    const sheetId = sheetIdMatch[1];
    const gidMatch = url.match(/gid=(\d+)/);
    const gid = gidMatch ? gidMatch[1] : '0';
    const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;

    try {
        const response = await axios.get(csvUrl, {
            responseType: 'arraybuffer',
            timeout: 15000,
            headers: { 'User-Agent': 'SmartDairy/1.0' }
        });
        return parseBufferToRows(Buffer.from(response.data));
    } catch (e) {
        if (e.response?.status === 401 || e.response?.status === 403) {
            throw new Error('Sheet is not publicly accessible. Go to Share → Anyone with the link → Viewer.');
        }
        throw new Error('Failed to fetch Google Sheets: ' + e.message);
    }
};

const filterDataWithAI = async (data, query) => {
    if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not configured');

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const processingData = data.slice(0, 200);
    const columns = Object.keys(processingData[0] || {});

    const prompt = `You are a senior data analyst specializing in lead generation and business intelligence.

Dataset Info:
- Columns: ${columns.join(', ')}
- Total records: ${data.length}
- Sample data (up to 200 rows): ${JSON.stringify(processingData)}

User Request: "${query}"

Analyze the data and respond ONLY with valid JSON (no markdown, no code blocks):
{
  "filteredData": [array of matching row objects with original column names],
  "summary": "2-3 sentence description of findings",
  "totalFound": <integer>,
  "insights": ["actionable insight 1", "actionable insight 2", "actionable insight 3"]
}`;

    const result = await model.generateContent(prompt);
    let text = result.response.text().trim()
        .replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();

    return JSON.parse(text);
};

module.exports = { parseBufferToRows, fetchGoogleSheetsData, filterDataWithAI };
