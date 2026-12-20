"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-context";
import { Header } from "@/components/header";
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function WritePageRedirect() {
  const router = useRouter();
  const { isAdmin, lastAuthError, loginAsAdmin } = useAuth();
  const [password, setPassword] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  useEffect(() => {
    if (isAdmin) {
      router.push("/dashboard");
    }
  }, [isAdmin, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const ok = await loginAsAdmin(password);
      if (ok) {
        setPassword("");
        router.push("/dashboard");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Header />
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full card-pastel-support rounded-2xl p-8 space-y-6 shadow-md text-center">
          <div className="w-16 h-16 rounded-3xl bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-700/60 flex items-center justify-center text-3xl mx-auto shadow-sm">
            <ShieldCheck className="w-8 h-8" strokeWidth={1.8} />
          </div>

          <div className="space-y-2">
            <h1 className="font-bold text-2xl text-slate-800 dark:text-slate-100">
              Admin Studio Protected
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Only authorized Admins can generate and publish blogs using ChatGPT, Claude, Gemini, Grok, Kimi, and DeepSeek. Readers have read-only access.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-mono text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <KeyRound className="w-3 h-3 text-lime-700 dark:text-lime-400" strokeWidth={2} />
                <span>ADMIN ACCESS SECRET KEY</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin secret key"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500 focus:ring-2 focus:ring-lime-100 dark:focus:ring-lime-900/40"
              />
            </div>

            {lastAuthError && (
              <p className="text-xs text-rose-500 font-mono">{lastAuthError}</p>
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

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <Link
              href="/"
              className="text-xs text-slate-600 dark:text-slate-400 hover:text-lime-700 dark:hover:text-lime-400 transition flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3 h-3" strokeWidth={2} />
              <span>Return to Public Reader Feed</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
