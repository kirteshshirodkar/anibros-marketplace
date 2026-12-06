
import "server-only";

import { GoogleGenAI } from "@google/genai";

import type {
  AIProvider,
  AIRequest,
  AIResponse,
} from "@/types/ai";

const model =
  process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

export const geminiProvider: AIProvider = {
  name: "GEMINI",

  async generateResponse(
    request: AIRequest,
  ): Promise<AIResponse> {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    const gemini = new GoogleGenAI({ apiKey });

    const systemMessages = request.messages
      .filter((message) => message.role === "system")
      .map((message) => message.content);

    const systemInstruction = [
      request.systemInstruction,
      ...systemMessages,
    ]
      .filter(Boolean)
      .join("\n\n");

    const contents = request.messages
      .filter((message) => message.role !== "system")
      .map((message) => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text: message.content }],
      }));

    const response = await gemini.models.generateContent({
      model,
      contents,
      config: {
        ...(systemInstruction && { systemInstruction }),
        ...(request.temperature !== undefined && {
          temperature: request.temperature,
        }),
      },
    });

    const content = response.text;

    if (!content) {
      throw new Error("Gemini returned an empty response");
    }

    return {
      content,
      provider: "GEMINI",
      model,
      usage: {
        promptTokens: response.usageMetadata?.promptTokenCount,
        completionTokens: response.usageMetadata?.candidatesTokenCount,
        totalTokens: response.usageMetadata?.totalTokenCount,
      },
    };
  },
};
