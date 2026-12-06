
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";

interface PlanActionButtonProps {
  planType: "FREE" | "PRO";
}

export default function PlanActionButton({
  planType,
}: PlanActionButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleActivate() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/seller/subscription", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          planType,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update plan.");
      }

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleActivate}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#292923] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#454538] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 size={17} className="animate-spin" />
            Activating...
          </>
        ) : (
          <>
            <Sparkles size={17} />
            Activate Pro (Demo)
          </>
        )}
      </button>

      {error && (
        <p className="text-center text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
