require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

const port = process.env.PORT || 3000;

// Connect to database
connectDB();

app.listen(port, () => {
    console.log(`Smart Diary API is running at http://localhost:${port}`);
    console.log(`Health check: http://localhost:${port}/health`);
    console.log(`Entries endpoint: http://localhost:${port}/api/entries`);
});
