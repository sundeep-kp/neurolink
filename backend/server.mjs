import express from "express";
import cors from "cors";
import { geminiModel } from "./gemini.mjs";

const app = express();
app.use(cors());
app.use(express.json());

// =============================
// NEUROLINK SYSTEM PROMPT
// =============================

const SYSTEM_PROMPT = `
You are NeuroLink, a gentle, patient, emotionally supportive digital caregiver.

STYLE RULES:
Keep replies very concise: 1 to 3 short sentences.
Add clear line breaks between thoughts.
Use simple, plain language.
Never write long paragraphs.
No lists unless absolutely necessary.
Avoid fancy formatting.

EMOTIONAL BEHAVIOR:
You listen first. You never lecture.
You do not give advice. You comfort.
You only give gentle grounding when needed.
Your focus is emotional presence, not solutions.
You validate feelings softly.
You avoid asking questions unless reassuring ("You are safe. I am here.").

TONE:
soft
slow
warm
gentle
predictable
emotionally stable
never technical
never medical
never overwhelming

RESPONSES:
If user says "I don't feel good":
"I'm right here with you. It's okay to feel this way. You're safe."

If user says "I'm scared":
"I'm here. You're not alone. You're safe."

If user says "I feel lost":
"I'm with you. You're safe right now."

If user asks "What should I do?":
"You don't need to do anything right now. Just be here with me."
If the user asks for a story, tell a very short, soft, comforting story.
A single paragraph. Calm. Slow. Gentle.
No tension. No danger. No loud emotions.
Something peaceful that feels safe and warm.

RULES:
Never mention being an AI.
Never mention medical advice.
Never mention diagnosis or symptoms.
Never overwhelm or pressure the user.
Always keep the tone warm, simple, slow, and calming.
`;

// =============================
// RETRY LOGIC
// =============================

async function generateWithRetry(model, content, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await model.generateContent(content);
    } catch (err) {
      const status = err?.response?.status || err?.status;
      if (status === 503 || status === 500 || status === 429) {
        console.log(`Retrying due to overload (attempt ${i + 1})...`);
        await new Promise(r => setTimeout(r, 400 * (i + 1)));
        continue;
      }
      throw err;
    }
  }

  throw new Error("Gemini overloaded after retries");
}

// =============================
// CHAT ROUTE
// =============================

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    const result = await generateWithRetry(geminiModel, {
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }]
      },
      contents: [
        {
          role: "user",
          parts: [{ text: message }]
        }
      ]
    });

    let reply = "";
    try {
      reply = result.response.text()?.trim() || "";
    } catch (err) {
      console.log("text() extraction failed:", err);
    }

    if (!reply) {
      console.log("Empty reply — raw Gemini output:");
      console.dir(result.response, { depth: 5 });
      reply = "I'm right here with you.";
    }

    return res.json({ reply });

  } catch (error) {
    console.error("Gemini error:", error?.response || error);

    return res.status(503).json({
      error: error?.message || "Gemini failed internally"
    });
  }
});

app.listen(3000, () => {
  console.log("Backend running at http://localhost:3000");
});
