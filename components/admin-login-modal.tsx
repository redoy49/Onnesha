"use client";

import React, { useState } from "react";
import { useAuth } from "./auth-context";
import { ArrowRight, KeyRound, Lock, LogOut, Shield, Sparkles, X } from "lucide-react";
import Link from "next/link";

export function AdminLoginModal() {
  const { role, isAdmin, lastAuthError, loginAsAdmin, logout, isAdminModalOpen, closeAdminModal } = useAuth();
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAdminModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const success = await loginAsAdmin(password);
      if (success) {
        setPassword("");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="card-pastel-support rounded-2xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl text-left">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-lime-100 dark:bg-lime-900/40 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-700/70 flex items-center justify-center text-lg shadow-sm">
              <Shield className="w-5 h-5" strokeWidth={2} />
            </div>
            <div>
              <h2 className="font-semibold text-lg text-slate-800 dark:text-slate-100">
                Admin Portal Access
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                Current Role: <span className="font-bold text-lime-800 dark:text-lime-400 uppercase">{role}</span>
              </p>
            </div>
          </div>
          <button
            onClick={closeAdminModal}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 flex items-center justify-center transition"
            type="button"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {isAdmin ? (
          /* Already Admin View */
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-lime-50 dark:bg-lime-950/40 border border-lime-300 dark:border-lime-800/70 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-lime-800 dark:text-lime-300">
                <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse"></span>
                <span>AUTHENTICATED AS ADMIN</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                You have full access to generate, write, and publish blogs using ChatGPT, Claude, Gemini, Grok, Kimi, and DeepSeek.
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <Link
                href="/dashboard"
                onClick={closeAdminModal}
                className="w-full py-3 rounded-full bg-lime-400 hover:bg-lime-500 text-slate-800 text-xs font-semibold uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 transition"
              >
                <Sparkles className="w-4 h-4" strokeWidth={2} />
                <span>Go to AI Admin Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
              </Link>

              <button
                type="button"
                onClick={logout}
                className="w-full py-2.5 rounded-full border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Switch to Reader Mode (Read-Only)</span>
              </button>
            </div>
          </div>
        ) : (
          /* Reader Login View */
          <div className="space-y-5">
            <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/70 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80">
              <p className="font-semibold text-slate-800 dark:text-slate-100 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2} />
                <span>Protected Publishing Controls</span>
              </p>
              Only authorized Admins can generate and publish articles using the AI engines (ChatGPT, Claude, Gemini, Grok, Kimi, DeepSeek). Readers have read-only access.
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-600 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <KeyRound className="w-3 h-3 text-lime-700 dark:text-lime-400" strokeWidth={2} />
                  <span>ADMIN ACCESS SECRET KEY</span>
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin secret key"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500 focus:ring-2 focus:ring-lime-100 dark:focus:ring-lime-900/40"
                />
              </div>

              {lastAuthError && (
                <p className="text-xs text-rose-500 dark:text-rose-400 font-mono">{lastAuthError}</p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-bold uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 transition"
                >
                  <Lock className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>{isSubmitting ? "Verifying..." : "Authenticate Admin"}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
