"use client";

import React from "react";
import { Bookmark, LayoutGrid, LayoutList } from "lucide-react";
import { CategoryFilter, LayoutMode } from "@/types/article";

interface CategoryPillsProps {
  currentCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  layoutMode: LayoutMode;
  onToggleLayout: (mode: LayoutMode) => void;
}

const CATEGORIES: { label: string; value: CategoryFilter; icon?: boolean }[] = [
  { label: "All Stories", value: "All" },
  { label: "AI & Tech", value: "AI & Tech" },
  { label: "Education", value: "Education" },
  { label: "Islam", value: "Islam" },
  { label: "Narsingdi", value: "Narsingdi" },
  { label: "Saved", value: "Saved", icon: true },
];

export function CategoryPills({
  currentCategory,
  onSelectCategory,
  layoutMode,
  onToggleLayout,
}: CategoryPillsProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800/70">
      {/* Category Scroll Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none whitespace-nowrap">
        {CATEGORIES.map((cat) => {
          const isActive = currentCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => onSelectCategory(cat.value)}
              className={`category-btn px-4 py-2 rounded-full text-xs whitespace-nowrap transition-all flex items-center gap-1.5 ${
                isActive
                  ? "bg-lime-400 text-slate-800 font-medium shadow-sm border border-lime-500"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 hover:border-lime-400 dark:hover:border-lime-400 hover:bg-lime-50/60 dark:hover:bg-slate-800 font-normal shadow-sm"
              }`}
              type="button"
            >
              {cat.icon && (
                <Bookmark
                  className={`w-3.5 h-3.5 ${isActive ? "text-slate-800 fill-slate-800" : "text-lime-700 dark:text-lime-400"}`}
                  strokeWidth={2}
                />
              )}
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Layout Toggle */}
      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">View:</span>
        <button
          onClick={() => onToggleLayout("list")}
          className={`p-2 rounded-full transition-all ${
            layoutMode === "list"
              ? "bg-lime-400 text-slate-800 shadow-sm"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 hover:text-slate-800 dark:hover:text-slate-100 hover:border-lime-400 dark:hover:border-lime-400 shadow-sm"
          }`}
          title="List View"
          type="button"
        >
          <LayoutList className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
        <button
          onClick={() => onToggleLayout("grid")}
          className={`p-2 rounded-full transition-all ${
            layoutMode === "grid"
              ? "bg-lime-400 text-slate-800 shadow-sm"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 hover:text-slate-800 dark:hover:text-slate-100 hover:border-lime-400 dark:hover:border-lime-400 shadow-sm"
          }`}
          title="Grid View"
          type="button"
        >
          <LayoutGrid className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
