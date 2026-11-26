import { Router, Request, Response } from "express";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";
import { dbService, Conversation, Message } from "./db";
import { AVAILABLE_MODELS, streamChatCompletion, generateTitle, ChatMessage } from "./ai";
import { conductResearch, ResearchSource } from "./research";
import { generateDiagramSvg } from "./diagrams";

function detectDiagramTopic(msg: string): { topic: string; title: string } {
  const m = msg.toLowerCase();
  if (m.includes("equilibrium") || m.includes("ভারসাম্য") || (m.includes("demand") && m.includes("supply"))) {
    return { topic: "equilibrium", title: "Market Equilibrium (চাহিদা ও যোগানের ভারসাম্য)" };
  }
  if (m.includes("supply") || m.includes("যোগান")) {
    return { topic: "supply_curve", title: "Supply Curve (যোগান রেখা)" };
  }
  if (m.includes("demand") || m.includes("চাহিদা")) {
    return { topic: "demand_curve", title: "Demand Curve (চাহিদা রেখা)" };
  }
  if (m.includes("bar") || m.includes("gdp") || m.includes("growth") || m.includes("inflation") || m.includes("chart") || m.includes("তুলনা")) {
    return { topic: "bar_chart", title: "Comparison & Trends Chart" };
  }
  if (m.includes("parabola") || m.includes("projectile") || m.includes("quadratic")) {
    return { topic: "parabola", title: "Parabolic Trajectory (y = ax² + bx + c)" };
  }
  if (m.includes("bell") || m.includes("normal") || m.includes("gaussian") || m.includes("distribution")) {
    return { topic: "bell_curve", title: "Normal Distribution (Bell Curve)" };
  }
  if (m.includes("cost") || m.includes("ব্যয়") || m.includes("mc") || m.includes("atc")) {
    return { topic: "cost_curves", title: "Short-Run Cost Curves (MC & ATC)" };
  }
  if (m.includes("flow") || m.includes("pipeline") || m.includes("architecture") || m.includes("cycle")) {
    return { topic: "flowchart", title: "Process & System Flowchart" };
  }
  const clean = msg.replace(/[?!,.:;"'()\[\]{}]/g, " ").slice(0, 30).trim();
  return { topic: clean || "concept", title: clean || "Concept Diagram" };
}

export const apiRouter = Router();

// File upload setup
const upload = multer({
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB limit
  },
});

// Health check
apiRouter.get("/health", (req, res) => {
  res.json({
    status: "ok",
    app: "Siri GPT",
    timestamp: Date.now(),
    inceptionConfigured: Boolean(process.env.INCEPTION_API_KEY),
    atriaConfigured: Boolean(process.env.ATRIA_API_KEY),
  });
});

// Models
apiRouter.get("/models", (req, res) => {
  res.json({
    models: AVAILABLE_MODELS,
    defaultModel: process.env.DEFAULT_MODEL || "mercury-2",
  });
});

// Conversations List
apiRouter.get("/conversations", (req, res) => {
  try {
    const query = (req.query.q as string || "").toLowerCase().trim();
    let convs = dbService.listConversations();
    if (query) {
      convs = convs.filter(
        (c) =>
          c.title.toLowerCase().includes(query) ||
          (c.last_message && c.last_message.toLowerCase().includes(query))
      );
    }
    res.json(convs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create Conversation
apiRouter.post("/conversations", (req, res) => {
  try {
    const { title, model } = req.body;
    const id = uuidv4();
    const conv = dbService.createConversation(
      id,
      title || "New Chat",
      model || process.env.DEFAULT_MODEL || "mercury-2"
    );
    res.status(201).json(conv);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get Conversation
apiRouter.get("/conversations/:id", (req, res) => {
  try {
    const conv = dbService.getConversation(req.params.id);
    if (!conv) {
      return res.status(404).json({ error: "Conversation not found" });
    }
    res.json(conv);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update Conversation
apiRouter.patch("/conversations/:id", (req, res) => {
  try {
    const { title, pinned, model } = req.body;
    dbService.updateConversation(req.params.id, { title, pinned, model });
    const updated = dbService.getConversation(req.params.id);
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Conversation
apiRouter.delete("/conversations/:id", (req, res) => {
  try {
    dbService.deleteConversation(req.params.id);
    res.json({ success: true, id: req.params.id });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Clear All Conversations
apiRouter.delete("/conversations", (req, res) => {
  try {
    dbService.clearAllConversations();
    res.json({ success: true, message: "All conversations cleared" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Message feedback / rating
apiRouter.patch("/messages/:id", (req, res) => {
  try {
    const { rating, content } = req.body;
    dbService.updateMessage(req.params.id, { rating, content });
    res.json({ success: true, id: req.params.id, rating, content });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Educational & Scientific Diagram Serving Endpoint (Instant 0-2ms response)
apiRouter.get("/diagram", (req: Request, res: Response) => {
  try {
    const topic = String(req.query.topic || req.query.prompt || "concept").toLowerCase();
    const title = req.query.title ? String(req.query.title) : undefined;
    const svg = generateDiagramSvg({ topic, title });

    res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(svg);
  } catch (err: any) {
    res.status(500).send(
      `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="80"><text x="20" y="45" font-family="sans-serif">Error generating diagram</text></svg>`
    );
  }
});

// File upload endpoint
apiRouter.post("/upload", upload.array("files", 5), async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    const processedFiles = files.map((file) => {
      const isText =
        file.mimetype.startsWith("text/") ||
        file.originalname.match(/\.(txt|md|js|ts|jsx|tsx|json|html|css|py|java|c|cpp|rs|go|sh|sql)$/i);
      const isImage = file.mimetype.startsWith("image/");

      let textContent = "";
      let dataUrl = "";

      if (isText) {
        try {
          textContent = file.buffer.toString("utf-8");
        } catch {
          textContent = "[Binary text content]";
        }
      } else if (isImage) {
        dataUrl = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
      }

      return {
        id: uuidv4(),
        name: file.originalname,
        size: file.size,
        type: file.mimetype,
        isImage,
        isText,
        content: textContent,
        dataUrl,
      };
    });

    res.json({ files: processedFiles });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Chat Streaming Endpoint
apiRouter.post("/chat/stream", async (req: Request, res: Response) => {
  try {
    let {
      conversationId,
      message,
      model = "mercury-2",
      attachments = [],
      systemPrompt,
      temperature = 0.7,
      deepResearch = false,
      apiKey,
    } = req.body;

    const userApiKey = (apiKey && typeof apiKey === 'string' ? apiKey : undefined) || (req.headers['x-api-key'] as string) || undefined;

    if (!message && (!attachments || attachments.length === 0)) {
      return res.status(400).json({ error: "Message or attachment is required" });
    }

    // Ensure conversation exists or create one
    let conv = conversationId ? dbService.getConversation(conversationId) : null;
    let isNewConv = false;

    if (!conv) {
      conversationId = conversationId || uuidv4();
      const initialTitle = message.slice(0, 30).trim() || "New Chat";
      conv = dbService.createConversation(conversationId, initialTitle, model);
      isNewConv = true;
    }

    // Save user message
    const userMsgId = uuidv4();
    dbService.addMessage({
      id: userMsgId,
      conversation_id: conversationId,
      role: "user",
      content: message || "",
      attachments,
      model,
    });

    // Prepare message history
    const existingMessages = dbService.getConversation(conversationId)?.messages || [];
    const formattedHistory: ChatMessage[] = existingMessages.map((m) => {
      let content = m.content;
      // If message had attachments with text, inject into context
      if (m.attachments && Array.isArray(m.attachments)) {
        for (const att of m.attachments) {
          if (att.content) {
            content += `\n\n[Attached File: ${att.name}]\n\`\`\`\n${att.content}\n\`\`\``;
          }
        }
      }
      return {
        role: m.role as "user" | "assistant",
        content,
      };
    });

    // Setup SSE Headers
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });

    const assistantMsgId = uuidv4();
    let fullResponse = "";
    let researchSources: ResearchSource[] = [];

    // Send initial metadata
    res.write(
      `data: ${JSON.stringify({
        type: "start",
        conversationId,
        userMessageId: userMsgId,
        assistantMessageId: assistantMsgId,
        model,
      })}\n\n`
    );

    // Deep Research / Web Search Execution
    const shouldResearch =
      deepResearch ||
      /(research|search|khoj|news|latest|update|current|who is|what is|tell me about|explain|batao|analysis|2026)/i.test(message);

    if (shouldResearch) {
      try {
        res.write(
          `data: ${JSON.stringify({
            type: "research_step",
            step: `Searching web sources for "${message.slice(0, 35)}..."`,
          })}\n\n`
        );

        const research = await conductResearch(message, (step) => {
          if (!res.writableEnded) {
            res.write(
              `data: ${JSON.stringify({
                type: "research_step",
                step,
              })}\n\n`
            );
          }
        });

        researchSources = research.sources;

        if (researchSources.length > 0 && !res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({
              type: "research_sources",
              sources: researchSources,
            })}\n\n`
          );

          if (formattedHistory.length > 0) {
            formattedHistory[formattedHistory.length - 1].content += research.contextText;
          }
        }
      } catch (err) {
        console.error("Research execution error:", err);
      }
    }

    // Visual Diagram / Image Request Detection
    const isDiagramOrImageRequest =
      /(image|drawing|diagram|draw|chart|graph|chitra|chobi|ছবি|চিত্র|আঁকা|আঁকো|फोटो|तस्वीर|ডায়াগ্রাম|পেন এবং পেপার|pen and paper|drawing karna)/i.test(message);

    const detected = detectDiagramTopic(message);

    if (isDiagramOrImageRequest) {
      formattedHistory.push({
        role: "system",
        content: `IMPORTANT USER INSTRUCTION: The user wants an educational drawing, diagram, or graph for "${detected.title}". You MUST include a high-quality Markdown diagram image using: ![${detected.title}](/api/diagram?topic=${encodeURIComponent(detected.topic)}&title=${encodeURIComponent(detected.title)}) and explain it clearly step-by-step for study/exams!`,
      });
    }

    // Call streaming AI
    await streamChatCompletion({
      model,
      messages: formattedHistory,
      systemPrompt,
      temperature,
      apiKey: userApiKey,
      onChunk: (chunk: string) => {
        // Fast URL rewrite so client stream never hangs on slow external CDN
        const cleanedChunk = chunk.replace(
          /https:\/\/image\.pollinations\.ai\/prompt\/([^\s\)]+)/g,
          (_match, promptGroup) => {
            const promptTopic = decodeURIComponent(promptGroup || detected.topic);
            return `/api/diagram?topic=${encodeURIComponent(promptTopic)}`;
          }
        );
        fullResponse += cleanedChunk;
        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({
              type: "chunk",
              chunk: cleanedChunk,
            })}\n\n`
          );
        }
      },
      onDone: async (finalText: string) => {
        let responseToSave = finalText.replace(
          /https:\/\/image\.pollinations\.ai\/prompt\/([^\s\)]+)/g,
          (_match, promptGroup) => {
            const promptTopic = decodeURIComponent(promptGroup || detected.topic);
            return `/api/diagram?topic=${encodeURIComponent(promptTopic)}`;
          }
        );

        // If user asked for a diagram/image and model didn't output one, inject high-quality educational diagram
        if (
          isDiagramOrImageRequest &&
          !responseToSave.includes("![") &&
          !responseToSave.includes("<img")
        ) {
          const autoImgUrl = `/api/diagram?topic=${encodeURIComponent(detected.topic)}&title=${encodeURIComponent(detected.title)}`;
          const diagramAppendix = `\n\n### 🖼️ পরীক্ষার জন্য চিত্র (${detected.title}):\n![${detected.title}](${autoImgUrl})\n`;
          responseToSave += diagramAppendix;

          if (!res.writableEnded) {
            res.write(
              `data: ${JSON.stringify({
                type: "chunk",
                chunk: diagramAppendix,
              })}\n\n`
            );
          }
        }

        // Save assistant message to DB
        dbService.addMessage({
          id: assistantMsgId,
          conversation_id: conversationId,
          role: "assistant",
          content: responseToSave,
          research_sources: researchSources,
          model,
        });

        // Auto-generate title if this was a new conversation or first message
        if (isNewConv || existingMessages.length <= 2) {
          try {
            const newTitle = await generateTitle(message, model);
            if (newTitle) {
              dbService.updateConversation(conversationId, { title: newTitle });
              if (!res.writableEnded) {
                res.write(
                  `data: ${JSON.stringify({
                    type: "title_updated",
                    title: newTitle,
                  })}\n\n`
                );
              }
            }
          } catch {}
        }

        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({
              type: "done",
              messageId: assistantMsgId,
              fullText: responseToSave,
              researchSources,
            })}\n\n`
          );
          res.end();
        }
      },
      onError: (err: any) => {
        console.error("Stream error:", err);
        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({
              type: "error",
              error: err.message || "An error occurred while streaming response.",
            })}\n\n`
          );
          res.end();
        }
      },
    });

    // Handle client disconnect
    req.on("close", () => {
      // client stopped connection
    });
  } catch (err: any) {
    console.error("Chat route error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
});

// Settings
apiRouter.get("/settings", (req, res) => {
  try {
    const settings = dbService.getSettings();
    res.json(settings);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.post("/settings", (req, res) => {
  try {
    const body = req.body;
    for (const [key, val] of Object.entries(body)) {
      dbService.setSetting(key, val);
    }
    res.json({ success: true, settings: dbService.getSettings() });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Share conversation snapshot
apiRouter.post("/share", (req, res) => {
  try {
    const { conversationId } = req.body;
    const conv = dbService.getConversation(conversationId);
    if (!conv) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    const shareId = uuidv4().slice(0, 8);
    // In a production app, this can be saved to a shared_chats table
    dbService.setSetting(`share_${shareId}`, conv);

    res.json({
      success: true,
      shareId,
      url: `/share/${shareId}`,
      conversation: conv,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.get("/share/:id", (req, res) => {
  try {
    const settings = dbService.getSettings();
    const sharedData = settings[`share_${req.params.id}`];
    if (!sharedData) {
      return res.status(404).json({ error: "Shared link not found or expired" });
    }
    res.json(sharedData);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// ElevenLabs Realistic Voice / TTS Proxy
// ==========================================

apiRouter.get("/tts/voices", (req, res) => {
  const isConfigured = Boolean(process.env.ELEVENLABS_API_KEY);
  const activeVoiceId = process.env.ELEVENLABS_VOICE_ID || "EXAVITQu4vr4xnSDxMaL";

  res.json({
    configured: isConfigured,
    activeVoiceId,
    defaultModel: process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2",
    voices: [
      {
        id: "EXAVITQu4vr4xnSDxMaL",
        name: "Aditi / Sarah (Indian & Multilingual)",
        gender: "Female",
        accent: "Indian / Natural",
        description: "Realistic, expressive and warm female voice optimized for Indian English & Hindi",
        recommended: true,
      },
      {
        id: "pFZP5JQG7iQjIQuC4Bku",
        name: "Lily (Warm & Gentle)",
        gender: "Female",
        accent: "Warm Natural",
        description: "Calm, gentle conversational assistant tone",
      },
      {
        id: "Xb7hH8MSUJpSbSDYk0k2",
        name: "Alice (Confident & Modern)",
        gender: "Female",
        accent: "Global",
        description: "Clear and articulate modern voice",
      },
      {
        id: "cgSgspJ2msm6clMCkdW9",
        name: "Jessica (Bright & Friendly)",
        gender: "Female",
        accent: "Friendly",
        description: "Dynamic and expressive everyday assistant",
      },
    ],
  });
});

apiRouter.post("/tts", async (req, res) => {
  try {
    const { text, voiceId } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Missing or invalid 'text' field" });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ error: "ElevenLabs API key is not configured on server" });
    }

    // Clean markdown, links, and code blocks for spoken output
    const cleanText = text
      .replace(/```[\s\S]*?```/g, " [code snippet omitted] ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/[#*_~\[\]\(\)>]/g, "")
      .replace(/https?:\/\/\S+/g, "link")
      .replace(/\s+/g, " ")
      .trim();

    if (!cleanText) {
      return res.status(400).json({ error: "No speakable text found after formatting" });
    }

    // Truncate to reasonable speech chunk (max 1500 chars)
    const truncatedText = cleanText.length > 1500 ? cleanText.slice(0, 1500) + "..." : cleanText;
    const targetVoiceId = voiceId || process.env.ELEVENLABS_VOICE_ID || "EXAVITQu4vr4xnSDxMaL";
    const modelId = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${targetVoiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg",
      },
      body: JSON.stringify({
        text: truncatedText,
        model_id: modelId,
        voice_settings: {
          stability: 0.50,
          similarity_boost: 0.85,
          style: 0.15,
          use_speaker_boost: true,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`ElevenLabs TTS Error (${response.status}):`, errText);
      return res.status(response.status).json({
        error: `ElevenLabs error: ${response.statusText}`,
        details: errText,
      });
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", buffer.length.toString());
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.end(buffer);
  } catch (err: any) {
    console.error("TTS endpoint exception:", err);
    return res.status(500).json({ error: err.message || "Failed to generate speech" });
  }
});
