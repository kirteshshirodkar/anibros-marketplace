
import "server-only";

import prisma from "@/lib/prisma";
import type { AIProviderName, AIUsage } from "@/types/ai";

interface LogAIUsageInput {
  provider: AIProviderName;
  model: string;
  usage?: AIUsage;
  latencyMs: number;
  success: boolean;
  errorMessage?: string;
}

function sanitizeError(error?: string): string | undefined {
  if (!error) return undefined;

  let message = error;

  for (const secret of [
    process.env.GEMINI_API_KEY,
    process.env.GROQ_API_KEY,
  ]) {
    if (secret) {
      message = message.replaceAll(secret, "[REDACTED]");
    }
  }

  return message.slice(0, 1000);
}

export async function logAIUsage(
  data: LogAIUsageInput,
): Promise<void> {
  try {
    await prisma.aIUsageLog.create({
      data: {
        provider: data.provider,
        model: data.model,
        requestCount: 1,
        promptTokens: data.usage?.promptTokens ?? null,
        completionTokens:
          data.usage?.completionTokens ?? null,
        latencyMs: Math.max(0, Math.round(data.latencyMs)),
        success: data.success,
        errorMessage: data.success
          ? null
          : sanitizeError(data.errorMessage),
      },
    });
  } catch (error) {
    // Logging failures should not break the AI response.
    console.error("Failed to save AI usage log:", error);
  }
}
