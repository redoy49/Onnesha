import React from "react";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-pulse text-left">
        <div className="h-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div className="space-y-2">
            <div className="w-44 h-4 bg-lime-100 dark:bg-lime-950/60 rounded-full" />
            <div className="w-80 h-8 bg-slate-200/80 dark:bg-slate-800 rounded-xl" />
          </div>
          <div className="flex gap-3">
            <div className="w-28 h-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full" />
            <div className="w-28 h-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full" />
          </div>
        </div>

        <div className="flex gap-3">
          <div className="w-48 h-10 bg-lime-200/70 dark:bg-lime-900/50 rounded-full" />
          <div className="w-48 h-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full" />
        </div>

        <div className="card-pastel-support rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="h-20 card-pastel-primary rounded-2xl" />
          <div className="h-20 card-pastel-support rounded-2xl" />
          <div className="h-20 card-pastel-support rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
