import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { ArrowLeft, Check, Mail, MapPin, Megaphone } from "lucide-react";
import { ContactInquiryForm } from "@/components/contact-inquiry-form";

export const metadata: Metadata = {
  title: "Contact & Sponsorship",
  description:
    "Contact Onnesha for editorial inquiries, Narsingdi local business sponsorships, display ad banners, or tech partnerships.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact & Sponsorship | Onnesha",
    description:
      "Partner with Onnesha for Narsingdi local sponsorships, display ads, and editorial inquiries.",
    url: "/contact",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Contact & Sponsorship | Onnesha",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact & Sponsorship | Onnesha",
    description:
      "Partner with Onnesha for Narsingdi local sponsorships, display ads, and editorial inquiries.",
    images: ["/opengraph-image"],
  },
};

export default function ContactPage() {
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
            <Megaphone className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Contact &amp; Sponsorships</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800 dark:text-slate-100 tracking-tight">
            যোগাযোগ ও স্পন্সরশিপ
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            AI &amp; Tech, Education, Islam, এবং Narsingdi পাঠকদের কাছে আপনার প্রতিষ্ঠান, কোচিং সেন্টার, লোকাল ব্যবসা, বা টেক প্রোডাক্ট পৌঁছে দিতে আমাদের সাথে যোগাযোগ করুন।
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl card-pastel-support space-y-4">
              <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-100 font-medium text-base">
                <MapPin className="w-4 h-4 text-lime-700 dark:text-lime-400" strokeWidth={2} />
                <span>Narsingdi Local Sponsorship</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                নরসিংদীর কোচিং সেন্টার, স্কুল/কলেজ, হাসপাতাল, রিয়েল এস্টেট ও লোকাল ব্র্যান্ডের জন্য সাশ্রয়ী প্রমোশন প্যাকেজ:
              </p>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400 shrink-0" strokeWidth={2.2} />
                  <span>Sidebar Sponsored Card (সকল আর্টিকেল ও হোমপেজে)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400 shrink-0" strokeWidth={2.2} />
                  <span>Dedicated Narsingdi Feature / Directory Listing</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400 shrink-0" strokeWidth={2.2} />
                  <span>SEO-Optimized Bangla Promotional Story</span>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl card-pastel-support space-y-3">
              <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-100 font-medium text-base">
                <Mail className="w-4 h-4 text-lime-700 dark:text-lime-400" strokeWidth={2} />
                <span>Direct Editorial &amp; Ad Desk</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                গেস্ট পোস্ট, বিজ্ঞাপন, স্পন্সরশিপ বা যেকোনো পরামর্শের জন্য পাশের মেসেজ ফর্মটি পূরণ করুন।
              </p>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Typical response time: <span className="font-mono text-slate-800 dark:text-slate-100">24–48 hours</span>
              </div>
            </div>
          </div>

          <div id="inquiry" className="lg:col-span-7">
            <ContactInquiryForm />
          </div>
        </div>
      </main>
    </div>
  );
}
