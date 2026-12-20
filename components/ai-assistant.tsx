"use client";

import React, { useState } from "react";
import { AlignLeft, ArrowRight, Info, Lightbulb, ListChecks, Loader2, Sparkles, Tags } from "lucide-react";
import { AiAction, AiResponse } from "@/lib/ai/types";
import { useToast } from "./toast";

interface AiAssistantProps {
  topic: string;
  category: string;
  draft: string;
  onApplyTitle: (title: string) => void;
  onApplySummary: (summary: string) => void;
  onApplyContent: (content: string) => void;
  onApplyTags: (tags: string[]) => void;
}

export function AiAssistant({
  topic,
  category,
  draft,
  onApplyTitle,
  onApplySummary,
  onApplyContent,
  onApplyTags,
}: AiAssistantProps) {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activeAction, setActiveAction] = useState<AiAction | null>(null);
  const [suggestedTitles, setSuggestedTitles] = useState<string[]>([]);
  const [aiMessage, setAiMessage] = useState<string>("");

  const runAiAction = async (action: AiAction) => {
    setIsLoading(true);
    setActiveAction(action);
    setAiMessage("");

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          topic: topic || draft.slice(0, 50),
          category,
          draft,
        }),
      });

      const data: AiResponse = await res.json();

      if (!data.success) {
        showToast(data.message || "AI action failed");
        return;
      }

      if (data.message) {
        setAiMessage(data.message);
      }

      if (action === "suggest-titles" && data.data.titles) {
        setSuggestedTitles(data.data.titles);
        showToast("Generated 4 title recommendations!");
      } else if (action === "generate-summary" && data.data.summary) {
        onApplySummary(data.data.summary);
        showToast("Summary applied to excerpt!");
      } else if (action === "improve-writing" && data.data.improvedContent) {
        onApplyContent(data.data.improvedContent);
        showToast("Polished draft applied!");
      } else if (action === "generate-outline" && data.data.outline) {
        const appended = draft ? `${draft}\n\n${data.data.outline}` : data.data.outline;
        onApplyContent(appended);
        showToast("Outline added to story content!");
      } else if (action === "generate-seo" && data.data.seo) {
        onApplyTags(data.data.seo.suggestedTags);
        if (!draft && data.data.seo.metaDescription) {
          onApplySummary(data.data.seo.metaDescription);
        }
        showToast("SEO tags generated and applied!");
      }
    } catch (err) {
      console.error("AI error:", err);
      showToast("Unable to reach AI service");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2} />
          <span className="text-xs font-mono font-medium text-lime-900 dark:text-lime-300 uppercase tracking-wider">
            AI Quick Assist
          </span>
        </div>
        {isLoading && (
          <span className="flex items-center gap-1.5 text-[10px] font-mono text-lime-700 dark:text-lime-400 animate-pulse">
            <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} /> Generating...
          </span>
        )}
      </div>

      {/* AI Action Buttons */}
      <div className="flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          disabled={isLoading}
          onClick={() => runAiAction("suggest-titles")}
          className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-lime-400 dark:hover:border-lime-500 text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-lime-50/60 dark:hover:bg-slate-800 transition flex items-center gap-1.5 disabled:opacity-50 text-[11px] shadow-sm"
        >
          <Lightbulb className="w-3 h-3 text-lime-700 dark:text-lime-400" strokeWidth={2} />
          <span>Suggest Titles</span>
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => runAiAction("generate-summary")}
          className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-lime-400 dark:hover:border-lime-500 text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-lime-50/60 dark:hover:bg-slate-800 transition flex items-center gap-1.5 disabled:opacity-50 text-[11px] shadow-sm"
        >
          <AlignLeft className="w-3 h-3 text-lime-700 dark:text-lime-400" strokeWidth={2} />
          <span>Auto Summary</span>
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => runAiAction("generate-outline")}
          className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-lime-400 dark:hover:border-lime-500 text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-lime-50/60 dark:hover:bg-slate-800 transition flex items-center gap-1.5 disabled:opacity-50 text-[11px] shadow-sm"
        >
          <ListChecks className="w-3 h-3 text-lime-700 dark:text-lime-400" strokeWidth={2} />
          <span>Draft Outline</span>
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => runAiAction("improve-writing")}
          className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-lime-400 dark:hover:border-lime-500 text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-lime-50/60 dark:hover:bg-slate-800 transition flex items-center gap-1.5 disabled:opacity-50 text-[11px] shadow-sm"
        >
          <Sparkles className="w-3 h-3 text-lime-700 dark:text-lime-400" strokeWidth={2} />
          <span>Polish Draft</span>
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => runAiAction("generate-seo")}
          className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-lime-400 dark:hover:border-lime-500 text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-lime-50/60 dark:hover:bg-slate-800 transition flex items-center gap-1.5 disabled:opacity-50 text-[11px] shadow-sm"
        >
          <Tags className="w-3 h-3 text-lime-700 dark:text-lime-400" strokeWidth={2} />
          <span>SEO & Tags</span>
        </button>
      </div>

      {/* Suggested Titles Dropdown/Pills */}
      {suggestedTitles.length > 0 && (
        <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700/80 text-left">
          <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400">Click any title to apply:</p>
          <div className="space-y-1">
            {suggestedTitles.map((t, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onApplyTitle(t);
                  setSuggestedTitles([]);
                  showToast("Title applied!");
                }}
                className="w-full text-left text-xs p-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-lime-50/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-lime-400 text-slate-800 dark:text-slate-100 hover:text-slate-800 dark:hover:text-slate-100 transition shadow-sm flex items-center gap-2"
              >
                <ArrowRight className="w-3 h-3 text-lime-700 dark:text-lime-400 shrink-0" strokeWidth={2} />
                <span>{t}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {aiMessage && (
        <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 pt-1 text-left flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400 shrink-0" strokeWidth={2} />
          <span>{aiMessage}</span>
        </p>
      )}
    </div>
  );
}
