import { AI_PROVIDERS, getProviderConfig } from "../../lib/ai-providers";

export interface AiChatParams {
  provider: string;
  model: string;
  endpoint?: string;
  apiKey?: string;
  prompt: string;
}

export interface AiTestParams {
  provider: string;
  endpoint?: string;
  model: string;
  key?: string;
}

function resolveChatCompletionsUrl(endpoint: string | undefined, defaultBase: string): string {
  let base = (endpoint && endpoint.trim().length > 0 ? endpoint.trim() : defaultBase).replace(/\/+$/, "");
  if (base.endsWith("/chat/completions")) {
    return base;
  }
  return `${base}/chat/completions`;
}

/**
 * Executes a prompt against the configured AI provider
 */
export async function executeAiChat(params: AiChatParams): Promise<string> {
  const { provider, model, prompt } = params;
  const config = getProviderConfig(provider);
  const endpoint = params.endpoint?.trim() || config.defaultEndpoint;
  const apiKey = params.apiKey?.trim() || "";

  console.log(`[AI Service] Executing prompt using ${provider} (${model}) at ${endpoint}...`);

  // 1. Ollama (Local)
  if (provider === "ollama") {
    try {
      const response = await fetch(`${endpoint.replace(/\/+$/, "")}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(60000),
        body: JSON.stringify({
          model: model || config.defaultModel,
          prompt,
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama returned HTTP ${response.status}: ${response.statusText}`);
      }

      const data = (await response.json()) as { response: string };
      return data.response;
    } catch (ollamaError) {
      console.warn("[AI Service] Ollama request failed:", ollamaError);
      return `Ollama is offline or unreachable. Ensure Ollama is running locally at ${endpoint} and model "${model}" is downloaded.\n\nOffline Mock Assistant: I received your request: "${prompt}". Please start Ollama to enable real AI suggestions.`;
    }
  }

  // 2. Google Gemini
  if (provider === "gemini") {
    if (!apiKey) {
      throw new Error("Google Gemini requires an API Key. Please add it in Settings > Local/Cloud LLM Setup.");
    }
    const geminiBase = endpoint.replace(/\/+$/, "");
    const targetModel = model || config.defaultModel;
    const url = `${geminiBase}/v1beta/models/${targetModel}:generateContent`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: AbortSignal.timeout(60000),
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: "You are an expert AI YouTube creator assistant for CreatorOS. Produce high-quality, practical, creative scripts, ideas, titles, and tags tailored for YouTube success." }]
        },
        contents: [{ parts: [{ text: prompt }] }]
      }),
    });

    if (!response.ok) {
      const err = await parseErrorResponse(response);
      throw new Error(`Gemini Error (${response.status}): ${err}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Gemini returned an empty response.");
    return text;
  }

  // 3. Anthropic Claude
  if (provider === "anthropic") {
    if (!apiKey) {
      throw new Error("Anthropic Claude requires an API Key. Please add it in Settings > Local/Cloud LLM Setup.");
    }
    const base = endpoint.replace(/\/messages\/?$/, "").replace(/\/+$/, "");
    const url = `${base}/messages`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      signal: AbortSignal.timeout(60000),
      body: JSON.stringify({
        model: model || config.defaultModel,
        max_tokens: 4096,
        system: "You are an expert AI YouTube creator assistant for CreatorOS. Produce high-quality, practical, creative scripts, ideas, titles, and tags tailored for YouTube success.",
        messages: [{ role: "user", content: prompt }]
      }),
    });

    if (!response.ok) {
      const err = await parseErrorResponse(response);
      throw new Error(`Anthropic Error (${response.status}): ${err}`);
    }

    const data = await response.json();
    const text = data?.content?.[0]?.text;
    if (!text) throw new Error("Anthropic returned an empty response.");
    return text;
  }

  // 4. OpenAI & OpenAI-compatible providers (OpenRouter, OpenCode, DeepSeek, Groq, Custom)
  const defaultBase = config.defaultEndpoint;
  const url = resolveChatCompletionsUrl(endpoint, defaultBase);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (apiKey) {
    headers["Authorization"] = `Bearer ${apiKey}`;
  }

  if (provider === "openrouter") {
    headers["HTTP-Referer"] = "https://creatoros.app";
    headers["X-Title"] = "CreatorOS";
  }

  const response = await fetch(url, {
    method: "POST",
    headers,
    signal: AbortSignal.timeout(60000),
    body: JSON.stringify({
      model: model || config.defaultModel,
      messages: [
        {
          role: "system",
          content: "You are an expert AI YouTube creator assistant for CreatorOS. Produce high-quality, practical, creative scripts, ideas, titles, and tags tailored for YouTube success."
        },
        { role: "user", content: prompt }
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await parseErrorResponse(response);
    throw new Error(`${config.name} Error (${response.status}): ${err}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content || data?.response || data?.text;
  if (!content) {
    throw new Error(`Received empty response from ${config.name}.`);
  }

  return content;
}

/**
 * Tests the connection to the specified AI provider and credentials
 */
export async function testAiConnection(params: AiTestParams): Promise<{ success: boolean; message: string }> {
  const { provider, model } = params;
  const config = getProviderConfig(provider);
  const endpoint = params.endpoint?.trim() || config.defaultEndpoint;
  const key = params.key?.trim() || "";

  console.log(`[AI Service] Testing connection for ${provider} at ${endpoint}...`);

  try {
    // 1. Ollama
    if (provider === "ollama") {
      const response = await fetch(`${endpoint.replace(/\/+$/, "")}/api/tags`, {
        signal: AbortSignal.timeout(10000),
      });
      if (response.ok) {
        const data = await response.json() as { models: Array<{ name: string }> };
        const modelNames = data.models?.map(m => m.name) || [];
        const requested = (model || config.defaultModel).toLowerCase();
        const hasModel = modelNames.some(name => {
          const lower = name.toLowerCase();
          return lower === requested || lower === `${requested}:latest`;
        });

        if (hasModel) {
          return { success: true, message: `Connected to Ollama! Model '${model || config.defaultModel}' is ready.` };
        } else {
          return { success: false, message: `Connected to Ollama, but model '${model || config.defaultModel}' is not installed. Available: ${modelNames.join(", ") || "none"}` };
        }
      }
      return { success: false, message: `Ollama returned HTTP ${response.status}: ${response.statusText}` };
    }

    // 2. OpenRouter
    if (provider === "openrouter") {
      if (!key) {
        return { success: false, message: "OpenRouter API Key is required (starts with sk-or-v1-...)." };
      }
      const openrouterBase = endpoint.replace(/\/+$/, "");
      const response = await fetch(`${openrouterBase}/auth/key`, {
        signal: AbortSignal.timeout(10000),
        headers: {
          "Authorization": `Bearer ${key}`,
          "HTTP-Referer": "https://creatoros.app",
          "X-Title": "CreatorOS"
        }
      });
      if (response.ok) {
        const data = await response.json();
        const label = data?.data?.label || "CreatorOS Key";
        const limit = data?.data?.limit != null ? `$${data.data.limit}` : "Unlimited";
        const usage = data?.data?.usage != null ? `$${Number(data.data.usage).toFixed(2)}` : "$0.00";
        return { success: true, message: `Connected to OpenRouter! Key: ${label} | Usage: ${usage} (Limit: ${limit})` };
      }
      const err = await parseErrorResponse(response);
      return { success: false, message: `OpenRouter authentication failed (${response.status}): ${err}` };
    }

    // 3. Google Gemini
    if (provider === "gemini") {
      if (!key) {
        return { success: false, message: "Google Gemini API Key is required." };
      }
      const geminiBase = endpoint.replace(/\/+$/, "");
      const response = await fetch(`${geminiBase}/v1beta/models`, {
        signal: AbortSignal.timeout(10000),
        headers: {
          "x-goog-api-key": key,
        },
      });
      if (response.ok) {
        return { success: true, message: "Connected to Google Gemini successfully! API key is verified." };
      }
      const err = await parseErrorResponse(response);
      return { success: false, message: `Gemini verification failed (${response.status}): ${err}` };
    }

    // 4. Anthropic
    if (provider === "anthropic") {
      if (!key) {
        return { success: false, message: "Anthropic Claude API Key is required." };
      }
      const anthropicBase = endpoint.replace(/\/messages\/?$/, "").replace(/\/+$/, "");
      const response = await fetch(`${anthropicBase}/messages`, {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: {
          "Content-Type": "application/json",
          "x-api-key": key,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: model || config.defaultModel,
          max_tokens: 5,
          messages: [{ role: "user", content: "Ping" }]
        })
      });
      if (response.ok || response.status === 200) {
        return { success: true, message: "Connected to Anthropic Claude successfully! API key is verified." };
      }
      const err = await parseErrorResponse(response);
      return { success: false, message: `Anthropic verification failed (${response.status}): ${err}` };
    }

    // 5. OpenAI, DeepSeek, Groq, OpenCode, Custom (OpenAI-compatible)
    const url = resolveChatCompletionsUrl(endpoint, config.defaultEndpoint);
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (key) {
      headers["Authorization"] = `Bearer ${key}`;
    }

    if (config.requiresKey && !key) {
      return { success: false, message: `API Key is required for ${config.name}.` };
    }

    // Quick test prompt
    const response = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers,
      body: JSON.stringify({
        model: model || config.defaultModel,
        messages: [{ role: "user", content: "Ping" }],
        max_tokens: 5,
      })
    });

    if (response.ok) {
      return { success: true, message: `Connected to ${config.name} successfully! Model '${model || config.defaultModel}' responded.` };
    }

    const err = await parseErrorResponse(response);
    return { success: false, message: `${config.name} replied with error (${response.status}): ${err}` };

  } catch (error) {
    return { success: false, message: `Connection failed: ${(error as Error).message}` };
  }
}

async function parseErrorResponse(response: Response): Promise<string> {
  try {
    const text = await response.text();
    try {
      const json = JSON.parse(text);
      if (json?.error?.message) return json.error.message;
      if (json?.message) return json.message;
      if (typeof json?.error === "string") return json.error;
    } catch {
      // not JSON
    }
    return text.slice(0, 150) || response.statusText;
  } catch {
    return response.statusText;
  }
}
