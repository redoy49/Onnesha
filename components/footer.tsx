"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { DashboardHorizontalLineIcon } from "./icons/dashboard-icon";
import { useAuth } from "./auth-context";

export function Footer() {
  const { isAdmin } = useAuth();

  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800/70 py-10 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-2 text-left">
            <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden shadow-xs bg-white dark:bg-slate-800 shrink-0 flex items-center justify-center">
              <Image
                src="/onnesha_logo.png"
                alt="Onnesha Logo"
                width={56}
                height={56}
                className="w-full h-full object-contain scale-125"
              />
            </div>
            <div>
              <span className="font-medium text-lg sm:text-xl tracking-tight text-slate-800 dark:text-slate-100">
                ONNESHA
              </span>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono">
                AI &amp; Tech, Education, Islam &amp; Narsingdi
              </p>
            </div>
          </div>

          {/* Primary Footer Navigation */}
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6 text-xs text-slate-600 dark:text-slate-300">
            <Link href="/" className="hover:text-lime-700 dark:hover:text-lime-400 transition">
              Home
            </Link>
            <Link href="/about" className="hover:text-lime-700 dark:hover:text-lime-400 transition">
              About
            </Link>
            <Link href="/contact" className="hover:text-lime-700 dark:hover:text-lime-400 transition">
              Contact &amp; Sponsor
            </Link>
            <Link href="/privacy" className="hover:text-lime-700 dark:hover:text-lime-400 transition">
              Privacy Policy
            </Link>
            {isAdmin && (
              <Link href="/dashboard" className="text-lime-700 dark:text-lime-400 font-medium hover:underline transition flex items-center gap-1">
                <DashboardHorizontalLineIcon size={13} className="shrink-0" />
                <span>Admin Dashboard</span>
              </Link>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-6 border-t border-slate-200 dark:border-slate-800/70 gap-4">
          <p>© {new Date().getFullYear()} Onnesha. All rights reserved.</p>
          <p className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
            Bangla &amp; English Editorial Publication
          </p>
        </div>
      </div>
    </footer>
  );
}
