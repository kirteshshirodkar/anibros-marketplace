
"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";

import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import ProductComparison from "./ProductComparison";

import type {
  ChatMessage,
  AIChatResponse,
  AICompareResponse,
  AIRecommendedProduct,
} from "@/types/ai-chat";

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isComparing, setIsComparing] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm your AI shopping assistant. Ask me about products, prices, availability, or recommendations.",
      createdAt: new Date(),
    },
  ]);

  const [selectedProducts, setSelectedProducts] = useState<
    AIRecommendedProduct[]
  >([]);

  function handleToggleCompare(product: AIRecommendedProduct) {
    setSelectedProducts((previous) => {
      const alreadySelected = previous.some(
        (item) => item.slug === product.slug,
      );

      if (alreadySelected) {
        return previous.filter((item) => item.slug !== product.slug);
      }

      if (previous.length >= 4) return previous;

      return [...previous, product];
    });
  }

  function handleRemoveProduct(slug: string) {
    setSelectedProducts((previous) =>
      previous.filter((product) => product.slug !== slug),
    );
  }

  function handleClearSelection() {
    setSelectedProducts([]);
  }

  async function handleSendMessage(question: string) {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isLoading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedQuestion,
      createdAt: new Date(),
    };

    setMessages((previous) => [...previous, userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: trimmedQuestion }),
      });

      const result: AIChatResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Unable to get a response.");
      }

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: result.data.answer,
        createdAt: new Date(),
        products: result.data.products ?? [],
      };

      setMessages((previous) => [...previous, assistantMessage]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
          createdAt: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCompareProducts() {
    if (selectedProducts.length < 2 || isComparing) return;

    setIsComparing(true);

    try {
      const response = await fetch("/api/ai/compare", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slugs: selectedProducts.map((product) => product.slug),
        }),
      });

      const result: AICompareResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Unable to compare the selected products.",
        );
      }

      const comparisonMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: result.data.answer,
        createdAt: new Date(),
      };

      setMessages((previous) => [...previous, comparisonMessage]);
      setSelectedProducts([]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Product comparison failed. Please try again.",
          createdAt: new Date(),
        },
      ]);
    } finally {
      setIsComparing(false);
    }
  }

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open AI shopping assistant"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:scale-105"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[600px] max-h-[calc(100dvh-48px)] w-[380px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl">
          <ChatHeader onClose={() => setIsOpen(false)} />

          <ChatMessages
            messages={messages}
            isLoading={isLoading}
            selectedSlugs={selectedProducts.map((product) => product.slug)}
            onToggleCompare={handleToggleCompare}
            isSelectionDisabled={selectedProducts.length >= 4}
          />

          <ProductComparison
            products={selectedProducts}
            onRemove={handleRemoveProduct}
            onClear={handleClearSelection}
            onCompare={handleCompareProducts}
            isComparing={isComparing}
          />

          <ChatInput
            onSend={handleSendMessage}
            isLoading={isLoading || isComparing}
          />

          <p className="border-t px-3 py-2 text-center text-xs text-muted-foreground">
            AI responses may occasionally be inaccurate.
          </p>
        </div>
      )}
    </>
  );
}
