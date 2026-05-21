import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// JSON parser with sufficient limit for base64 audio/images
app.use(express.json({ limit: "50mb" }));

// Lazy initializer for GoogleGenAI client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API Routes

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 1. Generate token or status for Gemini Live (minimal mockup to satisfy path requirement)
app.get("/api/gemini-live-token", (req, res) => {
  res.json({
    status: "success",
    message: "Live API session is proxied securely via /api/ai/chat for stability in sandboxed environments",
    model: "gemini-3.1-flash-live-preview"
  });
});

// 2. Chat / Conversation API for Speaking Roleplay
app.post("/api/ai/chat", async (req, res) => {
  const { messages, systemInstruction } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array is required" });
  }

  try {
    const ai = getGeminiClient();
    
    // Prepare the contents history
    // Gemini SDK expects { role: 'user'|'model', parts: [{ text: '...' }] }
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: systemInstruction || "You are a friendly IELTS speaking companion.",
        temperature: 0.8,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Chat Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate conversation response" });
  }
});

// 3. Writing evaluation endpoint
app.post("/api/ai/writing/evaluate", async (req, res) => {
  const { essay, question, taskType } = req.body;
  
  if (!essay || !question) {
    return res.status(400).json({ error: "essay and question are required" });
  }

  try {
    const ai = getGeminiClient();
    
    const prompt = `
Please evaluate the following IELTS Writing response.
Task Type: ${taskType || "task2"}
Question / Prompt:
${question}

User's Submission:
${essay}

Evaluate strictly against the IELTS Band Descriptors (Task Response, Coherence/Cohesion, Lexical Resource, Grammatical Range/Accuracy). Be strict but fair, similar to a real examiner. Write all detailed explanations in English, and you may add key grammatical rule explanations in Chinese in brackets if necessary.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert, certified IELTS Writing Examiner. You must assess submissions and return a strictly structured JSON response.",
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "bandOverall",
            "criteria",
            "summary",
            "strengths",
            "priorityFixes",
            "sentenceCorrections",
            "mistakeTags"
          ],
          properties: {
            bandOverall: { type: Type.NUMBER, description: "Official overall IELTS band score, from 1.0 to 9.0" },
            criteria: {
              type: Type.OBJECT,
              required: ["taskResponse", "coherenceCohesion", "lexicalResource", "grammarRangeAccuracy"],
              properties: {
                taskResponse: {
                  type: Type.OBJECT,
                  required: ["band", "feedback"],
                  properties: { band: { type: Type.NUMBER }, feedback: { type: Type.STRING } }
                },
                coherenceCohesion: {
                  type: Type.OBJECT,
                  required: ["band", "feedback"],
                  properties: { band: { type: Type.NUMBER }, feedback: { type: Type.STRING } }
                },
                lexicalResource: {
                  type: Type.OBJECT,
                  required: ["band", "feedback"],
                  properties: { band: { type: Type.NUMBER }, feedback: { type: Type.STRING } }
                },
                grammarRangeAccuracy: {
                  type: Type.OBJECT,
                  required: ["band", "feedback"],
                  properties: { band: { type: Type.NUMBER }, feedback: { type: Type.STRING } }
                }
              }
            },
            summary: { type: Type.STRING, description: "Comprehensive overall evaluation of the essay." },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of key writing strengths observed."
            },
            priorityFixes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Immediate priority areas the user should improve."
            },
            sentenceCorrections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["original", "revised", "reason"],
                properties: {
                  original: { type: Type.STRING, description: "Detailed sentence written by user" },
                  revised: { type: Type.STRING, description: "Corrected or upgraded version of the sentence" },
                  reason: { type: Type.STRING, description: "Why the change was made, explain rules if needed (Chinese in brackets allowed)" }
                }
              }
            },
            mistakeTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of tags e.g. ['grammar', 'cohesion', 'word_choice']"
            }
          }
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Writing Evaluation Error:", error);
    res.status(500).json({ error: error.message || "Failed to process writing evaluation" });
  }
});

// 4. Speaking evaluation endpoint
app.post("/api/ai/speaking/evaluate", async (req, res) => {
  const { transcript, topic, mode } = req.body;
  
  if (!transcript) {
    return res.status(400).json({ error: "transcript is required" });
  }

  try {
    const ai = getGeminiClient();
    
    const prompt = `
Please evaluate the following IELTS Speaking practice session transcript.
Topic Studied: ${topic || "General Discussion"}
Session Mode: ${mode || "exam"}

Full Transcript:
${transcript}

Assess the user's speech strictly against IELTS Speaking Band Descriptors: Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, and Pronunciation. Ensure that corrections are helpful and precise.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert, certified IELTS Speaking Examiner. You must assess speech transcripts and return a strictly structured JSON response.",
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "bandEstimate",
            "criteria",
            "summary",
            "goodExpressions",
            "improvementExamples",
            "nextPracticeFocus",
            "mistakeTags"
          ],
          properties: {
            bandEstimate: { type: Type.NUMBER, description: "Overall estimate of IELTS Speaking band" },
            criteria: {
              type: Type.OBJECT,
              required: ["fluencyCoherence", "lexicalResource", "grammarRangeAccuracy", "pronunciation"],
              properties: {
                fluencyCoherence: {
                  type: Type.OBJECT,
                  required: ["band", "feedback"],
                  properties: { band: { type: Type.NUMBER }, feedback: { type: Type.STRING } }
                },
                lexicalResource: {
                  type: Type.OBJECT,
                  required: ["band", "feedback"],
                  properties: { band: { type: Type.NUMBER }, feedback: { type: Type.STRING } }
                },
                grammarRangeAccuracy: {
                  type: Type.OBJECT,
                  required: ["band", "feedback"],
                  properties: { band: { type: Type.NUMBER }, feedback: { type: Type.STRING } }
                },
                pronunciation: {
                  type: Type.OBJECT,
                  required: ["band", "feedback"],
                  properties: { band: { type: Type.NUMBER }, feedback: { type: Type.STRING } }
                }
              }
            },
            summary: { type: Type.STRING, description: "A high-level summary of the examinee's performance." },
            goodExpressions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of highly natural, advanced idioms, or vocabulary used correctly."
            },
            improvementExamples: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["said", "better", "reason"],
                properties: {
                  said: { type: Type.STRING, description: "What the student said" },
                  better: { type: Type.STRING, description: "A more natural, grammatical, or native alternative" },
                  reason: { type: Type.STRING, description: "Details on how to improve" }
                }
              }
            },
            nextPracticeFocus: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Specific skills or exercises they should prioritize next."
            },
            mistakeTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Tags e.g. ['fluency', 'pronunciation', 'grammar']"
            }
          }
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Speaking Evaluation Error:", error);
    res.status(500).json({ error: error.message || "Failed to process speaking evaluation" });
  }
});

// Post API routes, set up Vite middleware or production static folder routes.
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    // Dynamically import Vite to run HMR/dev server middleware
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Server running at http://localhost:${PORT}`);
  });
}

initServer().catch((err) => {
  console.error("Failed to start server:", err);
});
