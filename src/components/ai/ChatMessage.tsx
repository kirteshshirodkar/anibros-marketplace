
"use client";

import { Bot, User } from "lucide-react";

import type {
  ChatMessage as ChatMessageType,
  AIRecommendedProduct,
} from "@/types/ai-chat";

import ProductRecommendation from "./ProductRecommendation";

interface ChatMessageProps {
  message: ChatMessageType;
  selectedSlugs: string[];
  onToggleCompare: (product: AIRecommendedProduct) => void;
  isSelectionDisabled: boolean;
}

export default function ChatMessage({
  message,
  selectedSlugs,
  onToggleCompare,
  isSelectionDisabled,
}: ChatMessageProps) {
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={`flex gap-2 ${
        isAssistant ? "justify-start" : "justify-end"
      }`}
    >
      {isAssistant && (
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Bot className="h-4 w-4" />
        </div>
      )}

      <div className="max-w-[85%] min-w-0 space-y-3">
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isAssistant
              ? "rounded-tl-sm bg-muted text-foreground"
              : "rounded-tr-sm bg-primary text-primary-foreground"
          }`}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>

        {isAssistant &&
          message.products &&
          message.products.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground">
                Recommended products
              </p>

              {message.products.map((product) => (
                <ProductRecommendation
                  key={product.slug}
                  product={product}
                  isSelected={selectedSlugs.includes(product.slug)}
                  onToggleCompare={onToggleCompare}
                  isSelectionDisabled={isSelectionDisabled}
                />
              ))}
            </div>
          )}
      </div>

      {!isAssistant && (
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
