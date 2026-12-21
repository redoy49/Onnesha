import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for Onnesha covering cookies, Google AdSense advertising disclosures, reader comments, and data protection.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy | Onnesha",
    description:
      "Privacy Policy for Onnesha covering cookies, Google AdSense advertising disclosures, and data protection.",
    url: "/privacy",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Privacy Policy | Onnesha",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Onnesha",
    description:
      "Privacy Policy for Onnesha covering cookies, Google AdSense advertising disclosures, and data protection.",
    images: ["/opengraph-image"],
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas dark:bg-slate-950 text-slate-800 dark:text-slate-100">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16 w-full space-y-6 text-left flex-1">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-lime-700 dark:hover:text-lime-400 transition"
        >
          <ArrowLeft className="w-3 h-3" strokeWidth={2} />
          <span>Back to Home</span>
        </Link>

        <section className="p-6 sm:p-8 lg:p-10 rounded-2xl card-pastel-primary space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-100 dark:bg-lime-950/60 border border-lime-300 dark:border-lime-700/60 text-lime-900 dark:text-lime-300 text-xs font-mono font-medium uppercase">
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Legal &amp; Privacy</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800 dark:text-slate-100 tracking-tight">
            Privacy Policy — Onnesha
          </h1>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Last updated: December 9, 2026
          </p>
        </section>

        <section className="p-6 sm:p-8 lg:p-10 rounded-2xl card-pastel-support grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              1. Information We Collect
            </h2>
            <p>
              Onnesha publishes articles across AI &amp; Tech, Education, Islam, and Narsingdi. When you browse articles, your browser may store local preferences such as theme mode (Light/Dark) and bookmarked posts in your device&apos;s local storage. When you submit a comment or contact inquiry, we store only the name, message, and optional contact details you voluntarily provide.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              2. Google AdSense &amp; Third-Party Cookies
            </h2>
            <p>
              We may partner with Google AdSense and verified sponsors to display relevant advertisements. Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to this website or other websites. Users may opt out of personalized advertising by visiting{" "}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noreferrer"
                className="text-lime-700 dark:text-lime-400 underline"
              >
                Google Ads Settings
              </a>
              .
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              3. Local Sponsorships &amp; External Links
            </h2>
            <p>
              Articles and sidebar placements may contain links to external resources or sponsored local businesses (such as Narsingdi services or educational platforms). We are not responsible for the privacy practices of external websites.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              4. Contact Us
            </h2>
            <p>
              If you have any questions about this Privacy Policy or wish to request removal of a comment, please reach out via our{" "}
              <Link href="/contact" className="text-lime-700 dark:text-lime-400 underline font-medium">
                Contact &amp; Sponsorship page
              </Link>
              .
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
