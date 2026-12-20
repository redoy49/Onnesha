"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Megaphone } from "lucide-react";

interface GoogleAdBannerProps {
  slotId?: string;
  format?: "vertical" | "rectangle";
  className?: string;
}

export function GoogleAdBanner({
  slotId = "sponsor-slot",
  className = "",
}: GoogleAdBannerProps) {
  return (
    <aside className={`w-full ${className}`} data-sponsor-slot={slotId}>
      <div className="card-pastel-support rounded-2xl p-3.5 space-y-2.5 transition-all">
        {/* Honest Sponsorship Header (AdSense-policy safe) */}
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800/70 pb-1.5">
          <div className="flex items-center gap-1.5 font-medium tracking-wider uppercase text-slate-500 dark:text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-lime-500" />
            <span>Sponsorship</span>
          </div>
          <span className="text-[10px]">Direct Slot</span>
        </div>

        {/* Clean Partner / Sponsor Card */}
        <div className="relative rounded-xl overflow-hidden card-pastel-primary text-slate-800 dark:text-slate-100 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="px-2.5 py-0.5 rounded-full bg-lime-400 text-slate-800 font-medium tracking-wider uppercase">
              Available
            </span>
            <span className="text-slate-500 dark:text-slate-400">Sidebar</span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-lime-100 dark:bg-lime-500/15 border border-lime-300 dark:border-lime-500/40 flex items-center justify-center text-lime-800 dark:text-lime-400 shrink-0">
                <Megaphone className="w-4 h-4" strokeWidth={2} />
              </div>
              <h4 className="font-semibold text-sm leading-snug tracking-tight text-slate-800 dark:text-slate-100 font-serif">
                Advertise on Onnesha
              </h4>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug font-sans">
              Promote Narsingdi local businesses, tech products, or education programs to engaged Bangla &amp; English readers.
            </p>
          </div>

          <div className="space-y-0.5 pt-1.5 border-t border-slate-200/80 dark:border-slate-700/80 text-[11px] font-mono text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-1.5">
              <span className="text-lime-700 dark:text-lime-400 font-medium">✓</span>
              <span>Homepage &amp; Article Reach</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-lime-700 dark:text-lime-400 font-medium">✓</span>
              <span>Narsingdi &amp; Tech Audience</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-lime-700 dark:text-lime-400 font-medium">✓</span>
              <span>Direct Editorial Setup</span>
            </div>
          </div>

          <Link
            href="/contact?type=sponsor"
            className="w-full py-2 px-3 rounded-xl lime-cta-btn text-xs font-normal font-mono tracking-wide shadow-sm flex items-center justify-center gap-1.5 transition hover:brightness-105"
          >
            <span>Book This Slot</span>
            <ArrowUpRight className="w-3 h-3" strokeWidth={2} />
          </Link>
        </div>
      </div>
    </aside>
  );
}
