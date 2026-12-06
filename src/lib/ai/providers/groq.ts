
import "server-only";

import Groq from "groq-sdk";

import type {
  AIProvider,
  AIRequest,
  AIResponse,
} from "@/types/ai";

const model =
  process.env.GROQ_MODEL ?? "";

export const groqProvider: AIProvider = {
  name: "GROQ",

  async generateResponse(
    request: AIRequest,
  ): Promise<AIResponse> {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      throw new Error("GROQ_API_KEY is not configured");
    }

    if (!model) {
      throw new Error("GROQ_MODEL is not configured");
    }

    const groq = new Groq({ apiKey });

    const messages = [
      ...(request.systemInstruction
        ? [{
            role: "system" as const,
            content: request.systemInstruction,
          }]
        : []),

      ...request.messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
    ];

    const response = await groq.chat.completions.create({
      model,
      messages,
      ...(request.temperature !== undefined && {
        temperature: request.temperature,
      }),
    });

    const content = response.choices[0]?.message.content;

    if (!content || typeof content !== "string") {
      throw new Error("Groq returned an empty response");
    }

    return {
      content,
      provider: "GROQ",
      model,
      usage: {
        promptTokens: response.usage?.prompt_tokens,
        completionTokens: response.usage?.completion_tokens,
        totalTokens: response.usage?.total_tokens,
      },
    };
  },
};
