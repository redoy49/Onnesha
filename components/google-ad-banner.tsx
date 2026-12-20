"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";
import { FaGoogle } from "react-icons/fa6";

interface GoogleAdBannerProps {
  slotId?: string;
  format?: "vertical" | "rectangle";
  className?: string;
}

export function GoogleAdBanner({
  slotId = "demo-slot-300x600",
  format = "vertical",
  className = "",
}: GoogleAdBannerProps) {
  return (
    <aside className={`w-full ${className}`}>
      {/* Google Ads Container Wrapper */}
      <div className="card-pastel-support rounded-2xl p-3.5 space-y-2.5 transition-all">
        {/* Google Ads Badge & Attribution Header */}
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800/70 pb-1.5">
          <div className="flex items-center gap-1.5 font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-lime-500"></span>
            <span>Ad · Google</span>
          </div>
          <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer" title="AdChoices Information">
            <span>AdChoices</span>
            <Info className="w-3 h-3" strokeWidth={1.8} />
          </div>
        </div>

        {/* Light Editorial Display Card */}
        <div className="relative rounded-xl overflow-hidden card-pastel-primary text-slate-800 dark:text-slate-100 p-3.5 space-y-2.5">
          {/* Top Brand Pill & Size Indicator */}
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="px-2.5 py-0.5 rounded-full bg-lime-400 text-slate-800 font-semibold tracking-wider uppercase">
              Sponsored
            </span>
            <span className="text-slate-400 dark:text-slate-500">300 × 400</span>
          </div>

          {/* Visual Creative Graphic / Tech Badge */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-lime-100 dark:bg-lime-500/15 border border-lime-300 dark:border-lime-500/40 flex items-center justify-center text-lime-800 dark:text-lime-400 shrink-0">
                <FaGoogle className="text-sm" />
              </div>
              <h4 className="font-semibold text-sm leading-snug tracking-tight text-slate-800 dark:text-slate-100 font-serif">
                Cloud Hosting for Modern Web Apps
              </h4>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug font-sans">
              Deploy Next.js and Postgres apps with fast edge caching and zero-config previews.
            </p>
          </div>

          {/* Feature Bullets */}
          <div className="space-y-0.5 pt-1.5 border-t border-slate-200/80 dark:border-slate-700/80 text-[11px] font-mono text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-1.5">
              <span className="text-lime-700 dark:text-lime-400 font-semibold">✓</span>
              <span>99.99% Global Uptime</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-lime-700 dark:text-lime-400 font-semibold">✓</span>
              <span>1-Click Next.js Deploys</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-lime-700 dark:text-lime-400 font-semibold">✓</span>
              <span>Built-In Edge Cache</span>
            </div>
          </div>

          {/* Call-To-Action Button */}
          <a
            href="#sponsored"
            onClick={(e) => e.preventDefault()}
            className="w-full py-2 px-3 rounded-xl lime-cta-btn text-xs font-semibold font-mono tracking-wide shadow-sm flex items-center justify-center gap-1.5 transition hover:brightness-105"
          >
            <span>Explore Free Trial</span>
            <ArrowUpRight className="w-3 h-3" strokeWidth={2} />
          </a>

          {/* Micro Footer Notice */}
          <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 font-mono truncate">
            Trial Demo Ad • #{slotId}
          </p>
        </div>

        {/* Secondary Compact Notice Card (Narsingdi & Tech Sponsorship CTA) */}
        <Link
          href="/contact?type=sponsor"
          className="block p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/70 hover:border-lime-400 dark:hover:border-lime-500 text-left space-y-0.5 transition group"
        >
          <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 group-hover:text-lime-700 dark:group-hover:text-lime-400 flex items-center justify-between">
            <span>Advertise with Onnesha</span>
            <ArrowUpRight className="w-3 h-3 text-slate-400 group-hover:text-lime-600" strokeWidth={2} />
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono leading-snug">
            Sponsor Narsingdi local features, Tech &amp; Education banners.
          </p>
        </Link>
      </div>
    </aside>
  );
}

