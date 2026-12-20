export interface CategoryMeta {
  slug: string;
  name: "AI & Tech" | "Education" | "Islam" | "Narsingdi";
  title: string;
  banglaTitle: string;
  description: string;
  keywords: string[];
  matchCategories: string[];
}

export const CATEGORY_LIST: CategoryMeta[] = [
  {
    slug: "ai-tech",
    name: "AI & Tech",
    title: "AI & Tech",
    banglaTitle: "এআই, সফটওয়্যার ও আধুনিক প্রযুক্তি",
    description:
      "Artificial intelligence, Next.js web engineering, developer workflows, and practical tech guides in Bangla and English.",
    keywords: [
      "AI & Tech",
      "AI Agents",
      "Next.js",
      "Artificial Intelligence",
      "Web Engineering",
      "Bangla Tech Blog",
      "Developer Guide Bangladesh",
      "এআই বাংলা টিউটোরিয়াল",
      "সফটওয়্যার ইঞ্জিনিয়ারিং",
      "প্রযুক্তি ব্লগ",
    ],
    matchCategories: ["AI & Tech", "Coding & Tech", "AI & Prompts", "Web Development"],
  },
  {
    slug: "education",
    name: "Education",
    title: "Education",
    banglaTitle: "শিক্ষা, স্কিল ও ক্যারিয়ার গাইডলাইন",
    description:
      "Study techniques, modern learning resources, exam strategies, and practical career guidance for Bangladeshi students.",
    keywords: [
      "Education",
      "Study Tips",
      "HSC Guideline",
      "Admission Preparation",
      "Career Guide",
      "Online Learning",
      "Bangladesh Education",
      "শিক্ষা গাইডলাইন",
      "পড়াশোনার টিপস",
      "ক্যারিয়ার গাইড",
    ],
    matchCategories: ["Education"],
  },
  {
    slug: "islam",
    name: "Islam",
    title: "Islam",
    banglaTitle: "ইসলামিক জ্ঞান, জীবনদর্শন ও আমল",
    description:
      "Authentic Islamic reflections, everyday spiritual reminders, Seerah lessons, and peaceful lifestyle guidance.",
    keywords: [
      "Islam",
      "Islamic Lifestyle",
      "Quran Tafsir",
      "Hadith",
      "Seerah Lessons",
      "Bangla Islamic Articles",
      "ইসলামিক আর্টিকেল",
      "কুরআন ও হাদিস",
      "ইসলামিক জীবনদর্শন",
    ],
    matchCategories: ["Islam"],
  },
  {
    slug: "narsingdi",
    name: "Narsingdi",
    title: "Narsingdi",
    banglaTitle: "নরসিংদী: ইতিহাস, স্থানীয় গাইড ও সংবাদ",
    description:
      "Local guides, heritage, education, businesses, travel spots, and community stories from Narsingdi, Bangladesh.",
    keywords: [
      "Narsingdi",
      "Narsingdi Guide",
      "Narsingdi History",
      "Narsingdi Top Colleges",
      "Narsingdi Travel Spots",
      "Narsingdi News",
      "নরসিংদী",
      "নরসিংদীর ইতিহাস",
      "নরসিংদী কলেজ",
      "নরসিংদী ভ্রমণ",
    ],
    matchCategories: ["Narsingdi"],
  },
];

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORY_LIST.find((c) => c.slug === slug.toLowerCase());
}
