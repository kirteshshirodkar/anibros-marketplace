import "server-only";

import { searchProductCatalogue } from "@/services/ai-catalogue.service";
import { generateAIResponse } from "@/lib/ai/ai-fallback";
import { buildProductAssistantPrompt } from "@/lib/ai/ai-prompts";
import type { AIProductContext } from "@/types/ai";
export interface AskProductQuestionInput {
  question: string;
}

export interface AskProductQuestionResult {
  answer: string;
  provider: "GEMINI" | "GROQ";
  model: string;
  products: AIProductContext[];
}

export async function askProductQuestion(
  input: AskProductQuestionInput,
): Promise<AskProductQuestionResult> {
  const question = input.question.trim();

  if (!question) {
    throw new Error("Please provide a product question.");
  }

  if (question.length > 1000) {
    throw new Error("Product question must not exceed 1000 characters.");
  }

  // 1. Retrieve matching products from the database.
  const products = await searchProductCatalogue(question, 8);

  // 2. Build instructions using the retrieved catalogue.
  const systemInstruction = buildProductAssistantPrompt(products);

  // 3. Generate a response using the configured provider
  //    and automatically fall back to the secondary provider.
  const response = await generateAIResponse({
    systemInstruction,
    messages: [
      {
        role: "user",
        content: question,
      },
    ],
    temperature: 0.3,
  });

  return {
    answer: response.content,
    provider: response.provider,
    model: response.model,
    products,
  };
}
