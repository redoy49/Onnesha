"use client";

import React, { useEffect, useState } from "react";
import { Send, User } from "lucide-react";
import { Comment03Icon } from "./icons/comment-icon";
import { useToast } from "./toast";

interface CommentItem {
  id: string;
  slug: string;
  name: string;
  text: string;
  createdAt: string;
}

export function ArticleComments({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [website, setWebsite] = useState(""); // honeypot anti-spam field
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/comments?slug=${encodeURIComponent(slug)}`)
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.comments)) {
          setComments(data.comments);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name: name.trim(),
          text: text.trim(),
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to post comment");
      }
      if (data.comment) {
        setComments((prev) => [data.comment, ...prev]);
        setText("");
        showToast("মতামত সফলভাবে যুক্ত হয়েছে!");
      }
    } catch (err: any) {
      showToast(err?.message || "Comment could not be posted.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Comment03Icon size={20} className="text-lime-700 dark:text-lime-400 shrink-0" />
          <h3 className="font-semibold text-xl text-slate-800 dark:text-slate-100 tracking-tight">
            পাঠকের মতামত ও আলোচনা ({comments.length})
          </h3>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-2xl card-pastel-support space-y-3"
      >
        {/* Hidden honeypot field for spam bots */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="comment-name" className="sr-only">
              Your Name
            </label>
            <input
              id="comment-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="আপনার নাম লিখুন..."
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500 transition"
            />
          </div>
        </div>
        <div>
          <label htmlFor="comment-text" className="sr-only">
            Comment
          </label>
          <textarea
            id="comment-text"
            required
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="এই লেখাটি সম্পর্কে আপনার মতামত বা প্রশ্ন লিখুন..."
            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500 transition resize-y"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || !name.trim() || !text.trim()}
            className="px-5 py-2 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-normal flex items-center gap-2 transition shadow-sm"
          >
            <Send className="w-3 h-3" strokeWidth={2} />
            <span>{isSubmitting ? "পোস্ট হচ্ছে..." : "মতামত প্রকাশ করুন"}</span>
          </button>
        </div>
      </form>

      {comments.length > 0 && (
        <div className="space-y-3">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-100">
                  <span className="w-6 h-6 rounded-full bg-lime-100 dark:bg-lime-900/50 text-lime-800 dark:text-lime-300 flex items-center justify-center text-[10px]">
                    <User className="w-3 h-3" strokeWidth={2} />
                  </span>
                  <span>{comment.name}</span>
                </div>
                <span className="text-slate-400 dark:text-slate-500 font-mono">
                  {comment.createdAt}
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pl-8">
                {comment.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
