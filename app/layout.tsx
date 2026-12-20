import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Footer } from "@/components/footer";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

const solaimanLipi = localFont({
  src: [
    {
      path: "./fonts/SolaimanLipi_22-02-2012.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/SolaimanLipi_Bold_10-03-12.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-solaiman-lipi",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://onneshax.vercel.app")
  .trim()
  .replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Onnesha — AI & Tech, Education, Islam & Narsingdi",
    template: "%s | Onnesha",
  },
  description:
    "Explore insightful Bangla and English stories on AI & Tech, Education, Islam, and Narsingdi — curated and published on Onnesha.",
  keywords: [
    "Onnesha",
    "Bangla Tech Blog",
    "AI & Tech Bangladesh",
    "Next.js Tutorial Bangla",
    "Education Guide Bangladesh",
    "HSC Study Tips",
    "Islamic Articles Bangla",
    "Narsingdi Guide",
    "Narsingdi History",
    "Narsingdi Top Colleges",
    "বাংলা ব্লগ",
    "এআই ও প্রযুক্তি",
    "শিক্ষা গাইড",
    "ইসলামিক আর্টিকেল",
    "নরসিংদী",
  ],
  authors: [{ name: "Sumaiya Farin", url: `${siteUrl}/about` }],
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": `${siteUrl}/rss.xml`,
    },
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/onnesha_logo.png",
    shortcut: "/onnesha_logo.png",
    apple: "/onnesha_logo.png",
  },
  openGraph: {
    title: "Onnesha — AI & Tech, Education, Islam & Narsingdi",
    description:
      "Insightful Bangla and English stories on AI & Tech, Education, Islam, and Narsingdi.",
    url: siteUrl,
    siteName: "Onnesha",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Onnesha — AI & Tech, Education, Islam & Narsingdi",
      },
    ],
    locale: "bn_BD",
    alternateLocale: ["en_US"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Onnesha — AI & Tech, Education, Islam & Narsingdi",
    description:
      "Insightful Bangla and English stories on AI & Tech, Education, Islam, and Narsingdi.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Onnesha",
        url: siteUrl,
        inLanguage: ["bn-BD", "en-US"],
        description:
          "Insightful Bangla and English stories on AI & Tech, Education, Islam, and Narsingdi.",
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/?search={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        name: "Onnesha",
        url: siteUrl,
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/onnesha_logo.png`,
        },
      },
    ],
  };

  return (
    <html lang="bn" className={`${roboto.variable} ${solaimanLipi.variable}`} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          id="theme-fouc-guard"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem("color-scheme") ?? "light dark";
                  var scheme = stored === "light" || stored === "dark" ? stored : "light dark";
                  var meta = document.querySelector('meta[name="color-scheme"]');
                  if (meta) meta.setAttribute("content", scheme);
                  var isDark = scheme === "dark" || (scheme === "light dark" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
                  document.documentElement.classList.toggle("dark", isDark);
                  document.documentElement.classList.toggle("light", !isDark);
                } catch (e) {}
              })();
            `,
          }}
        />
        {/* Guard against browser extensions (Bitdefender, Bypass Paywalls) injecting bis_skin_checked before React hydration */}
        <script
          id="anti-hydration-mismatch-guard"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window === 'undefined') return;
                try {
                  var origSetAttr = Element.prototype.setAttribute;
                  Element.prototype.setAttribute = function(name, val) {
                    if (name === 'bis_skin_checked') return;
                    return origSetAttr.apply(this, arguments);
                  };

                  var origSetAttrNS = Element.prototype.setAttributeNS;
                  Element.prototype.setAttributeNS = function(ns, name, val) {
                    if (name === 'bis_skin_checked') return;
                    return origSetAttrNS.apply(this, arguments);
                  };

                  var origHasAttr = Element.prototype.hasAttribute;
                  Element.prototype.hasAttribute = function(name) {
                    if (name === 'bis_skin_checked') return true;
                    return origHasAttr.apply(this, arguments);
                  };

                  try {
                    Object.defineProperty(Element.prototype, 'bis_skin_checked', {
                      get: function() { return '1'; },
                      set: function() {},
                      configurable: true
                    });
                  } catch (propErr) {}

                  if (typeof MutationObserver !== 'undefined') {
                    var observer = new MutationObserver(function(mutations) {
                      for (var i = 0; i < mutations.length; i++) {
                        var m = mutations[i];
                        if (m.type === 'attributes' && m.attributeName === 'bis_skin_checked') {
                          m.target.removeAttribute('bis_skin_checked');
                        }
                      }
                    });
                    observer.observe(document.documentElement, {
                      attributes: true,
                      subtree: true,
                      attributeFilter: ['bis_skin_checked']
                    });
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body
        className="bg-surface-canvas dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans antialiased min-h-screen flex flex-col bg-mesh-glow selection:bg-lime-200 selection:text-lime-950"
        suppressHydrationWarning
      >
        <Providers>
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
