import { fetch } from "expo/fetch";
import { Platform } from "react-native";

export const GEMINI_MODELS = [
  { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", description: "Fast & capable (built-in)" },
  { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", description: "Most powerful (built-in)" },
  { id: "gemini-3-flash-preview", name: "Gemini 3 Flash Preview", description: "Next-gen fast (built-in)" },
];

function getApiServerBaseUrl(): string {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const hostname = window.location.hostname;
    if (hostname.includes(".expo.kirk.replit.dev")) {
      const apiHost = hostname.replace(".expo.kirk.replit.dev", ".kirk.replit.dev");
      return `https://${apiHost}/api-server`;
    }
    if (hostname.includes(".kirk.replit.dev")) {
      return `https://${hostname}/api-server`;
    }
  }
  const domain = (typeof process !== "undefined" && process.env?.REPLIT_DEV_DOMAIN) || "";
  if (domain) return `https://${domain}/api-server`;
  return "/api-server";
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function sendMessageToGemini(params: {
  apiKey?: string;
  model: string;
  messages: ChatMessage[];
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  onStream?: (text: string) => void;
}): Promise<string> {
  const {
    apiKey,
    model,
    messages,
    systemPrompt,
    onStream,
  } = params;

  const builtInModels = ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-3-flash-preview", "gemini-3-pro-preview", "gemini-3.1-pro-preview"];
  const useBuiltIn = builtInModels.includes(model) || !apiKey;

  if (useBuiltIn) {
    return sendViaApiServer({ model, messages, systemPrompt, onStream });
  }

  return sendDirectToGemini({ apiKey, model, messages, systemPrompt, onStream });
}

async function sendViaApiServer(params: {
  model: string;
  messages: ChatMessage[];
  systemPrompt?: string;
  onStream?: (text: string) => void;
}): Promise<string> {
  const { model, messages, systemPrompt, onStream } = params;
  const baseUrl = getApiServerBaseUrl();
  const url = `${baseUrl}/api/ai/chat`;

  const body = JSON.stringify({
    model: GEMINI_MODELS.find((m) => m.id === model) ? model : "gemini-2.5-flash",
    messages,
    ...(systemPrompt ? { systemPrompt } : {}),
  });

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });

  if (!response.ok) {
    const errText = await response.text();
    let errMsg = `AI service error: ${response.status}`;
    try {
      const errJson = JSON.parse(errText);
      errMsg = errJson.error || errMsg;
    } catch {}
    throw new Error(errMsg);
  }

  if (!onStream) {
    const data = await response.json();
    return (data as { content?: string }).content || "";
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("Failed to get response stream");

  const decoder = new TextDecoder();
  let fullText = "";
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6).trim();
        try {
          const parsed = JSON.parse(data) as { content?: string; done?: boolean; error?: string };
          if (parsed.error) throw new Error(parsed.error);
          if (parsed.done) return fullText;
          if (parsed.content) {
            fullText += parsed.content;
            onStream(parsed.content);
          }
        } catch (e) {
          if (e instanceof SyntaxError) continue;
          throw e;
        }
      }
    }
  }

  return fullText;
}

interface LegacyGeminiMessage {
  role: "user" | "model";
  parts: { text: string }[];
}

async function sendDirectToGemini(params: {
  apiKey: string;
  model: string;
  messages: ChatMessage[];
  systemPrompt?: string;
  onStream?: (text: string) => void;
}): Promise<string> {
  const { apiKey, model, messages, systemPrompt, onStream } = params;

  const geminiMessages: LegacyGeminiMessage[] = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}`;

  const body: Record<string, unknown> = {
    contents: geminiMessages,
    generationConfig: { temperature: 0.7, maxOutputTokens: 8192, topP: 0.95 },
  };

  if (systemPrompt) {
    body.systemInstruction = { parts: [{ text: systemPrompt }] };
  }

  if (onStream) {
    const url = `${baseUrl}:streamGenerateContent?alt=sse&key=${apiKey}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text();
      let errMsg = `Gemini API error: ${response.status}`;
      try {
        const errJson = JSON.parse(errText);
        errMsg = errJson.error?.message || errMsg;
      } catch {}
      throw new Error(errMsg);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error("Failed to get response stream");

    const decoder = new TextDecoder();
    let fullText = "";
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data) as {
              candidates?: { content: { parts: { text: string }[] } }[];
            };
            const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              fullText += text;
              onStream(text);
            }
          } catch {}
        }
      }
    }

    return fullText;
  } else {
    const url = `${baseUrl}:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text();
      let errMsg = `Gemini API error: ${response.status}`;
      try {
        const errJson = JSON.parse(errText);
        errMsg = errJson.error?.message || errMsg;
      } catch {}
      throw new Error(errMsg);
    }

    const data = await response.json() as {
      candidates?: { content: { parts: { text: string }[] } }[];
      error?: { message: string };
    };

    if (data.error) throw new Error(data.error.message);
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }
}

export function convertMessagesToGemini(
  messages: { role: "user" | "assistant"; content: string }[]
): LegacyGeminiMessage[] {
  return messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
}

export async function testApiKey(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: "Hi" }] }],
          generationConfig: { maxOutputTokens: 10 },
        }),
      }
    );
    return response.ok;
  } catch {
    return false;
  }
}
