"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";
import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App boundary error:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 space-y-6 shadow-md">
        <div className="w-16 h-16 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-700/60 flex items-center justify-center mx-auto text-2xl shadow-sm">
          <AlertTriangle className="w-7 h-7" strokeWidth={1.8} />
        </div>

        <div className="space-y-2">
          <h2 className="font-semibold text-2xl text-slate-800 dark:text-slate-100">
            Something went wrong
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            An unexpected error occurred while rendering this page.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="px-6 py-2.5 rounded-full lime-cta-btn text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 w-full sm:w-auto shadow-sm transition"
            type="button"
          >
            <RotateCw className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="px-6 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition w-full sm:w-auto text-center"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
