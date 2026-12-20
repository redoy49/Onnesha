"use client";

import React from "react";
import { SlidersHorizontal } from "lucide-react";
import { FaDribbble, FaXTwitter, FaLinkedinIn, FaInstagram } from "react-icons/fa6";
import { useToast } from "./toast";

interface FilterSidebarProps {
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
}

const AVAILABLE_TAGS = [
  "AI",
  "Tech",
  "Education",
  "Islam",
  "Narsingdi",
];

export function FilterSidebar({ selectedTags, onToggleTag }: FilterSidebarProps) {
  const { showToast } = useToast();

  const handleSubscribe = () => {
    showToast("Subscribed to Weekly Onnesha Insights!");
  };

  return (
    <aside className="lg:col-span-3 space-y-8 text-left">
      {/* Quick Filters Widget */}
      <div className="card-pastel-support rounded-2xl p-6 space-y-5">
        <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <SlidersHorizontal className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2} /> Quick Filters
        </h3>

        <div className="space-y-3 text-xs" id="quickFilterList">
          {AVAILABLE_TAGS.map((tag) => {
            const isChecked = selectedTags.includes(tag);
            return (
              <label
                key={tag}
                className="flex items-center gap-3 text-slate-700 dark:text-slate-300 cursor-pointer hover:text-lime-700 dark:hover:text-lime-400 transition-colors"
              >
                <input
                  type="checkbox"
                  className="custom-checkbox"
                  checked={isChecked}
                  onChange={() => onToggleTag(tag)}
                />
                <span className="font-medium">{tag}</span>
              </label>
            );
          })}
        </div>

        {/* Follow Us Section */}
        <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800/70">
          <h4 className="font-semibold text-xs uppercase text-slate-500 dark:text-slate-400">
            Follow us on
          </h4>
          <div className="flex items-center gap-2.5">
            <a
              href="https://dribbble.com"
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-lime-400 dark:hover:bg-lime-400 hover:text-slate-800 dark:hover:text-slate-800 hover:border-lime-400 dark:hover:border-lime-400 transition-all shadow-sm"
              title="Dribbble"
            >
              <FaDribbble className="text-sm" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-lime-400 dark:hover:bg-lime-400 hover:text-slate-800 dark:hover:text-slate-800 hover:border-lime-400 dark:hover:border-lime-400 transition-all shadow-sm"
              title="X Social Network"
            >
              <FaXTwitter className="text-sm" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-lime-400 dark:hover:bg-lime-400 hover:text-slate-800 dark:hover:text-slate-800 hover:border-lime-400 dark:hover:border-lime-400 transition-all shadow-sm"
              title="LinkedIn"
            >
              <FaLinkedinIn className="text-sm" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-lime-400 dark:hover:bg-lime-400 hover:text-slate-800 dark:hover:text-slate-800 hover:border-lime-400 dark:hover:border-lime-400 transition-all shadow-sm"
              title="Instagram"
            >
              <FaInstagram className="text-sm" />
            </a>
          </div>
        </div>
      </div>

      {/* Gradient Spotlight Card */}
      <div className="rounded-2xl p-6 card-pastel-primary space-y-3">
        <span className="px-3 py-1 rounded-full bg-lime-400 text-slate-800 text-[10px] font-medium uppercase tracking-wider shadow-sm">
          DISPATCH DIGEST
        </span>
        <h4 className="font-semibold text-base text-slate-800 dark:text-slate-100">
          Get Weekly Onnesha Insights
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          AI &amp; Tech, Education, Islam, and Narsingdi dispatches straight to your inbox.
        </p>
        <button
          onClick={handleSubscribe}
          className="w-full py-2.5 rounded-full bg-lime-400 hover:bg-lime-500 text-slate-800 font-medium text-xs transition-all shadow-sm"
          type="button"
        >
          Subscribe Free
        </button>
      </div>
    </aside>
  );
}
