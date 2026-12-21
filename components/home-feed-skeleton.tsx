import React from "react";

export function HomeFeedSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 w-full space-y-8 animate-pulse text-left">
      <div className="h-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/70 rounded-full max-w-7xl mx-auto" />

      <div className="space-y-4 pt-4">
        <div className="w-48 h-6 bg-lime-100 dark:bg-lime-500/20 rounded-full" />
        <div className="w-3/4 h-12 bg-slate-200/80 dark:bg-slate-800 rounded-2xl" />
        <div className="aspect-video md:aspect-[31/16] w-full card-pastel-primary rounded-[2.5rem]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-4">
        <div className="lg:col-span-3 space-y-6">
          <div className="h-64 card-pastel-support rounded-2xl" />
          <div className="h-44 card-pastel-primary rounded-2xl" />
        </div>
        <div className="lg:col-span-9 space-y-4">
          <div className="h-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/70 rounded-full w-2/3" />
          <div className="h-40 card-pastel-support rounded-2xl" />
          <div className="h-40 card-pastel-support rounded-2xl" />
          <div className="h-40 card-pastel-support rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
