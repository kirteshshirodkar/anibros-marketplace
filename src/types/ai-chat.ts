export type ChatRole = "user" | "assistant";

export interface AIRecommendedProduct {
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

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: Date;
  products?: AIRecommendedProduct[];
}

export interface AIChatResponse {
  success: boolean;
  data?: {
    answer: string;
    provider: "GEMINI" | "GROQ";
    model: string;
    products: AIRecommendedProduct[];
  };
  message?: string;
}

export interface AICompareResponse {
  success: boolean;
  data?: {
    answer: string;
    products: {
      slug: string;
      name: string;
      price: string;
      stock: number;
    }[];
    provider: "GEMINI" | "GROQ";
    model: string;
  };
  message?: string;
}
