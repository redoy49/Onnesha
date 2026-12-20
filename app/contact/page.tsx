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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16 w-full space-y-8 text-left">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-lime-700 dark:hover:text-lime-400 transition"
        >
          <ArrowLeft className="w-3 h-3" strokeWidth={2} />
          <span>Back to Home</span>
        </Link>

        <section className="p-8 sm:p-10 rounded-2xl card-pastel-primary space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-100 dark:bg-lime-950/60 border border-lime-300 dark:border-lime-700/60 text-lime-900 dark:text-lime-300 text-xs font-mono font-medium uppercase">
            <Megaphone className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Contact &amp; Sponsorships</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800 dark:text-slate-100 tracking-tight">
            যোগাযোগ ও স্পন্সরশিপ (Advertise with Onnesha)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            AI &amp; Tech, Education, Islam, এবং Narsingdi নিচের পাঠকদের কাছে আপনার প্রতিষ্ঠান, কোচিং সেন্টার, লোকাল ব্যবসা, বা টেক প্রোডাক্ট পৌঁছে দিতে আমাদের সাথে যোগাযোগ করুন।
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

          <div className="p-6 rounded-2xl card-pastel-support space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-100 font-medium text-base">
                <Mail className="w-4 h-4 text-lime-700 dark:text-lime-400" strokeWidth={2} />
                <span>Direct Editorial &amp; Ad Desk</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                গেস্ট পোস্ট, বিজ্ঞাপন, স্পন্সরশিপ বা যেকোনো পরামর্শের জন্য নিচের মেসেজ ফর্মটি পূরণ করুন — আপনার বার্তা সরাসরি আমাদের editorial dashboard-এ পৌঁছাবে।
              </p>
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                Typical response time: <span className="font-mono text-slate-800 dark:text-slate-100">24–48 hours</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#inquiry"
                className="px-5 py-2.5 rounded-full lime-cta-btn text-xs font-normal"
              >
                Send a Message
              </a>
              <Link
                href="/about"
                className="px-5 py-2.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-lime-400 transition"
              >
                About Onnesha
              </Link>
            </div>
          </div>
        </div>

        <div id="inquiry">
          <ContactInquiryForm />
        </div>
      </main>
    </div>
  );
}
