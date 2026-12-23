export interface AiProviderConfig {
  id: string;
  name: string;
  category: "local" | "cloud" | "aggregator";
  defaultEndpoint: string;
  defaultModel: string;
  placeholderModel: string;
  requiresKey: boolean;
  keyPlaceholder: string;
  popularModels: string[];
  description: string;
}

export const AI_PROVIDERS: AiProviderConfig[] = [
  {
    id: "openrouter",
    name: "OpenRouter (300+ Unified Models)",
    category: "aggregator",
    defaultEndpoint: "https://openrouter.ai/api/v1",
    defaultModel: "deepseek/deepseek-chat",
    placeholderModel: "e.g. deepseek/deepseek-chat, anthropic/claude-3.5-sonnet",
    requiresKey: true,
    keyPlaceholder: "sk-or-v1-...",
    popularModels: [
      "deepseek/deepseek-chat",
      "meta-llama/llama-3.3-70b-instruct",
      "anthropic/claude-3.5-sonnet",
      "openai/gpt-4o-mini",
      "google/gemini-2.0-flash-exp:free",
    ],
    description: "Access 300+ AI models including DeepSeek, Claude, LLaMA, and GPT with a single unified API key."
  },
  {
    id: "opencode",
    name: "OpenCode / Custom (OpenAI Compatible)",
    category: "aggregator",
    defaultEndpoint: "https://opencode.ai/inference/v1",
    defaultModel: "opencode-agent",
    placeholderModel: "e.g. opencode-agent, deepseek-coder, mistral-7b",
    requiresKey: false,
    keyPlaceholder: "sk-... or token (optional for local servers)",
    popularModels: ["opencode-agent", "deepseek-coder", "llama-3.3-70b"],
    description: "Connect to OpenCode developer inference or custom local/remote OpenAI-compatible endpoints."
  },
  {
    id: "ollama",
    name: "Ollama (Local Offline LLM)",
    category: "local",
    defaultEndpoint: "http://127.0.0.1:11434",
    defaultModel: "llama3.2",
    placeholderModel: "e.g. llama3.2, mistral, deepseek-r1:8b",
    requiresKey: false,
    keyPlaceholder: "Not required for local Ollama",
    popularModels: ["llama3.2", "deepseek-r1:8b", "mistral", "qwen2.5:7b"],
    description: "Runs 100% locally on your machine. Maximum privacy, zero API costs, and works offline."
  },
  {
    id: "openai",
    name: "OpenAI (GPT API)",
    category: "cloud",
    defaultEndpoint: "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
    placeholderModel: "e.g. gpt-4o, gpt-4o-mini, o1",
    requiresKey: true,
    keyPlaceholder: "sk-proj-...",
    popularModels: ["gpt-4o-mini", "gpt-4o", "gpt-4-turbo", "o1-mini"],
    description: "Official OpenAI cloud models with high reasoning and structured creative generation."
  },
  {
    id: "deepseek",
    name: "DeepSeek API",
    category: "cloud",
    defaultEndpoint: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
    placeholderModel: "e.g. deepseek-chat, deepseek-reasoner",
    requiresKey: true,
    keyPlaceholder: "sk-...",
    popularModels: ["deepseek-chat", "deepseek-reasoner"],
    description: "State-of-the-art reasoning and content writing at ultra-affordable API rates."
  },
  {
    id: "groq",
    name: "Groq (Ultra-Fast Inference)",
    category: "cloud",
    defaultEndpoint: "https://api.groq.com/openai/v1",
    defaultModel: "llama-3.3-70b-versatile",
    placeholderModel: "e.g. llama-3.3-70b-versatile, llama-3.1-8b-instant",
    requiresKey: true,
    keyPlaceholder: "gsk_...",
    popularModels: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"],
    description: "Ultra-fast LPU inference engine with near-instant tokens per second."
  },
  {
    id: "anthropic",
    name: "Anthropic Claude",
    category: "cloud",
    defaultEndpoint: "https://api.anthropic.com/v1",
    defaultModel: "claude-3-5-sonnet-20241022",
    placeholderModel: "e.g. claude-3-5-sonnet-20241022, claude-3-5-haiku-20241022",
    requiresKey: true,
    keyPlaceholder: "sk-ant-...",
    popularModels: ["claude-3-5-sonnet-20241022", "claude-3-5-haiku-20241022"],
    description: "Nuanced storytelling, script generation, and creative voice matching."
  },
  {
    id: "gemini",
    name: "Google Gemini",
    category: "cloud",
    defaultEndpoint: "https://generativelanguage.googleapis.com",
    defaultModel: "gemini-1.5-flash",
    placeholderModel: "e.g. gemini-1.5-flash, gemini-1.5-pro, gemini-2.0-flash-exp",
    requiresKey: true,
    keyPlaceholder: "AIzaSy...",
    popularModels: ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-2.0-flash-exp"],
    description: "Massive context window, multi-modal capabilities, and Google intelligence."
  }
];

export function getProviderConfig(providerId?: string): AiProviderConfig {
  return AI_PROVIDERS.find(p => p.id === providerId) || AI_PROVIDERS[0];
}
