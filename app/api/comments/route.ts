import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export interface ArticleComment {
  id: string;
  slug: string;
  name: string;
  text: string;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const COMMENTS_FILE = path.join(DATA_DIR, "comments.json");
let memoryComments: ArticleComment[] = [];

function readComments(): ArticleComment[] {
  try {
    if (fs.existsSync(COMMENTS_FILE)) {
      const raw = fs.readFileSync(COMMENTS_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn("Error reading comments.json:", err);
  }
  return memoryComments;
}

function writeComments(comments: ArticleComment[]) {
  memoryComments = comments;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(COMMENTS_FILE, JSON.stringify(comments.slice(0, 500), null, 2), "utf-8");
  } catch (err) {
    console.warn("Error writing comments.json:", err);
  }
}

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug")?.trim();
  if (!slug) {
    return NextResponse.json({ comments: [] });
  }
  const all = readComments();
  const filtered = all.filter((c) => c.slug === slug);
  return NextResponse.json({ comments: filtered });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 60) : "";
    const text = typeof body?.text === "string" ? body.text.trim().slice(0, 1000) : "";

    if (!slug || !name || !text) {
      return NextResponse.json(
        { error: "Name and comment text are required." },
        { status: 400 }
      );
    }

    const newComment: ArticleComment = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      slug,
      name,
      text,
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };

    const existing = readComments();
    writeComments([newComment, ...existing]);

    return NextResponse.json({ comment: newComment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
