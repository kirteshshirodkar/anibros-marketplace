
export type AIProviderName = "GEMINI" | "GROQ";

export type AIMessageRole = "system" | "user" | "assistant";

export interface AIMessage {
  role: AIMessageRole;
  content: string;
}

export interface AIRequest {
  messages: AIMessage[];
  systemInstruction?: string;
  temperature?: number;
}

export interface AIUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface AIResponse {
  content: string;
  provider: AIProviderName;
  model: string;
  usage: AIUsage;
}

export interface AIProvider {
  readonly name: AIProviderName;

  generateResponse(
    request: AIRequest,
  ): Promise<AIResponse>;
}

export interface AIProductContext {
  slug: string;
  name: string;
  description: string;
  price: string;
  stock: number;
  category: string;
  store: string;
  images: {
    url: string;
    alt: string | null;
  }[];
  variants: {
    name: string;
    value: string;
    price: string | null;
    stock: number;
  }[];
}