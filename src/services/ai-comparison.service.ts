
import "server-only";

import {
  getProductsForComparison,
} from "@/services/ai-catalogue.service";

import {
  buildProductComparisonPrompt,
} from "@/lib/ai/ai-prompts";

import {
  generateAIResponse,
} from "@/lib/ai/ai-fallback";

export interface CompareProductsInput {
  slugs: string[];
  question?: string;
}

export interface CompareProductsResult {
  answer: string;
  products: {
    slug: string;
    name: string;
    price: string;
    stock: number;
  }[];
  provider: "GEMINI" | "GROQ";
  model: string;
}

export async function compareProducts(
  input: CompareProductsInput,
): Promise<CompareProductsResult> {
  const slugs = [...new Set(input.slugs)];

  if (slugs.length < 2 || slugs.length > 4) {
    throw new Error("Please select between 2 and 4 different products.");
  }

  const products = await getProductsForComparison(slugs);

  if (products.length !== slugs.length) {
    const foundSlugs = new Set(products.map((product) => product.slug));

    const missingSlugs = slugs.filter(
      (slug) => !foundSlugs.has(slug),
    );

    throw new ProductComparisonNotFoundError(
      "Some selected products are unavailable or could not be found.",
      missingSlugs,
    );
  }

  const systemInstruction = buildProductComparisonPrompt(products);

  const question =
    input.question?.trim() ||
    "Compare these products and recommend the most suitable option based on their available information.";

  const response = await generateAIResponse({
    systemInstruction,
    messages: [
      {
        role: "user",
        content: question,
      },
    ],
    temperature: 0.2,
  });

  return {
    answer: response.content,

    products: products.map((product) => ({
      slug: product.slug,
      name: product.name,
      price: product.price,
      stock: product.stock,
    })),

    provider: response.provider,
    model: response.model,
  };
}

export class ProductComparisonNotFoundError extends Error {
  constructor(
    message: string,
    public readonly missingSlugs: string[],
  ) {
    super(message);
    this.name = "ProductComparisonNotFoundError";
  }
}
