import { Metadata } from "next";
import Image from "next/image";
import { Header } from "@/components/header";
import { defaultAuthor } from "@/lib/data/articles";
import { Zap } from "lucide-react";
import { FaDribbble, FaXTwitter, FaLinkedinIn } from "react-icons/fa6";

export const metadata: Metadata = {
  title: "About Onnesha & Author Editorial Profile",
  description:
    "Learn about the mission, editorial focus (AI & Tech, Education, Islam, Narsingdi), and design system behind Onnesha.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Onnesha & Author Editorial Profile",
    description:
      "Learn about the mission, editorial focus, and design system behind Onnesha.",
    url: "/about",
    type: "profile",
  },
  twitter: {
    card: "summary",
    title: "About Onnesha & Author Editorial Profile",
    description:
      "Learn about the mission, editorial focus, and design system behind Onnesha.",
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16 w-full space-y-10 text-left">
        {/* Author Bio Header Card */}
        <div className="card-pastel-primary rounded-2xl p-8 sm:p-10 space-y-6 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <Image
              src={defaultAuthor.avatar}
              width={112}
              height={112}
              unoptimized={defaultAuthor.avatar.startsWith("data:")}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-lime-400 shadow-sm shrink-0"
              alt={defaultAuthor.name}
            />
            <div className="space-y-2 text-center sm:text-left">
              <span className="px-3.5 py-1 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300 border border-lime-300 dark:border-lime-700/60 text-xs font-mono font-medium uppercase shadow-sm">
                AUTHOR & RESEARCHER
              </span>
              <h1 className="font-semibold text-3xl sm:text-4xl text-slate-800 dark:text-slate-100 tracking-tight">
                {defaultAuthor.name}
              </h1>
              <p className="text-sm font-mono text-lime-800 dark:text-lime-400 font-medium">{defaultAuthor.role}</p>
            </div>
          </div>

          <p className="text-slate-700 dark:text-slate-300 text-base sm:text-lg leading-relaxed pt-4 border-t border-slate-100 dark:border-slate-800">
            {defaultAuthor.bio}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-100 hover:border-lime-400 hover:bg-lime-50/50 dark:hover:bg-slate-700/80 transition flex items-center gap-2 shadow-sm"
            >
              <FaXTwitter /> <span>Twitter</span>
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-100 hover:border-lime-400 hover:bg-lime-50/50 dark:hover:bg-slate-700/80 transition flex items-center gap-2 shadow-sm"
            >
              <FaLinkedinIn /> <span>LinkedIn</span>
            </a>
            <a
              href="https://dribbble.com"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-800 dark:hover:text-slate-100 hover:border-lime-400 hover:bg-lime-50/50 dark:hover:bg-slate-700/80 transition flex items-center gap-2 shadow-sm"
            >
              <FaDribbble /> <span>Dribbble</span>
            </a>
          </div>
        </div>

        {/* Editorial Mission */}
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-lime-100 dark:bg-lime-950/60 border border-lime-300 dark:border-lime-700/60 text-lime-900 dark:text-lime-300 text-xs font-medium uppercase tracking-wider shadow-sm">
            <Zap className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2} />
            THE ONNESHA MANIFESTO
          </div>

          <h2 className="font-semibold text-2xl sm:text-3xl text-slate-800 dark:text-slate-100 tracking-tight">
            Bridging AI Augmentation, Modern 60-30-10 Design, and Systems Architecture
          </h2>

          <div className="prose max-w-none text-slate-700 dark:text-slate-300 text-base leading-relaxed space-y-4">
            <p>
              Onnesha was born out of a desire to create a digital editorial experience that marries
              refined aesthetics with uncompromising web engineering performance.
            </p>
            <p>
              By embracing the 60-30-10 design system with crisp neutral canvas, frosted cards, and signature electric lime focal accents (#D1FE17),
              readers experience optimal optic contrast while engaging with technical deep dives,
              autonomous AI research, and production systems architecture blueprints.
            </p>
          </div>
        </section>

        {/* Tech Stack Specs */}
        <section className="card-pastel-support rounded-2xl p-8 space-y-6">
          <h3 className="font-semibold text-xl text-slate-800 dark:text-slate-100 tracking-tight">
            Platform Architecture & Multi-Model AI Engine
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <span className="font-mono text-lime-800 dark:text-lime-400 font-medium">Framework</span>
              <p className="text-slate-800 dark:text-slate-100 font-medium">Next.js 16 (App Router) + React 19</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <span className="font-mono text-lime-800 dark:text-lime-400 font-medium">Styling & Design Tokens</span>
              <p className="text-slate-800 dark:text-slate-100 font-medium">Tailwind CSS + 60-30-10 Electric Lime</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <span className="font-mono text-lime-800 dark:text-lime-400 font-medium">Typography</span>
              <p className="text-slate-800 dark:text-slate-100 font-medium">SolaimanLipi (Self-Hosted Local Font)</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <span className="font-mono text-lime-800 dark:text-lime-400 font-medium">Role Access & Security</span>
              <p className="text-slate-800 dark:text-slate-100 font-medium">Admin-Gated AI Publishing / Read-Only Readers</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
