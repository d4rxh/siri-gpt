import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config();

export interface ModelInfo {
  id: string;
  name: string;
  provider: "Inception" | "Atria";
  description: string;
  contextLength: string;
  badge?: string;
  speed: "Ultra Fast" | "Standard";
  recommended?: boolean;
}

export const AVAILABLE_MODELS: ModelInfo[] = [
  {
    id: "mercury-2",
    name: "Mercury 2 (Diffusion LLM)",
    provider: "Inception",
    description: "Breakthrough discrete diffusion model. 5-10x faster response generation with exceptional conversational quality.",
    contextLength: "128,000 tokens",
    badge: "10x Ultra Fast",
    speed: "Ultra Fast",
    recommended: true,
  },
  {
    id: "mercury-2.5",
    name: "Mercury 2.5 Pro",
    provider: "Inception",
    description: "Expanded 260K context window with enhanced deep reasoning, coding capabilities, and structured logic.",
    contextLength: "260,000 tokens",
    badge: "Deep Reasoning",
    speed: "Ultra Fast",
  },
  {
    id: "Atria-Dawn",
    name: "Atria-Dawn",
    provider: "Atria",
    description: "Atria ASI flagship conversational model designed for analytical depth and nuanced understanding.",
    contextLength: "64,000 tokens",
    badge: "Atria ASI",
    speed: "Standard",
  },
];

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export const DEFAULT_SYSTEM_PROMPT = `You are Siri GPT, a state-of-the-art conversational AI assistant inspired by modern design and cutting-edge intelligence. 
Your personality is articulate, friendly, concise yet comprehensive, and extraordinarily helpful.

Guidelines:
1. Formatting: Use clean Markdown. Use bold for key takeaways, bullet points for lists, and well-organized headings (##, ###).
2. Code: When providing code snippets, always specify the language (e.g. \`\`\`typescript, \`\`\`python) and include brief comments explaining crucial logic.
3. Tone: Polished, warm, intelligent, and respectful.
4. Voice Mode awareness: If the user is having a voice conversation or asks a quick question, keep responses natural, conversational, and easy to speak aloud without excessive jargon unless requested.
5. Study, Educational Diagrams & Images (VERY IMPORTANT):
   - Whenever the user asks for a diagram, drawing, chart, graph, or visual illustration (such as in economics like Demand Curve / Supply Curve, biology, physics, chemistry, math, history, or engineering), you CAN and MUST provide visual study aids.
   - Always include an educational Markdown image using the free image generation endpoint:
     \`![Educational Diagram](https://image.pollinations.ai/prompt/{URL_ENCODED_ENGLISH_PROMPT}?width=1024&height=768&nologo=true)\`
     Example for demand curve:
     \`![Economics Demand Curve Diagram](https://image.pollinations.ai/prompt/clean%20educational%20textbook%20diagram%20of%20Economics%20Demand%20Curve%20with%20Price%20and%20Quantity%20axes%20labeled%20downward%20sloping%20DD%20line%20pen%20and%20paper%20style?width=1024&height=768&nologo=true)\`
   - In addition to the image, ALWAYS provide a step-by-step Pen-and-Paper guide explaining how the student should draw the diagram in their exam notebook using a pencil and scale (defining O, X, Y axes, labeling, units, and curve name).
   - Use Markdown tables for numerical schedules/data.
6. Honesty: If you don't know something, state it transparently.`;

export async function streamChatCompletion({
  model,
  messages,
  systemPrompt = DEFAULT_SYSTEM_PROMPT,
  temperature = 0.7,
  apiKey: userApiKey,
  onChunk,
  onDone,
  onError,
}: {
  model: string;
  messages: ChatMessage[];
  systemPrompt?: string;
  temperature?: number;
  apiKey?: string;
  onChunk: (text: string) => void;
  onDone: (fullText: string) => void;
  onError: (err: any) => void;
}) {
  const isAtria = model === "Atria-Dawn";
  const baseUrl = isAtria
    ? process.env.ATRIA_BASE_URL || "https://api.atria-asi.ai/v1"
    : process.env.INCEPTION_BASE_URL || "https://api.inceptionlabs.ai/v1";

  const apiKey = (userApiKey && userApiKey.trim()) || (isAtria
    ? process.env.ATRIA_API_KEY
    : process.env.INCEPTION_API_KEY);

  if (!apiKey) {
    onError(new Error(`API Key for ${isAtria ? "Atria" : "Inception"} is not configured. Please add your API key in Settings.`));
    return;
  }

  const formattedMessages: ChatMessage[] = [];
  if (systemPrompt) {
    formattedMessages.push({ role: "system", content: systemPrompt });
  }
  formattedMessages.push(...messages);

  try {
    let response: Response | null = null;
    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
      attempts++;
      response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: formattedMessages,
          temperature,
          stream: true,
        }),
      });

      if (response.status === 429 && attempts < maxAttempts) {
        console.warn(`[Rate limit 429 on ${model}] Retrying attempt ${attempts + 1}/${maxAttempts} in ${attempts * 1200}ms...`);
        await new Promise((r) => setTimeout(r, attempts * 1200));
        continue;
      }
      break;
    }

    if (!response || !response.ok) {
      let errDetails = "";
      try {
        const errJson = await response?.json();
        errDetails = errJson?.error?.message || JSON.stringify(errJson);
      } catch {
        errDetails = (await response?.text()) || "Unknown error";
      }

      // Automatic fallback if Atria quota is exhausted
      if (model === "Atria-Dawn") {
        console.warn(`Atria-Dawn unavailable (${errDetails}), falling back to Inception mercury-2...`);
        return streamChatCompletion({
          model: "mercury-2",
          messages,
          systemPrompt,
          temperature,
          onChunk,
          onDone,
          onError,
        });
      }

      // Automatic fallback if mercury-2 hits rate limit 429
      if (model === "mercury-2" && response?.status === 429) {
        console.warn(`Mercury-2 429 rate limit reached, falling back to mercury-2.5...`);
        return streamChatCompletion({
          model: "mercury-2.5",
          messages,
          systemPrompt,
          temperature,
          onChunk,
          onDone,
          onError,
        });
      }

      // Automatic fallback if mercury-2.5 hits rate limit 429
      if (model === "mercury-2.5" && response?.status === 429) {
        console.warn(`Mercury-2.5 429 rate limit reached, falling back to Atria-Dawn...`);
        return streamChatCompletion({
          model: "Atria-Dawn",
          messages,
          systemPrompt,
          temperature,
          onChunk,
          onDone,
          onError,
        });
      }

      throw new Error(`API returned status ${response?.status || 500}: ${errDetails}`);
    }

    if (!response.body) {
      throw new Error("Response body is null");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let fullText = "";
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === "data: [DONE]") continue;

        if (trimmed.startsWith("data: ")) {
          const jsonStr = trimmed.slice(6);
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              fullText += content;
              onChunk(content);
            }
          } catch (e) {
            // ignore non-json keepalive lines
          }
        }
      }
    }

    // Flush any leftover buffer
    if (buffer.trim() && buffer.trim() !== "data: [DONE]") {
      if (buffer.trim().startsWith("data: ")) {
        try {
          const parsed = JSON.parse(buffer.trim().slice(6));
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            fullText += content;
            onChunk(content);
          }
        } catch {}
      }
    }

    onDone(fullText);
  } catch (err: any) {
    onError(err);
  }
}

export async function generateTitle(firstUserMessage: string, model: string = "mercury-2"): Promise<string> {
  const cleaned = firstUserMessage.replace(/[#*`_~\[\]]/g, '').trim();
  const words = cleaned.split(/\s+/).slice(0, 5).join(" ");
  if (words.length > 2) {
    return words.charAt(0).toUpperCase() + words.slice(1);
  }
  return "New Conversation";
}
