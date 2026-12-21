import React from "react";

export default function BlogPostLoading() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 w-full space-y-8 animate-pulse text-left">
        <div className="h-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full" />

        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="w-28 h-6 bg-lime-100 dark:bg-lime-950/60 rounded-full" />
            <div className="w-20 h-6 bg-slate-100 dark:bg-slate-800 rounded-full" />
          </div>
          <div className="w-4/5 h-12 bg-slate-200/80 dark:bg-slate-800 rounded-2xl" />
          <div className="aspect-video md:aspect-[31/16] w-full card-pastel-primary rounded-[2rem]" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-2">
          <div className="lg:col-span-3">
            <div className="h-80 card-pastel-support rounded-2xl" />
          </div>
          <div className="lg:col-span-9 space-y-5">
            <div className="h-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full" />
            <div className="h-28 card-pastel-primary rounded-2xl" />
            <div className="space-y-3">
              <div className="h-4 bg-slate-200/70 dark:bg-slate-800 rounded w-full" />
              <div className="h-4 bg-slate-200/70 dark:bg-slate-800 rounded w-11/12" />
              <div className="h-4 bg-slate-200/70 dark:bg-slate-800 rounded w-4/5" />
            </div>
            <div className="h-36 card-pastel-support rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
