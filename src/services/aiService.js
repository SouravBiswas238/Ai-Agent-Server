const { GoogleGenerativeAI } = require('@google/generative-ai');

const analyzeDiaryEntry = async (text) => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not configured');
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
    });

    const prompt = `System: You are an AI analyzing diary entries and recommending helpful YouTube videos.

User Entry: "${text}"

Task:
1. Analyze the diary entry.
2. Determine the mood.
3. Provide a concise 1-sentence summary (max 15 words).
4. Suggest ONE relevant YouTube video that could help or relate to the user's mood.

Return a JSON object with strictly three keys:
1. "mood" (One of: Happy, Sad, Angry, Neutral, Excited, Anxious)
2. "summary" (A concise 1-sentence summary of the entry)
3. "youtube_video" (A relevant YouTube video URL)

Return ONLY valid JSON. Do not include markdown formatting or backticks.`;

    const result = await model.generateContent(prompt);
    let responseText = result.response.text();
    responseText = responseText.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();

    try {
        return JSON.parse(responseText);
    } catch (e) {
        console.error("Failed to parse AI response:", responseText);
        throw new Error('Failed to parse AI response');
    }
};

module.exports = { analyzeDiaryEntry };
