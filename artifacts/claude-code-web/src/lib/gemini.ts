export const GEMINI_MODELS = [
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    description: "Fast & capable (built-in)",
  },
  {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    description: "Most powerful (built-in)",
  },
  {
    id: "gemini-3-flash-preview",
    name: "Gemini 3 Flash",
    description: "Next-gen fast (built-in)",
  },
] as const;

export type GeminiModelId = (typeof GEMINI_MODELS)[number]["id"];

function getApiServerBaseUrl(): string {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    // Replit deployment patterns
    if (hostname.match(/\.replit\.dev$/)) {
      return `https://${hostname}/api-server`;
    }
  }
  return "/api-server";
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface SendParams {
  apiKey?: string;
  model: string;
  messages: ChatMessage[];
  systemPrompt?: string;
  onStream?: (chunk: string) => void;
}

export async function sendMessageToGemini(
  params: SendParams,
): Promise<string> {
  const { apiKey, model, messages, systemPrompt, onStream } = params;

  const builtInModels: string[] = GEMINI_MODELS.map((m) => m.id);
  const useBuiltIn = builtInModels.includes(model) || !apiKey;

  if (useBuiltIn) {
    return sendViaApiServer({ model, messages, systemPrompt, onStream });
  }
  return sendDirectToGemini({
    apiKey: apiKey!,
    model,
    messages,
    systemPrompt,
    onStream,
  });
}

async function sendViaApiServer(params: {
  model: string;
  messages: ChatMessage[];
  systemPrompt?: string;
  onStream?: (chunk: string) => void;
}): Promise<string> {
  const { model, messages, systemPrompt, onStream } = params;
  const url = `${getApiServerBaseUrl()}/api/ai/chat`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: GEMINI_MODELS.find((m) => m.id === model)
        ? model
        : "gemini-2.5-flash",
      messages,
      ...(systemPrompt ? { systemPrompt } : {}),
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    let msg = `AI service error: ${response.status}`;
    try {
      const json = JSON.parse(text) as { error?: string };
      msg = json.error ?? msg;
    } catch {}
    throw new Error(msg);
  }

  if (!onStream) {
    const data = (await response.json()) as { content?: string };
    return data.content ?? "";
  }

  return readStream(response, onStream);
}

async function sendDirectToGemini(params: {
  apiKey: string;
  model: string;
  messages: ChatMessage[];
  systemPrompt?: string;
  onStream?: (chunk: string) => void;
}): Promise<string> {
  const { apiKey, model, messages, systemPrompt, onStream } = params;

  const geminiMessages = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const body: Record<string, unknown> = {
    contents: geminiMessages,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 8192,
      topP: 0.95,
    },
  };

  if (systemPrompt) {
    body.systemInstruction = { parts: [{ text: systemPrompt }] };
  }

  const base = `https://generativelanguage.googleapis.com/v1beta/models/${model}`;

  if (onStream) {
    const response = await fetch(
      `${base}:streamGenerateContent?alt=sse&key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );

    if (!response.ok) {
      const text = await response.text();
      let msg = `Gemini API error: ${response.status}`;
      try {
        const json = JSON.parse(text) as { error?: { message?: string } };
        msg = json.error?.message ?? msg;
      } catch {}
      throw new Error(msg);
    }

    return readGeminiStream(response, onStream);
  }

  const response = await fetch(`${base}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: { content: { parts: { text: string }[] } }[];
    error?: { message: string };
  };

  if (data.error) throw new Error(data.error.message);
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

async function readStream(
  response: Response,
  onStream: (chunk: string) => void,
): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let full = "";
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const raw = line.slice(6).trim();
      try {
        const parsed = JSON.parse(raw) as {
          content?: string;
          done?: boolean;
          error?: string;
        };
        if (parsed.error) throw new Error(parsed.error);
        if (parsed.done) return full;
        if (parsed.content) {
          full += parsed.content;
          onStream(parsed.content);
        }
      } catch (e) {
        if (e instanceof SyntaxError) continue;
        throw e;
      }
    }
  }

  return full;
}

async function readGeminiStream(
  response: Response,
  onStream: (chunk: string) => void,
): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let full = "";
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const raw = line.slice(6).trim();
      if (raw === "[DONE]") continue;
      try {
        const parsed = JSON.parse(raw) as {
          candidates?: { content: { parts: { text: string }[] } }[];
        };
        const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          full += text;
          onStream(text);
        }
      } catch {}
    }
  }

  return full;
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
      },
    );
    return response.ok;
  } catch {
    return false;
  }
}
