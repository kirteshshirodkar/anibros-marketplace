import "server-only";

import type { AIProviderName, AIRequest, AIResponse } from "@/types/ai";

import {
  getAIProvider,
  getPrimaryProvider,
  getFallbackProvider,
  getProviderModel,
} from "./ai-provider";

import { logAIUsage } from "@/services/ai-usage.service";

export class AIProviderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AIProviderError";
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown AI provider error";
}

async function attemptProvider(
  providerName: AIProviderName,
  request: AIRequest,
): Promise<AIResponse> {
  const provider = getAIProvider(providerName);
  const startTime = Date.now();

  try {
    const response = await provider.generateResponse(request);

    await logAIUsage({
      provider: providerName,
      model: response.model,
      usage: response.usage,
      latencyMs: Date.now() - startTime,
      success: true,
    });

    return response;
  } catch (error) {
    const errorMessage = getErrorMessage(error);

    await logAIUsage({
      provider: providerName,
      model: getProviderModel(providerName),
      latencyMs: Date.now() - startTime,
      success: false,
      errorMessage,
    });

    throw error;
  }
}

export async function generateAIResponse(
  request: AIRequest,
): Promise<AIResponse> {
  const primary = getPrimaryProvider();
  const fallback = getFallbackProvider(primary);

  try {
    return await attemptProvider(primary, request);
  } catch (primaryError) {
    console.warn(`${primary} failed. Trying ${fallback}.`);
  }

  try {
    return await attemptProvider(fallback, request);
  } catch (fallbackError) {
    console.error(
      `${fallback} also failed. Both AI providers are unavailable.`,
    );

    throw new AIProviderError(
      "Our AI assistant is temporarily unavailable. Please try again later.",
    );
  }
}
