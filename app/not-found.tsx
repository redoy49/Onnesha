import React from "react";
import Link from "next/link";
import { Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 text-center">
      <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 space-y-6 shadow-md">
        <div className="w-20 h-20 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-700/60 flex items-center justify-center mx-auto text-3xl shadow-sm">
          <Compass className="w-7 h-7" strokeWidth={1.8} />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono font-bold text-lime-800 dark:text-lime-400 uppercase tracking-widest">
            ERROR 404
          </span>
          <h1 className="hero-title font-semibold text-3xl sm:text-4xl text-slate-800 dark:text-slate-100">
            Dispatch Not Found
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-sm mx-auto">
            The article, route, or tech dispatch you are looking for has been relocated or does not exist.
          </p>
        </div>

        <div className="pt-4">
          <Link
            href="/"
            className="px-8 py-3 rounded-full lime-cta-btn text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 shadow-sm hover:scale-105 transition-all"
          >
            <Home className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Return to Homepage</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
