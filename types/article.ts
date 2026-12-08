export interface Comment {
  id: string;
  name: string;
  time: string;
  text: string;
  avatar?: string;
}

export interface Author {
  name: string;
  avatar: string;
  role?: string;
  bio?: string;
}

export interface Article {
  id: number | string;
  slug: string;
  title: string;
  category: "AI & Tech" | "Education" | "Islam" | "Narsingdi" | "UX Design" | "AI & Prompts" | "Coding & Tech" | "Web Development" | string;
  readTime: string;
  author: string;
  authorAvatar: string;
  date: string;
  coverImage: string;
  excerpt: string;
  body: string;
  tags: string[];
  likes: number;
  claps: number;
  bookmarked: boolean;
  comments: Comment[];
  featured?: boolean;
  status?: "published" | "draft";
  sources?: { title: string; url: string }[];
  seoKeywords?: string[];
  metaDescription?: string;
  generatedBy?: string;
  rigorScore?: number;
  factChecked?: boolean;
  editorialAngle?: string;
  brainReasoning?: string;
  coverCustomized?: boolean;
  socialSnippets?: {
    linkedin?: string;
    xThread?: string[];
  };
}

export type CategoryFilter = "All" | "AI & Tech" | "Education" | "Islam" | "Narsingdi" | "Saved";
export type LayoutMode = "list" | "grid";
