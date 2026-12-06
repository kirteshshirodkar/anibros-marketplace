"use client";

import { Bot, X } from "lucide-react";

interface ChatHeaderProps {
  onClose: () => void;
}

export default function ChatHeader({ onClose }: ChatHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b bg-primary px-4 py-3 text-primary-foreground">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-white/15 p-2">
          <Bot className="h-5 w-5" />
        </div>

        <div>
          <h3 className="text-sm font-semibold">Shopping Assistant</h3>
          <p className="text-xs text-primary-foreground/75">
            Ask me about our products
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close chatbot"
        className="rounded-full p-2 transition hover:bg-white/15"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}