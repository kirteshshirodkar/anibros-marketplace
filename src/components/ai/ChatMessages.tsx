
"use client";

import { Bot, Loader2 } from "lucide-react";

import type {
  ChatMessage as ChatMessageType,
  AIRecommendedProduct,
} from "@/types/ai-chat";

import ChatMessage from "./ChatMessage";

interface ChatMessagesProps {
  messages: ChatMessageType[];
  isLoading: boolean;
  selectedSlugs: string[];
  onToggleCompare: (product: AIRecommendedProduct) => void;
  isSelectionDisabled: boolean;
}

export default function ChatMessages({
  messages,
  isLoading,
  selectedSlugs,
  onToggleCompare,
  isSelectionDisabled,
}: ChatMessagesProps) {
  return (
    <div className="flex-1 space-y-4 overflow-y-auto p-4">
      {messages.map((message) => (
        <ChatMessage
          key={message.id}
          message={message}
          selectedSlugs={selectedSlugs}
          onToggleCompare={onToggleCompare}
          isSelectionDisabled={isSelectionDisabled}
        />
      ))}

      {isLoading && (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Bot className="h-4 w-4" />
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Finding the best products...
          </div>
        </div>
      )}
    </div>
  );
}
