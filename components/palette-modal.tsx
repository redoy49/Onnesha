"use client";

import React from "react";
import { Check, Lightbulb, X } from "lucide-react";
import { useTheme } from "./theme-context";
import { themePresets } from "@/lib/theme/config";

export function PaletteModal() {
  const { isPaletteModalOpen, closePaletteModal, currentTheme, setThemePreset } = useTheme();

  if (!isPaletteModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="card-pastel-support rounded-2xl max-w-2xl w-full p-6 space-y-6 shadow-2xl text-left">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-lime-400 flex items-center justify-center text-slate-800 font-medium shadow-sm">
              #
            </div>
            <div>
              <h2 className="font-semibold text-lg text-slate-800 dark:text-slate-100">
                Centralized Color System
              </h2>
              <p className="text-xs font-mono text-lime-800 dark:text-lime-400 font-medium">
                Current Accent: {currentTheme.primary.DEFAULT}
              </p>
            </div>
          </div>
          <button
            onClick={closePaletteModal}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 flex items-center justify-center transition"
            type="button"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Swatches Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div
            className="p-3 rounded-2xl text-slate-800 space-y-1 shadow-sm border border-slate-200 dark:border-slate-700"
            style={{ backgroundColor: currentTheme.primary.DEFAULT }}
          >
            <span className="block text-[10px] font-mono font-medium uppercase opacity-80">
              Primary Accent
            </span>
            <span className="block text-sm font-medium">{currentTheme.primary.DEFAULT}</span>
          </div>

          <div
            className="p-3 rounded-2xl text-slate-800 dark:text-slate-100 space-y-1 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
          >
            <span className="block text-[10px] font-mono font-medium uppercase opacity-80">
              Canvas Surface
            </span>
            <span className="block text-sm font-medium">#F8FAFC</span>
          </div>

          <div
            className="p-3 rounded-2xl text-slate-800 dark:text-slate-100 space-y-1 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm"
          >
            <span className="block text-[10px] font-mono font-medium uppercase opacity-80">
              Surface Card
            </span>
            <span className="block text-sm font-medium">#FFFFFF</span>
          </div>

          <div
            className="p-3 rounded-2xl text-slate-800 space-y-1 border border-slate-200 dark:border-slate-700"
            style={{
              background: `linear-gradient(135deg, ${currentTheme.primary.gradientStart} 0%, ${currentTheme.primary.gradientEnd} 100%)`,
            }}
          >
            <span className="block text-[10px] font-mono font-medium uppercase opacity-80">
              Soft Blend
            </span>
            <span className="block text-xs font-medium">Lime Palette</span>
          </div>
        </div>

        {/* Live Preset Switcher */}
        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700/80">
          <h4 className="text-xs font-mono text-slate-600 dark:text-slate-300 uppercase">
            Test Centralized Palette Presets (Updates Entire App):
          </h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries(themePresets).map(([key, preset]) => {
              const isSelected = currentTheme.primary.DEFAULT === preset.primary.DEFAULT;
              return (
                <button
                  key={key}
                  onClick={() => setThemePreset(key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 transition ${
                    isSelected
                      ? "bg-lime-400 text-slate-800 border-lime-500 shadow-sm font-medium"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-lime-400"
                  }`}
                  type="button"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: preset.primary.DEFAULT }}
                  />
                  <span>{preset.name}</span>
                  {isSelected && <Check className="w-3 h-3" strokeWidth={2.2} />}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" strokeWidth={2} />
            <span>
              <strong>Developer Note:</strong> Shared tokens are centralized in{" "}
              <code className="text-lime-800 dark:text-lime-400 font-mono font-medium">lib/theme/config.ts</code> and{" "}
              <code className="text-lime-800 dark:text-lime-400 font-mono font-medium">tailwind.config.ts</code>.
            </span>
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={closePaletteModal}
            className="px-6 py-2 rounded-full bg-lime-400 hover:bg-lime-500 text-slate-800 text-xs font-medium shadow-sm transition"
            type="button"
          >
            Close Specs
          </button>
        </div>
      </div>
    </div>
  );
}
