"use client";

import React, { useEffect, useState } from "react";
import { Mail, RefreshCw, Trash2 } from "lucide-react";
import { useToast } from "./toast";

interface AdminInquiryItem {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

export function DashboardInquiriesPanel() {
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState<AdminInquiryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadInquiries = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/inquiries", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.inquiries)) {
        setInquiries(data.inquiries);
      }
    } catch {
      // ignore transient error
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const prev = inquiries;
    setInquiries((list) => list.filter((item) => item.id !== id));
    try {
      const res = await fetch(`/api/inquiries?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!res.ok) {
        setInquiries(prev);
        showToast("Could not delete inquiry.");
        return;
      }
      showToast("Inquiry deleted.");
    } catch {
      setInquiries(prev);
      showToast("Could not delete inquiry.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="card-pastel-support rounded-2xl p-6 sm:p-8 space-y-5 mt-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <Mail className="w-5 h-5 text-lime-700 dark:text-lime-400" strokeWidth={1.8} />
          <h2 className="font-semibold text-lg text-slate-800 dark:text-slate-100 tracking-tight">
            Sponsor &amp; Contact Inquiries ({inquiries.length})
          </h2>
        </div>

        <button
          type="button"
          onClick={loadInquiries}
          disabled={isLoading}
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-lime-400 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} strokeWidth={2} />
          <span>Refresh</span>
        </button>
      </div>

      {inquiries.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
          No contact or sponsorship inquiries yet.
        </p>
      ) : (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    {inq.name}
                  </span>
                  <a
                    href={`mailto:${inq.email}`}
                    className="font-mono text-lime-700 dark:text-lime-400 hover:underline break-all"
                  >
                    {inq.email}
                  </a>
                  <span className="px-2 py-0.5 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300 border border-lime-300 dark:border-lime-700/60 text-[10px] font-medium">
                    {inq.topic}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500 font-mono">
                    {inq.createdAt}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words whitespace-pre-wrap">
                  {inq.message}
                </p>
              </div>

              <button
                type="button"
                disabled={deletingId === inq.id}
                onClick={() => handleDelete(inq.id)}
                className="self-end sm:self-start p-2 rounded-full border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 transition shrink-0 disabled:opacity-50"
                title="Delete inquiry"
                aria-label="Delete inquiry"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
