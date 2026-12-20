"use client";

import React, { useState } from "react";
import { Check, Loader2, Sparkles } from "lucide-react";
import { countTitleChars, isTitleInRange, TITLE_MAX_CHARS, TITLE_MIN_CHARS } from "@/lib/ai/title-utils";
import { AiResponse } from "@/lib/ai/types";

interface TitleLengthBadgeProps {
  title: string;
  topicContext?: string;
  onFitTitle: (fittedTitle: string) => void;
  onToast?: (msg: string) => void;
}

export function TitleLengthBadge({
  title,
  topicContext,
  onFitTitle,
  onToast,
}: TitleLengthBadgeProps) {
  const [isFitting, setIsFitting] = useState(false);
  const len = countTitleChars(title || "");
  const inRange = isTitleInRange(title || "");

  const handleAiFit = async () => {
    if (!title.trim()) return;
    setIsFitting(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "fit-title",
          title: title.trim(),
          topic: topicContext || title.trim(),
          provider: "gemini",
        }),
      });
      const data: AiResponse = await res.json();
      const fitted = data?.data?.inlineEdit?.updatedTitle || data?.data?.inlineEdit?.resultText;
      if (fitted) {
        onFitTitle(fitted);
        onToast?.(`Title adjusted to ${countTitleChars(fitted)} characters.`);
      }
    } catch {
      onToast?.("Could not fit title automatically.");
    } finally {
      setIsFitting(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${
          inRange
            ? "bg-emerald-50 text-emerald-800 border-emerald-300"
            : len > TITLE_MAX_CHARS
            ? "bg-rose-50 text-rose-700 border-rose-300"
            : "bg-amber-50 text-amber-800 border-amber-300"
        }`}
      >
        {inRange && <Check className="w-3 h-3" strokeWidth={2.2} />}
        <span>
          {len} / {TITLE_MIN_CHARS}–{TITLE_MAX_CHARS} chars
        </span>
      </span>

      <button
        type="button"
        disabled={isFitting || !title.trim()}
        onClick={handleAiFit}
        className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-slate-50 hover:bg-lime-100 border border-slate-200 hover:border-lime-400 text-slate-700 text-[11px] font-medium transition disabled:opacity-50"
      >
        {isFitting ? (
          <Loader2 className="w-3 h-3 animate-spin" strokeWidth={2} />
        ) : (
          <Sparkles className="w-3 h-3 text-lime-700" strokeWidth={2} />
        )}
        <span>1-Click AI Fit (50–60)</span>
      </button>
    </div>
  );
}
