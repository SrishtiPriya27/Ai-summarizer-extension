require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Initialize Gemini Client
let genAI;
let model;

const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== 'your_api_key_here') {
  try {
    // Pass v1 api header to avoid v1beta 404s for some newly created keys
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    console.log("Gemini API initialized successfully");
  } catch (error) {
    console.error("Error initializing Gemini API:", error.message);
  }
} else {
  console.error("Warning: GEMINI_API_KEY missing or invalid in .env file");
}

// Root route
app.get('/', (req, res) => {
  res.send(`
    <html>
      <body style="font-family:sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;background:#f3f4f6;margin:0;">
        <h1 style="color:#4f46e5;">AI Webpage Summarizer Backend</h1>
        <p>The server is running successfully! The extension should now be able to connect to <code>/summarize</code>.</p>
      </body>
    </html>
  `);
});

// Summarize endpoint
app.post('/summarize', async (req, res) => {

  let { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: "Text field is required" });
  }

  if (!model) {
    return res.status(500).json({ error: "Gemini API client not initialized" });
  }

  try {

    // Limit text size to prevent token overflow
    text = text.slice(0, 12000);

    const prompt = `
Summarize the following text clearly.

• Use bullet points
• Keep it concise
• Focus on key ideas

TEXT:
${text}
`;

    const result = await model.generateContent(prompt);

    const response = await result.response;
    const summary = response.text();

    res.json({ summary });

  } catch (error) {
    console.error("Gemini API ERROR:", error);
    res.status(500).json({ error: "Failed to generate summary" });
  }
});

// Start server
app.listen(port, () => {
  console.log(`AI Summarizer Backend listening at http://localhost:${port}`);
});