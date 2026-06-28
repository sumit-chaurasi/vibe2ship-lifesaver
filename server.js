require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Initialize the official Google GenAI client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/prioritize', async (req, res) => {
    try {
        const { tasks } = req.body;
        if (!tasks) return res.status(400).json({ error: "Missing context data dump." });

        const orchestratorPrompt = `
        You are an advanced, Autonomous Executive AI Productivity Companion. Your goal is to move users beyond simple reminders into meaningful, real-time action.
        Analyze the incoming user request, which might include messy task descriptions, habit goals, or voice transcriptions, and convert it into a highly actionable control schema.

        CRITICAL: Respond ONLY with a single valid JSON object. Do not wrap the response in markdown backticks (\`\`\`json ... \`\`\`).
        
        The JSON structure MUST fit this precise blueprint:
        {
          "productivityInsight": "A personalized, context-aware coaching recommendation specifically addressing their current workload or urgency.",
          "parsedTasks": [
            {
              "title": "Clear, direct actionable task title",
              "priority": "HIGH",
              "deadlineText": "Extracted calendar/deadline window description",
              "suggestedMinutesFromNow": 15, 
              "contextReminder": "Context-aware nudge",
              "calendarBlock": "Suggested time slot",
              "autonomousSteps": [
                "Step 1 to accomplish this task",
                "Step 2 to accomplish this task"
              ]
            }
          ],
          "habitTracks": [
            {
              "habitTitle": "A long-term habit or routine linked to this activity",
              "streakIncrement": true,
              "microGoal": "A tiny, low-friction entry goal"
            }
          ]
        }
        `;

        // FIXED: Properly nested under the .models service object per official SDK specifications
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Parse and build an autonomous tactical roadmap for the following user payload:\n\n${tasks}`,
            config: {
                systemInstruction: orchestratorPrompt,
                responseMimeType: "application/json"
            }
        });

        res.json(JSON.parse(response.text));
    } catch (error) {
        console.error("Autonomous AI Core Error:", error);
        res.status(500).json({ error: "AI Orchestration Layer dropped connection." });
    }
});

const PORT = process.env.PORT || 3000;
// Force listener interface stability across Android/Termux local endpoints
app.listen(PORT, '0.0.0.0', () => console.log(`Autonomous AI Engine running on port ${PORT}`));
