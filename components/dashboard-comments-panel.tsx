"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, RefreshCw, Trash2 } from "lucide-react";
import { Comment03Icon } from "./icons/comment-icon";
import { useToast } from "./toast";

interface AdminCommentItem {
  id: string;
  slug: string;
  name: string;
  text: string;
  createdAt: string;
}

export function DashboardCommentsPanel() {
  const { showToast } = useToast();
  const [comments, setComments] = useState<AdminCommentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadComments = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/comments?all=true", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.comments)) {
        setComments(data.comments);
      }
    } catch {
      // ignore transient error
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, []);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const prev = comments;
    setComments((list) => list.filter((c) => c.id !== id));
    try {
      const res = await fetch(`/api/comments?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!res.ok) {
        setComments(prev);
        showToast("Could not delete comment.");
        return;
      }
      showToast("Comment deleted.");
    } catch {
      setComments(prev);
      showToast("Could not delete comment.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="card-pastel-support rounded-2xl p-6 sm:p-8 space-y-5 mt-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <Comment03Icon size={20} className="text-lime-700 dark:text-lime-400 shrink-0" />
          <h2 className="font-semibold text-lg text-slate-800 dark:text-slate-100 tracking-tight">
            Reader Comments ({comments.length})
          </h2>
        </div>

        <button
          type="button"
          onClick={loadComments}
          disabled={isLoading}
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-lime-400 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} strokeWidth={2} />
          <span>Refresh</span>
        </button>
      </div>

      {comments.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
          No reader comments yet.
        </p>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    {comment.name}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500 font-mono">
                    {comment.createdAt}
                  </span>
                  <Link
                    href={`/blog/${comment.slug}`}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-lime-700 dark:text-lime-400 hover:underline truncate max-w-[200px]"
                    title={comment.slug}
                  >
                    <span className="truncate">/{comment.slug}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={2} />
                  </Link>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                  {comment.text}
                </p>
              </div>

              <button
                type="button"
                disabled={deletingId === comment.id}
                onClick={() => handleDelete(comment.id)}
                className="self-end sm:self-start p-2 rounded-full border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 transition shrink-0 disabled:opacity-50"
                title="Delete comment"
                aria-label="Delete comment"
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
