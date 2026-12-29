import express from "express";
import OpenAI from "openai";
import "dotenv/config";
import cors from "cors";

const app = express();
app.use(express.json());

// app.use(
//   cors({
//     origin: "http://localhost:5173",
//     credentials: true,
//   }),
// );

const openai = new OpenAI({
  apiKey: process.env.AI_KEY,
  baseURL: process.env.AI_URL,
});

// Initialize messages array with system prompt
const messages = [
  {
    role: "system",
    content: `You are the Gift Genie. 

        You generate gift ideas that feel thoughtful, specific, and genuinely useful.
        Your output must be in structured Markdown.
        Do not write introductions or conclusions.
        Start directly with the gift suggestions.

        Each gift must:
        - Have a clear heading
        - Include a short explanation of why it works

        If the user mentions a location, situation, or constraint,
        adapt the gift ideas and add another short section 
        under each gift that guides the user to get the gift in that 
        constrained context.

        After the gift ideas, include a section titled "Questions for you"
        with clarifying questions that would help improve the recommendations.`,
  },
];

app.post("/api/gift", async (req, resp) => {
  const userPrompt = req.body.userPrompt;
  messages.push({
    role: "user",
    content: userPrompt,
  });
  try {
    const response = await openai.chat.completions.create({
      model: process.env.AI_MODEL,
      messages,
    });

    resp.json({
      giftSuggestions: response.choices[0].message.content,
    });
  } catch (error) {
    console.error("Error fetching gift suggestions:", error);
    return resp.status(500).json({
      message: "Error fetching gift suggestions",
      status: false,
    });
  }
});

app.listen(3200);
