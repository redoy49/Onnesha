"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { useToast } from "./toast";

const TOPIC_OPTIONS = [
  "Narsingdi Sponsorship",
  "Display Ad / Partnership",
  "Guest Post / Editorial",
  "General Inquiry",
];

export function ContactInquiryForm() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPIC_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState(""); // honeypot
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
          companyWebsite,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || "Could not send your message. Please try again.");
        return;
      }
      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
      showToast("আপনার বার্তা সফলভাবে পাঠানো হয়েছে!");
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="p-6 sm:p-8 rounded-2xl card-pastel-primary text-center space-y-3">
        <CheckCircle2 className="w-8 h-8 text-lime-700 dark:text-lime-400 mx-auto" strokeWidth={1.8} />
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          বার্তাটি গ্রহণ করা হয়েছে!
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
          ধন্যবাদ! আমাদের এডিটোরিয়াল টিম শীঘ্রই আপনার ইমেইলে যোগাযোগ করবে।
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-2 px-5 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-lime-400 transition"
        >
          আরেকটি বার্তা পাঠান
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-2xl card-pastel-support space-y-4">
      <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
        সরাসরি বার্তা পাঠান (Send an Inquiry)
      </h2>

      {/* Hidden honeypot field */}
      <input
        type="text"
        name="companyWebsite"
        value={companyWebsite}
        onChange={(e) => setCompanyWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="inq-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            আপনার নাম
          </label>
          <input
            id="inq-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="যেমন: তানভীর আহমেদ"
            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500 transition"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            ইমেইল ঠিকানা
          </label>
          <input
            id="inq-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500 transition"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="inq-topic" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          বিষয়
        </label>
        <select
          id="inq-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-lime-500 transition"
        >
          {TOPIC_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="inq-message" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          বিস্তারিত বার্তা
        </label>
        <textarea
          id="inq-message"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="স্পন্সরশিপ, বিজ্ঞাপন বা যেকোনো প্রশ্ন লিখুন..."
          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500 transition resize-y"
        />
      </div>

      {errorMsg && (
        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{errorMsg}</p>
      )}

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={isSubmitting || !name.trim() || !email.trim() || !message.trim()}
          className="px-6 py-2.5 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-normal flex items-center gap-2 transition shadow-sm"
        >
          <Send className="w-3.5 h-3.5" strokeWidth={2} />
          <span>{isSubmitting ? "পাঠানো হচ্ছে..." : "বার্তা পাঠান"}</span>
        </button>
      </div>
    </form>
  );
}
