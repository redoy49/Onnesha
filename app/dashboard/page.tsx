"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ExternalLink,
  Eye,
  FilePenLine,
  Globe,
  ListChecks,
  Loader2,
  LogOut,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  SquarePen,
  Star,
  Trash2,
  Zap,
} from "lucide-react";
import { useAuth } from "@/components/auth-context";
import { useToast } from "@/components/toast";
import { Header } from "@/components/header";
import { AutomationConfig, AutomationLog } from "@/lib/ai/automation-config";
import { AI_ENGINES, AiProviderKey } from "@/lib/ai/types";
import { countTitleChars, isTitleInRange } from "@/lib/ai/title-utils";
import { Article } from "@/types/article";
import { initialArticles } from "@/lib/data/articles";
import { NextPostCountdown } from "@/components/next-post-countdown";
import { ArticleEditorModal } from "@/components/article-editor-modal";
import { DashboardCommentsPanel } from "@/components/dashboard-comments-panel";
import { DashboardInquiriesPanel } from "@/components/dashboard-inquiries-panel";

type ActiveTab = "articles" | "automation";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { isAdmin, lastAuthError, loginAsAdmin, logout } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<ActiveTab>("articles");
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [articleFilter, setArticleFilter] = useState<"all" | "published" | "draft">("all");
  const [isPublishingDraftId, setIsPublishingDraftId] = useState<number | string | null>(null);

  // Automation Agent States
  const [automationConfig, setAutomationConfig] = useState<AutomationConfig | null>(null);
  const [automationLogs, setAutomationLogs] = useState<AutomationLog[]>([]);
  const [isRunningAutomation, setIsRunningAutomation] = useState(false);
  const [automationRunStatus, setAutomationRunStatus] = useState("");
  const [automationProgressStep, setAutomationProgressStep] = useState<number>(0);
  const [automationElapsedSec, setAutomationElapsedSec] = useState<number>(0);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const isTogglingSchedulerRef = useRef(false);
  const [customTestTopic, setCustomTestTopic] = useState("২০২৬ সালে সেরা ৫টি প্রোগ্রামিং ল্যাঙ্গুয়েজ ও প্রডাকশন আর্কিটেকচার");
  const [testAsDraft] = useState(true);
  const [selectedEngine, setSelectedEngine] = useState<AiProviderKey>("gemini");
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [lastBrainDecision, setLastBrainDecision] = useState<{
    title: string;
    angle?: string;
    reasoning?: string;
  } | null>(null);

  // Admin login password field if not authenticated
  const [authPasswordInput, setAuthPasswordInput] = useState("");

  const loadArticles = async () => {
    try {
      const res = await fetch("/api/articles", { credentials: "same-origin", cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.articles)) {
          setArticles(data.articles);
          localStorage.setItem("onnesha-articles", JSON.stringify(data.articles));
          return;
        }
      }
    } catch (err) {
      console.warn("Could not fetch /api/articles, using local cache:", err);
    }

    const saved = localStorage.getItem("onnesha-articles");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setArticles(parsed);
        }
      } catch {}
    }
  };

  const loadAutomationData = async () => {
    try {
      const res = await fetch("/api/cron/config", { credentials: "same-origin", cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.config) {
          setAutomationConfig(data.config);
          if (data.config.preferredEngine) {
            setSelectedEngine(data.config.preferredEngine);
          }
        }
        if (Array.isArray(data.logs)) setAutomationLogs(data.logs);
      }
    } catch (err) {
      console.warn("Could not load automation config:", err);
    }
  };

  useEffect(() => {
    if (!isAdmin) return;
    loadArticles();
    loadAutomationData();
  }, [isAdmin]);

  const saveArticles = async (updated: Article[]) => {
    setArticles(updated);
    try {
      localStorage.setItem("onnesha-articles", JSON.stringify(updated));
    } catch {}

    try {
      const res = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ articles: updated }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        showToast(errData?.error || `Failed to sync articles (HTTP ${res.status}).`);
      }
    } catch (err) {
      console.warn("Failed to sync articles with server:", err);
      showToast("Failed to sync articles with server.");
    }
  };

  const handlePublishDraft = async (id: number | string) => {
    setIsPublishingDraftId(id);
    try {
      const res = await fetch("/api/articles/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({ id }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to publish draft");
      }

      setArticles((prev) => {
        const updated = prev.map((a) =>
          a.id === id ? { ...a, status: "published" as const } : a
        );
        try {
          localStorage.setItem("onnesha-articles", JSON.stringify(updated));
        } catch {}
        return updated;
      });
      showToast("Draft successfully published live to the Onnesha feed!");
    } catch (err: any) {
      showToast(`Error publishing draft: ${err.message || String(err)}`);
    } finally {
      setIsPublishingDraftId(null);
    }
  };

  const handleToggleFeatured = (id: number | string) => {
    const updated = articles.map((a) => ({
      ...a,
      featured: a.id === id ? !a.featured : false,
    }));
    saveArticles(updated);
    showToast("Hero featured article updated!");
  };

  const handleDeleteArticle = async (id: number | string) => {
    if (!confirm("Are you sure you want to delete this dispatch?")) return;
    const strId = String(id);
    const previous = articles;
    const updated = articles.filter((a) => String(a.id) !== strId && a.slug !== strId);
    setArticles(updated);
    try {
      localStorage.setItem("onnesha-articles", JSON.stringify(updated));
    } catch {}

    try {
      const res = await fetch(`/api/articles?id=${encodeURIComponent(strId)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (res.ok) {
        showToast("Dispatch deleted permanently.");
      } else {
        setArticles(previous);
        try {
          localStorage.setItem("onnesha-articles", JSON.stringify(previous));
        } catch {}
        const data = await res.json().catch(() => ({}));
        showToast(`Deletion issue: ${data.error || "Could not remove from database"}`);
      }
    } catch (err) {
      setArticles(previous);
      try {
        localStorage.setItem("onnesha-articles", JSON.stringify(previous));
      } catch {}
      console.error("Failed to delete article from database:", err);
      showToast("Error deleting article from database.");
    }
  };

  const handleClearAllArticles = async () => {
    if (!confirm("Are you sure you want to delete ALL articles? This gives you a completely clean blog.")) return;
    const previous = articles;
    setArticles([]);
    try {
      localStorage.setItem("onnesha-articles", JSON.stringify([]));
    } catch {}

    try {
      const res = await fetch("/api/articles", {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (res.ok) {
        showToast("All articles cleared permanently.");
      } else {
        setArticles(previous);
        try {
          localStorage.setItem("onnesha-articles", JSON.stringify(previous));
        } catch {}
        const data = await res.json().catch(() => ({}));
        showToast(data.error || `Failed to clear articles (HTTP ${res.status}).`);
      }
    } catch (err) {
      setArticles(previous);
      try {
        localStorage.setItem("onnesha-articles", JSON.stringify(previous));
      } catch {}
      console.error("Failed to clear articles:", err);
      showToast("Error clearing articles from database.");
    }
  };

  const handleClearDrafts = async () => {
    if (!confirm("Are you sure you want to delete all drafts?")) return;
    const previous = articles;
    const updated = articles.filter((a) => a.status !== "draft");
    setArticles(updated);
    try {
      localStorage.setItem("onnesha-articles", JSON.stringify(updated));
    } catch {}

    try {
      const res = await fetch("/api/articles?status=draft", {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (res.ok) {
        showToast("All drafts removed permanently.");
      } else {
        setArticles(previous);
        try {
          localStorage.setItem("onnesha-articles", JSON.stringify(previous));
        } catch {}
        const data = await res.json().catch(() => ({}));
        showToast(data.error || `Failed to delete drafts (HTTP ${res.status}).`);
      }
    } catch (err) {
      setArticles(previous);
      try {
        localStorage.setItem("onnesha-articles", JSON.stringify(previous));
      } catch {}
      console.error("Failed to delete drafts:", err);
      showToast("Error deleting drafts from database.");
    }
  };

  const handleSaveEditedArticle = async (updatedArticle: Article) => {
    const res = await fetch("/api/articles", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify({
        idOrSlug: updatedArticle.slug || updatedArticle.id,
        patch: updatedArticle,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "Failed to update article");
    }

    const data = await res.json();
    const persisted: Article = data.article || updatedArticle;
    setArticles((prev) => {
      const next = prev.map((a) =>
        String(a.id) === String(persisted.id) || a.slug === persisted.slug ? persisted : a
      );
      try {
        localStorage.setItem("onnesha-articles", JSON.stringify(next));
      } catch {}
      return next;
    });
    showToast("Article & custom cover image updated!");
  };

  const handleRunAutomationNow = async (options?: { customTopic?: string; forceDraft?: boolean }) => {
    if (isRunningAutomation) return;
    const topicToUse = (options?.customTopic ?? customTestTopic).trim();
    if (!topicToUse) {
      showToast("আগে একটি টাইটেল/বিষয় লিখুন — টাইটেল ছাড়া অটোমেশন চালু হবে না।");
      return;
    }
    setIsRunningAutomation(true);
    setAutomationProgressStep(1);
    setAutomationElapsedSec(0);
    setLastBrainDecision(null);
    setAutomationRunStatus("Initializing TinyFish multi-page web research...");

    const timer = setInterval(() => {
      setAutomationElapsedSec((prev) => prev + 1);
    }, 1000);

    try {
      const res = await fetch("/api/cron/publish?stream=true", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          customTopic: topicToUse,
          forceDraft: options?.forceDraft !== undefined ? options.forceDraft : testAsDraft,
          customConfig: { preferredEngine: selectedEngine },
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP ${res.status}`);
      }

      if (res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data: ")) continue;
            try {
              const payload = JSON.parse(trimmed.slice(6));
              if (payload.type === "progress") {
                setAutomationProgressStep(payload.step);
                setAutomationRunStatus(payload.message);
              } else if (payload.type === "completed") {
                setAutomationProgressStep(4);
                setAutomationRunStatus("Complete! Article safely staged as Draft.");
                showToast("বাংলা আর্টিকেল ড্রাফট সফলভাবে তৈরি হয়েছে!");
                if (payload.result?.article) {
                  const newArticle: Article = payload.result.article;
                  setLastBrainDecision({
                    title: newArticle.title,
                    angle: newArticle.editorialAngle,
                    reasoning: newArticle.brainReasoning,
                  });
                  setArticles((prev) => {
                    const filtered = prev.filter(
                      (a) => a.id !== newArticle.id && a.slug !== newArticle.slug
                    );
                    const updated = [newArticle, ...filtered];
                    try {
                      localStorage.setItem("onnesha-articles", JSON.stringify(updated));
                    } catch {}
                    return updated;
                  });
                }
              } else if (payload.type === "error") {
                throw new Error(payload.error);
              }
            } catch (pErr: any) {
              if (pErr.message && !pErr.message.includes("JSON")) {
                throw pErr;
              }
            }
          }
        }
      }

      await loadArticles();
      await loadAutomationData();
    } catch (err: any) {
      showToast(`Automation run notice: ${err.message || String(err)}`);
    } finally {
      clearInterval(timer);
      setIsRunningAutomation(false);
      setTimeout(() => setAutomationProgressStep(0), 4000);
    }
  };

  const handleToggleScheduler = async () => {
    if (!automationConfig || isTogglingSchedulerRef.current) return;
    isTogglingSchedulerRef.current = true;
    const previousEnabled = automationConfig.enabled;
    const newEnabled = !previousEnabled;
    setAutomationConfig((prev) => (prev ? { ...prev, enabled: newEnabled } : prev));

    try {
      const res = await fetch("/api/cron/config", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({ enabled: newEnabled }),
      });
      const raw = await res.json().catch(() => null);
      const data =
        raw && typeof raw === "object"
          ? (raw as { error?: string; config?: AutomationConfig })
          : {};
      if (!res.ok) {
        setAutomationConfig((prev) =>
          prev ? { ...prev, enabled: previousEnabled } : prev
        );
        showToast(data?.error || `Could not update schedule state (HTTP ${res.status}).`);
        return;
      }
      const confirmedEnabled =
        typeof data?.config?.enabled === "boolean" ? data.config.enabled : newEnabled;
      setAutomationConfig((prev) =>
        prev ? { ...prev, enabled: confirmedEnabled } : (data?.config ?? prev)
      );
      showToast(confirmedEnabled ? "Scheduler resumed." : "Scheduler paused.");
    } catch {
      setAutomationConfig((prev) =>
        prev ? { ...prev, enabled: previousEnabled } : prev
      );
      showToast("Could not update schedule state.");
    } finally {
      isTogglingSchedulerRef.current = false;
    }
  };

  const handleSaveAutomationConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!automationConfig) return;
    setIsSavingConfig(true);
    try {
      const res = await fetch("/api/cron/config", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify(automationConfig),
      });
      const raw = await res.json().catch(() => null);
      const data =
        raw && typeof raw === "object"
          ? (raw as { error?: string; config?: AutomationConfig })
          : {};
      if (!res.ok) {
        showToast(data?.error || `Failed to save configuration (HTTP ${res.status}).`);
        return;
      }
      if (data?.config) {
        setAutomationConfig(data.config);
      }
      showToast("Automation configuration saved!");
    } catch {
      showToast("Failed to save configuration.");
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleClearAutomationLogs = async () => {
    if (!confirm("Are you sure you want to clear all automation execution history and research logs?")) return;
    setAutomationLogs([]);
    try {
      const res = await fetch("/api/cron/config", {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (res.ok) {
        showToast("Automation history logs cleared.");
      } else {
        showToast("Failed to clear automation history.");
      }
    } catch {
      showToast("Error clearing automation history.");
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center px-4">
        <div className="max-w-md w-full card-pastel-support rounded-2xl p-8 space-y-6 shadow-xl text-center">
          <div className="w-14 h-14 rounded-2xl bg-lime-100 dark:bg-lime-950/60 border border-lime-300 dark:border-lime-700/60 flex items-center justify-center mx-auto text-lime-900 dark:text-lime-300 text-2xl shadow-sm">
            <ShieldCheck className="w-7 h-7" strokeWidth={1.8} />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Admin Authentication Required</h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Please enter the secret admin passphrase to manage Onnesha editorial controls.
            </p>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await loginAsAdmin(authPasswordInput)) {
                setAuthPasswordInput("");
              }
            }}
            className="space-y-4"
          >
            <input
              type="password"
              placeholder="Secret Passphrase"
              value={authPasswordInput}
              onChange={(e) => setAuthPasswordInput(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500 font-mono"
            />
            {lastAuthError && <div className="text-rose-600 dark:text-rose-400 text-xs font-medium">{lastAuthError}</div>}
            <button
              type="submit"
              className="w-full py-3 rounded-2xl lime-cta-btn text-xs font-normal shadow-sm"
            >
              Verify & Enter Dashboard
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium"
            >
              <ArrowLeft className="w-3 h-3" strokeWidth={2} /> Return to Public Feed
            </Link>
          </form>
        </div>
      </div>
    );
  }

  const publishedCount = articles.filter((a) => a.status !== "draft").length;
  const draftsCount = articles.filter((a) => a.status === "draft").length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        {/* Top Control Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-lime-500 animate-pulse"></span>
              <span className="text-[11px] font-mono font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                EDITORIAL DESK & AUTOMATION
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800 dark:text-slate-100 tracking-tight">
              Onnesha Publisher Control Center
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-medium flex items-center gap-1.5 transition shadow-sm"
              type="button"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Streamlined 2-Tab Navigation Bar */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <button
            onClick={() => setActiveTab("articles")}
            className={`w-full sm:w-auto justify-center px-3 sm:px-5 py-2.5 rounded-full text-xs transition-all flex items-center gap-1.5 sm:gap-2 ${
              activeTab === "articles"
                ? "lime-cta-btn font-normal shadow-sm"
                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 hover:text-slate-800 dark:hover:text-slate-100 hover:border-lime-400 font-normal shadow-sm"
            }`}
          >
            <ListChecks className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            <span className="sm:hidden">Posts ({articles.length})</span>
            <span className="hidden sm:inline">Manage Posts &amp; Drafts ({articles.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("automation")}
            className={`w-full sm:w-auto justify-center px-3 sm:px-5 py-2.5 rounded-full text-xs transition-all flex items-center gap-1.5 sm:gap-2 ${
              activeTab === "automation"
                ? "lime-cta-btn font-normal shadow-sm"
                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 hover:text-slate-800 dark:hover:text-slate-100 hover:border-lime-400 font-normal shadow-sm"
            }`}
          >
            <Zap className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            <span className="sm:hidden">AI Publisher</span>
            <span className="hidden sm:inline">AI Publisher &amp; Automation</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: MANAGE POSTS & DRAFTS */}
        {/* ============================================================== */}
        {activeTab === "articles" && (
          <>
          <div className="card-pastel-support rounded-2xl p-4 sm:p-6 lg:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 sm:pb-5">
              <div className="space-y-1">
                <h2 className="font-semibold text-lg sm:text-xl text-slate-800 dark:text-slate-100">
                  Technical Dispatches &amp; Drafts ({articles.length})
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Review drafts, publish live to the reader feed, or pin featured articles.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0">
                {/* Filter Strip */}
                <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <button
                    type="button"
                    onClick={() => setArticleFilter("all")}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition border whitespace-nowrap shrink-0 ${
                      articleFilter === "all"
                        ? "bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-800 dark:border-slate-100"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    All ({articles.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setArticleFilter("published")}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition border whitespace-nowrap shrink-0 ${
                      articleFilter === "published"
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    Live ({publishedCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setArticleFilter("draft")}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition border whitespace-nowrap shrink-0 ${
                      articleFilter === "draft"
                        ? "bg-amber-500 text-white border-amber-500"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    Drafts ({draftsCount})
                  </button>
                </div>

                {/* Primary & Destructive Actions */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("automation")}
                    className="flex-1 sm:flex-none justify-center px-4 py-2 rounded-full lime-cta-btn text-xs font-normal shadow-sm flex items-center gap-1.5 transition whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span>Generate Post</span>
                  </button>

                  {articleFilter === "draft" && draftsCount > 0 && (
                    <button
                      type="button"
                      onClick={handleClearDrafts}
                      className="px-3 py-2 rounded-full border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
                      title="Delete all drafts and keep only published posts"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                      <span className="hidden sm:inline">Clear Drafts</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleClearAllArticles}
                    className="p-2 sm:px-3.5 sm:py-2 rounded-full border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
                    title="Delete all articles and start with a clean slate"
                    aria-label="Clear All Articles"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span className="hidden sm:inline">Clear All</span>
                  </button>
                </div>
              </div>
            </div>

            {articles.filter((a) => {
              if (articleFilter === "published") return a.status !== "draft";
              if (articleFilter === "draft") return a.status === "draft";
              return true;
            }).length === 0 ? (
              <div className="p-10 sm:p-12 text-center border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl space-y-3">
                <ListChecks className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" strokeWidth={1.5} />
                <div className="font-medium text-sm text-slate-700 dark:text-slate-200">
                  No {articleFilter === "draft" ? "drafts" : "articles"} found
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {articleFilter === "draft"
                    ? "Generate a new Bangla technical article in the AI Publisher tab."
                    : "No published articles available in this view."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {articles
                  .filter((a) => {
                    if (articleFilter === "published") return a.status !== "draft";
                    if (articleFilter === "draft") return a.status === "draft";
                    return true;
                  })
                  .map((article) => {
                    const isDraft = article.status === "draft";
                    return (
                      <div
                        key={article.id}
                        className={`overflow-hidden flex flex-col gap-3.5 p-3.5 sm:p-4 rounded-2xl transition ${
                          isDraft ? "card-pastel-primary" : "card-pastel-support"
                        }`}
                      >
                        {/* Top Content: Stacked on mobile (full 16:9 cover, zero void), horizontal on sm+ */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 min-w-0">
                          <Link href={`/blog/${article.slug}`} className="w-full sm:w-44 aspect-video rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 block bg-slate-100 dark:bg-slate-800">
                            <Image
                              src={article.coverImage}
                              alt={article.title}
                              width={320}
                              height={180}
                              unoptimized={article.coverImage?.startsWith("data:")}
                              className="w-full h-full object-cover"
                            />
                          </Link>

                          <div className="space-y-2 min-w-0 flex-1">
                            {/* Status & Compact Signals */}
                            <div className="flex flex-wrap items-center gap-1.5">
                              {isDraft ? (
                                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 text-[10px] font-medium uppercase tracking-wider flex items-center gap-1">
                                  <FilePenLine className="w-3 h-3" strokeWidth={2} />
                                  <span>Draft</span>
                                </span>
                              ) : (
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/60 text-[10px] font-medium uppercase tracking-wider">
                                  Live
                                </span>
                              )}
                              <span className="px-2.5 py-0.5 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300 border border-lime-300 dark:border-lime-700/60 text-[10px] font-medium uppercase">
                                {article.category}
                              </span>
                              {article.featured && (
                                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 text-[10px] font-medium flex items-center gap-1">
                                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" strokeWidth={2} /> Hero
                                </span>
                              )}
                              <span
                                className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-medium border ${
                                  isTitleInRange(article.title)
                                    ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/60"
                                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                                }`}
                              >
                                {countTitleChars(article.title)} chars {isTitleInRange(article.title) ? "✓" : ""}
                              </span>
                              {article.rigorScore && (
                                <span className="text-[10px] font-mono text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700/60 px-2 py-0.5 rounded-full flex items-center gap-1 font-medium">
                                  <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" strokeWidth={2} />
                                  <span>{article.rigorScore}%</span>
                                </span>
                              )}
                            </div>

                            {/* Readable Headline */}
                            <Link href={`/blog/${article.slug}`} className="block">
                              <h3 className="font-semibold text-[15px] sm:text-sm text-slate-800 dark:text-slate-100 leading-snug line-clamp-2 break-words hover:text-lime-700 dark:hover:text-lime-400 transition-colors">
                                {article.title}
                              </h3>
                            </Link>

                            {/* Quiet Single Meta Line */}
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              <span>{article.date}</span>
                              <span>•</span>
                              <span>{article.readTime}</span>
                              {article.sources && article.sources.length > 0 && (
                                <>
                                  <span>•</span>
                                  <span className="inline-flex items-center gap-1">
                                    <BookOpen className="w-3 h-3" strokeWidth={2} />
                                    {article.sources.length} Sources
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Calm Single-Row Action Footer */}
                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800/80">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {isDraft && (
                              <button
                                type="button"
                                disabled={isPublishingDraftId === article.id}
                                onClick={() => handlePublishDraft(article.id)}
                                className="h-8 px-3 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-normal shadow-sm flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
                                title="Publish this draft live to reader feed"
                              >
                                {isPublishingDraftId === article.id ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
                                    <span className="hidden sm:inline">Publishing...</span>
                                  </>
                                ) : (
                                  <>
                                    <Send className="w-3.5 h-3.5" strokeWidth={2} />
                                    <span>Publish</span>
                                  </>
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setEditingArticle(article)}
                              className="h-8 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-lime-50 dark:hover:bg-slate-700 hover:border-lime-400 text-slate-800 dark:text-slate-100 text-xs font-medium flex items-center gap-1.5 transition shadow-sm whitespace-nowrap shrink-0"
                              title="Edit post, change custom cover image, or format with AI"
                            >
                              <SquarePen className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400 shrink-0" strokeWidth={2} />
                              <span className="sm:hidden">Edit</span>
                              <span className="hidden sm:inline">Edit / Cover</span>
                            </button>

                            <Link
                              href={`/blog/${article.slug}?edit=1`}
                              className="h-8 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-900 dark:hover:bg-lime-400 hover:text-lime-300 dark:hover:text-slate-900 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center gap-1 transition shadow-sm whitespace-nowrap shrink-0"
                              title="Open ClickUp-style inline editor directly on post page"
                            >
                              <span>Inline</span>
                              <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={2} />
                            </Link>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                const text =
                                  article.socialSnippets?.linkedin ||
                                  `New Technical Deep Dive: ${article.title}\n\n${article.excerpt}\n\nRead complete breakdown:\nhttps://onneshax.vercel.app/blog/${article.slug}\n\n#SoftwareEngineering #TechBlog #Onnesha`;
                                navigator.clipboard.writeText(text);
                                showToast("১-ক্লিক লিঙ্কডইন পোস্ট টেক্সট কপি হয়েছে!");
                              }}
                              className="h-8 w-8 lg:w-auto lg:px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-lime-300 dark:hover:bg-lime-400 text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-900 text-xs font-medium flex items-center justify-center gap-1 transition shadow-sm whitespace-nowrap"
                              title="Copy 1-Click LinkedIn & X Social Post Package"
                              aria-label="Copy Social Post"
                            >
                              <Zap className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400 shrink-0" strokeWidth={2} />
                              <span className="hidden lg:inline text-[11px]">Social Post</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(article.id)}
                              className={`h-8 w-8 lg:w-auto lg:px-3 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 border transition whitespace-nowrap ${
                                article.featured
                                  ? "bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-700/60"
                                  : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-300 hover:border-amber-300 dark:hover:border-amber-600"
                              }`}
                              title={article.featured ? "Remove from Hero featured" : "Set as Hero featured article"}
                              aria-label={article.featured ? "Featured" : "Set Hero"}
                            >
                              {article.featured ? (
                                <Star className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 fill-amber-500 shrink-0" strokeWidth={2} />
                              ) : (
                                <Star className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                              )}
                              <span className="hidden lg:inline text-[11px]">
                                {article.featured ? "Featured" : "Set Hero"}
                              </span>
                            </button>

                            <Link
                              href={`/blog/${article.slug}`}
                              className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 hover:border-lime-400 hover:bg-lime-50 dark:hover:bg-slate-700 flex items-center justify-center transition"
                              title="Preview / View Article"
                              aria-label="Preview Article"
                            >
                              <Eye className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                            </Link>

                            <button
                              type="button"
                              onClick={() => handleDeleteArticle(article.id)}
                              className="h-8 w-8 rounded-full border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/70 hover:border-rose-300 dark:hover:border-rose-700 flex items-center justify-center transition"
                              title="Delete Article"
                              aria-label="Delete Article"
                            >
                              <Trash2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
          <DashboardCommentsPanel />
          <DashboardInquiriesPanel />
          </>
        )}

        {/* ============================================================== */}
        {/* TAB 2: AI PUBLISHER & AUTOMATION */}
        {/* ============================================================== */}
        {activeTab === "automation" && (
          <div className="space-y-8">
            {/* SVG Circular Countdown Clock Widget */}
            <NextPostCountdown
              scheduleTime={automationConfig?.scheduleTime || "14:30"}
              timezone={automationConfig?.timezone || "Asia/Dhaka"}
              isEnabled={automationConfig?.enabled ?? false}
              isExecuting={isRunningAutomation}
              lastRunAt={automationLogs[0]?.timestamp || null}
              onRunNow={() => handleRunAutomationNow()}
              onToggleSchedule={handleToggleScheduler}
            />

            {/* 1-Click Instant Own-Brain Post Generator Card */}
            <div className="card-pastel-support rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-xl sm:text-2xl text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2">
                    <Zap className="w-5 h-5 text-lime-600 dark:text-lime-400" strokeWidth={2} />
                    <span>AI Blog Writer &amp; Custom Formatter</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Checks your last 5 posts so every article gets a fresh layout, with titles kept between 50 and 60 characters.
                  </p>
                </div>
              </div>

              {/* AI Provider Selector Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {(Object.keys(AI_ENGINES) as AiProviderKey[]).map((key) => {
                  const meta = AI_ENGINES[key];
                  const isActive = selectedEngine === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedEngine(key)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                        isActive
                          ? "bg-lime-100 dark:bg-lime-950/70 text-lime-950 dark:text-lime-300 border-lime-500 shadow-xs"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                      }`}
                    >
                      {meta.name}
                    </button>
                  );
                })}
              </div>

              {/* Topic Input Box */}
              <div className="space-y-3">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  আর্টিকেলের বিষয়বস্তু বা শিরোনাম লিখুন:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={customTestTopic}
                    onChange={(e) => setCustomTestTopic(e.target.value)}
                    placeholder="যেমন: ২০২৬ সালে সেরা ৫টি প্রোগ্রামিং ল্যাঙ্গুয়েজ..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl px-4 py-3.5 text-sm text-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500 transition shadow-inner font-medium"
                  />
                  {customTestTopic && (
                    <button
                      type="button"
                      onClick={() => setCustomTestTopic("")}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 text-xs font-medium px-2 py-1"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Action Trigger Row */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <button
                  type="button"
                  disabled={isRunningAutomation || !customTestTopic.trim()}
                  onClick={() => handleRunAutomationNow({ customTopic: customTestTopic, forceDraft: testAsDraft })}
                  className="px-8 py-3.5 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-normal shadow-sm flex items-center justify-center gap-2 transition"
                >
                  {isRunningAutomation ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
                      <span>রিসার্চ ও লেখা চলছে ({automationElapsedSec}s)...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" strokeWidth={2} />
                      <span>রিসার্চ ও বাংলা ড্রাফট তৈরি করুন</span>
                    </>
                  )}
                </button>
              </div>

              {/* Live Multi-Step Progress Tracker */}
              {(isRunningAutomation || automationProgressStep > 0) && (
                <div className="p-6 rounded-2xl card-pastel-primary text-slate-800 dark:text-slate-100 space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-2 font-medium text-lime-800 dark:text-lime-400">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-lime-600 dark:text-lime-400" strokeWidth={2} />
                      <span>লাইভ পাইপলাইন চলছে</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300 font-medium">{automationElapsedSec}s</span>
                  </div>

                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{automationRunStatus}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 text-[11px] font-mono">
                    <div className={`p-2.5 rounded-xl border ${automationProgressStep >= 1 ? "bg-lime-50 dark:bg-lime-950/50 border-lime-400 dark:border-lime-600 text-lime-950 dark:text-lime-300 font-medium" : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"}`}>
                      ১. Web Research
                    </div>
                    <div className={`p-2.5 rounded-xl border ${automationProgressStep >= 2 ? "bg-lime-50 dark:bg-lime-950/50 border-lime-400 dark:border-lime-600 text-lime-950 dark:text-lime-300 font-medium" : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"}`}>
                      ২. Layout Planner
                    </div>
                    <div className={`p-2.5 rounded-xl border ${automationProgressStep >= 3 ? "bg-lime-50 dark:bg-lime-950/50 border-lime-400 dark:border-lime-600 text-lime-950 dark:text-lime-300 font-medium" : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"}`}>
                      ৩. Writer &amp; Review
                    </div>
                    <div className={`p-2.5 rounded-xl border ${automationProgressStep >= 4 ? "bg-lime-50 dark:bg-lime-950/50 border-lime-400 dark:border-lime-600 text-lime-950 dark:text-lime-300 font-medium" : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"}`}>
                      ৪. 50–60 Title &amp; Draft
                    </div>
                  </div>
                </div>
              )}

              {/* AI Editorial Brain Decision Summary */}
              {lastBrainDecision && (
                <div className="p-4 sm:p-5 rounded-2xl card-pastel-primary space-y-1.5 text-left">
                  <div className="text-xs font-medium text-lime-950 dark:text-lime-300 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-lime-700 dark:text-lime-400" strokeWidth={2} />
                    <span>AI Editorial Brain Decision</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono text-[10px]">
                      {countTitleChars(lastBrainDecision.title)} chars
                    </span>
                  </div>
                  <p className="text-xs text-slate-800 dark:text-slate-200 font-medium">
                    {lastBrainDecision.reasoning ||
                      (lastBrainDecision.angle
                        ? `Selected custom narrative angle: "${lastBrainDecision.angle}" based on topic & past posts.`
                        : `Generated unique structure and staged "${lastBrainDecision.title}" as draft.`)}
                  </p>
                </div>
              )}
            </div>

            {/* Schedule Configuration Card & Activity Logs Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Schedule Settings (Clutter-Free) */}
              <div className="lg:col-span-5 card-pastel-support rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h3 className="font-semibold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <Settings className="w-4 h-4 text-lime-700 dark:text-lime-400" strokeWidth={2} />
                    <span>শিডিউল ও ক্রন কনফিগারেশন</span>
                  </h3>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    SERVER CRON
                  </span>
                </div>

                {automationConfig && (
                  <form onSubmit={handleSaveAutomationConfig} className="space-y-5">
                    {/* Enable Toggle */}
                    <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                      <div>
                        <div className="font-medium text-xs text-slate-800 dark:text-slate-100">
                          প্রতিদিনের স্বয়ংক্রিয় শিডিউল
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          নির্দিষ্ট সময়ে রান হবে (শুধু টাইটেল দেওয়া থাকলে)
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={automationConfig.enabled}
                          onChange={(e) =>
                            setAutomationConfig({
                              ...automationConfig,
                              enabled: e.target.checked,
                            })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-lime-500"></div>
                      </label>
                    </div>

                    {/* Schedule Time & Timezone */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono font-medium text-slate-700 dark:text-slate-200 mb-1">
                          সময় (24H FORMAT)
                        </label>
                        <input
                          type="text"
                          value={automationConfig.scheduleTime}
                          onChange={(e) =>
                            setAutomationConfig({
                              ...automationConfig,
                              scheduleTime: e.target.value,
                            })
                          }
                          placeholder="14:30"
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500 font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono font-medium text-slate-700 dark:text-slate-200 mb-1">
                          টাইমজোন
                        </label>
                        <select
                          value={automationConfig.timezone}
                          onChange={(e) =>
                            setAutomationConfig({
                              ...automationConfig,
                              timezone: e.target.value,
                            })
                          }
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500"
                        >
                          <option value="Asia/Dhaka">Asia/Dhaka (বাংলাদেশ সময়)</option>
                          <option value="UTC">UTC (00:00 UTC)</option>
                          <option value="America/New_York">America/New_York</option>
                          <option value="Europe/London">Europe/London</option>
                        </select>
                      </div>
                    </div>

                    {/* Target Word Count */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-mono font-medium text-slate-700 dark:text-slate-200">
                          টার্গেট ওয়ার্ড কাউন্ট: ~{automationConfig.targetWordCount} শব্দ
                        </label>
                        <span className="text-xs font-mono text-lime-800 dark:text-lime-400 font-medium">
                          {automationConfig.targetWordCount} words
                        </span>
                      </div>
                      <input
                        type="range"
                        min="800"
                        max="2000"
                        step="100"
                        value={automationConfig.targetWordCount}
                        onChange={(e) =>
                          setAutomationConfig({
                            ...automationConfig,
                            targetWordCount: parseInt(e.target.value, 10),
                          })
                        }
                        className="w-full accent-lime-500 cursor-pointer"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSavingConfig}
                      className="w-full py-3 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-normal shadow-sm flex items-center justify-center gap-2 transition"
                    >
                      {isSavingConfig ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
                          <span>সংরক্ষণ হচ্ছে...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                          <span>Save Settings</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>

              {/* Right Column: Execution History & Research Audit Logs */}
              <div className="lg:col-span-7 card-pastel-support rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div>
                    <h3 className="font-semibold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
                      <ListChecks className="w-4 h-4 text-lime-700 dark:text-lime-400" strokeWidth={2} />
                      <span>Automation Activity & Research Citations</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      TinyFish সোর্স ভেরিফিকেশন ও এক্সিকিউশন ইতিহাস
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {automationLogs.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAutomationLogs}
                        className="px-3 py-1.5 rounded-full border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-1.5 transition"
                        title="Clear execution history"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                        <span>Clear History</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        loadAutomationData();
                        showToast("Logs refreshed.");
                      }}
                      className="p-2 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 transition"
                      title="Refresh logs"
                    >
                      <RefreshCw className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  </div>
                </div>

                {automationLogs.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 dark:text-slate-500 text-xs font-mono">
                    No automation executions recorded yet.
                  </div>
                ) : (
                  <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
                    {automationLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 space-y-2.5 text-left"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium uppercase border ${
                              log.status === "published"
                                ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/60"
                                : log.status === "draft"
                                ? "bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/60"
                                : "bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700/60"
                            }`}
                          >
                            {log.status === "draft" ? "DRAFT • HUMANIZED" : log.status}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                        </div>

                        <div>
                          <div className="font-medium text-sm text-slate-800 dark:text-slate-100">
                            {log.topic}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
                            <span>~{log.wordCount} words</span>
                            <span>•</span>
                            <span>{log.sourcesCount || (log.sources ? log.sources.length : 0)} Sources Cited</span>
                          </div>
                        </div>

                        {/* Citations List */}
                        {log.sources && log.sources.length > 0 && (
                          <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700">
                            <div className="text-[10px] font-mono font-medium text-slate-600 dark:text-slate-300 uppercase flex items-center gap-1.5">
                              <Globe className="w-3 h-3 text-lime-700 dark:text-lime-400" strokeWidth={2} />
                              <span>TinyFish Verified Web Sources ({log.sources.length}):</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {log.sources.slice(0, 8).map((source: { title: string; url: string }, sIdx: number) => (
                                <a
                                  key={sIdx}
                                  href={source.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-lime-800 dark:hover:text-lime-400 hover:border-lime-400 px-2.5 py-1 rounded-lg flex items-center gap-1 transition"
                                >
                                  <span className="truncate max-w-[180px]">{source.title}</span>
                                  <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" strokeWidth={2} />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                          {log.slug ? (
                            <Link
                              href={`/blog/${log.slug}`}
                              target="_blank"
                              className="text-xs font-medium text-lime-800 dark:text-lime-400 hover:text-lime-950 dark:hover:text-lime-300 flex items-center gap-1.5 transition"
                            >
                              <span>View Post</span>
                              <ExternalLink className="w-3 h-3" strokeWidth={2} />
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">No article URL</span>
                          )}

                          {log.status === "draft" && (
                            <span className="text-[11px] font-mono text-amber-700 dark:text-amber-400 flex items-center gap-1 font-medium">
                              <Check className="w-3 h-3" strokeWidth={2.2} /> Staged as Reviewable Draft
                            </span>
                          )}
                        </div>

                        {log.error && (
                          <p className="text-[11px] text-rose-600 dark:text-rose-400 font-mono bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-rose-200 dark:border-rose-800/60">
                            {log.error}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <ArticleEditorModal
        article={editingArticle}
        isOpen={Boolean(editingArticle)}
        onClose={() => setEditingArticle(null)}
        onSaveArticle={handleSaveEditedArticle}
        onToast={showToast}
      />
    </div>
  );
}
