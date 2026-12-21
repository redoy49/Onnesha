import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/header";
import { defaultAuthor } from "@/lib/data/articles";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About Onnesha & Author Editorial Profile",
  description:
    "Learn about the mission and editorial focus (AI & Tech, Education, Islam, Narsingdi) behind Onnesha.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Onnesha & Author Editorial Profile",
    description:
      "Learn about the mission and editorial focus behind Onnesha.",
    url: "/about",
    type: "profile",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "About Onnesha",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Onnesha & Author Editorial Profile",
    description:
      "Learn about the mission and editorial focus behind Onnesha.",
    images: ["/opengraph-image"],
  },
};

const PILLARS = [
  {
    slug: "ai-tech",
    title: "AI & Tech",
    desc: "Practical guides on AI tools, web engineering, and modern developer workflows.",
  },
  {
    slug: "education",
    title: "Education",
    desc: "Study tips, exam preparation, and career direction for students.",
  },
  {
    slug: "islam",
    title: "Islam",
    desc: "Everyday spiritual reflections, Seerah lessons, and mindful living.",
  },
  {
    slug: "narsingdi",
    title: "Narsingdi",
    desc: "Local guides, top colleges, heritage, and community stories from Narsingdi.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16 w-full space-y-6 text-left flex-1">
        {/* Clean Author + Mission Card */}
        <section className="card-pastel-primary rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-center sm:items-start gap-5 text-center sm:text-left">
            <Image
              src={defaultAuthor.avatar}
              width={112}
              height={112}
              unoptimized={defaultAuthor.avatar.startsWith("data:")}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-lime-400 shadow-sm shrink-0"
              alt={defaultAuthor.name}
            />
            <div className="space-y-1">
              <h1 className="font-semibold text-2xl sm:text-3xl text-slate-800 dark:text-slate-100 tracking-tight">
                {defaultAuthor.name}
              </h1>
              <p className="text-sm text-lime-800 dark:text-lime-400 font-medium">
                {defaultAuthor.role}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2 max-w-md">
                {defaultAuthor.bio}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 lg:border-l lg:border-slate-200/80 dark:lg:border-slate-800 lg:pl-8 space-y-3">
            <h2 className="font-semibold text-xl sm:text-2xl text-slate-800 dark:text-slate-100 tracking-tight">
              Thoughtful Bangla &amp; English Writing
            </h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              Onnesha publishes clear, practical, and well-researched stories for curious readers in Bangladesh and beyond.
              Every piece is written to stay easy to read across desktop and mobile, in both light and dark modes.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
              Bilingual typography powered by Roboto (English) and SolaimanLipi (Bangla).
            </p>
          </div>
        </section>

        {/* Four Core Pillars (Clickable SEO Category Links) */}
        <section className="card-pastel-support rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="font-semibold text-lg sm:text-xl text-slate-800 dark:text-slate-100 tracking-tight">
            What We Cover
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PILLARS.map((pillar) => (
              <Link
                key={pillar.slug}
                href={`/category/${pillar.slug}`}
                className="group p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-lime-400 dark:hover:border-lime-500 transition flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="text-sm font-medium text-slate-800 dark:text-slate-100 group-hover:text-lime-700 dark:group-hover:text-lime-400 transition">
                    {pillar.title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
                <span className="text-xs font-medium text-lime-700 dark:text-lime-400 inline-flex items-center gap-1">
                  Explore <ArrowRight className="w-3 h-3" strokeWidth={2} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
