
import "server-only";

import type {
  AIProvider,
  AIProviderName,
} from "@/types/ai";

import { geminiProvider } from "./providers/gemini";
import { groqProvider } from "./providers/groq";

const providers: Record<AIProviderName, AIProvider> = {
  GEMINI: geminiProvider,
  GROQ: groqProvider,
};

export function getAIProvider(
  provider: AIProviderName,
): AIProvider {
  return providers[provider];
}

export function getPrimaryProvider(): AIProviderName {
  const configured = process.env.AI_PRIMARY_PROVIDER;

  if (!configured) return "GEMINI";

  if (configured !== "GEMINI" && configured !== "GROQ") {
    throw new Error("Invalid AI_PRIMARY_PROVIDER configuration");
  }

  return configured;
}

export function getFallbackProvider(
  primary: AIProviderName,
): AIProviderName {
  return primary === "GEMINI" ? "GROQ" : "GEMINI";
}

export function getProviderModel(
  provider: AIProviderName,
): string {
  return provider === "GEMINI"
    ? process.env.GEMINI_MODEL ?? "gemini-3.8-flash"
    : process.env.GROQ_MODEL ?? "openai/gpt-oss-120b";
}
