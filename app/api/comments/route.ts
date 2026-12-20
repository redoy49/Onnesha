import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";

export const dynamic = "force-dynamic";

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
let neonCommentsTableInitialized = false;

function getNeonClient() {
  const dbUrl = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;
  if (!dbUrl) return null;
  try {
    return neon(dbUrl);
  } catch (err) {
    console.warn("Could not initialize Neon client for comments:", err);
    return null;
  }
}

async function ensureCommentsTable(sql: any) {
  if (neonCommentsTableInitialized) return;
  await sql`
    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      name TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at_label TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_comments_slug_created_at
    ON comments (slug, created_at DESC)
  `;
  neonCommentsTableInitialized = true;
}

function readLocalComments(): ArticleComment[] {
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

function writeLocalComments(comments: ArticleComment[]) {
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
  const slug = req.nextUrl.searchParams.get("slug")?.trim().slice(0, 200);
  if (!slug) {
    return NextResponse.json({ comments: [] });
  }

  const sql = getNeonClient();
  if (sql) {
    try {
      await ensureCommentsTable(sql);
      const rows = (await sql`
        SELECT id, slug, name, text, created_at_label
        FROM comments
        WHERE slug = ${slug}
        ORDER BY created_at DESC
        LIMIT 200
      `) as any[];
      const comments: ArticleComment[] = rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        text: r.text,
        createdAt: r.created_at_label,
      }));
      return NextResponse.json({ comments });
    } catch (err) {
      console.warn("Failed fetching comments from Neon, using file fallback:", err);
    }
  }

  const all = readLocalComments();
  const filtered = all.filter((c) => c.slug === slug);
  return NextResponse.json({ comments: filtered });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = typeof body?.slug === "string" ? body.slug.trim().slice(0, 200) : "";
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

    const sql = getNeonClient();
    let savedToNeon = false;
    if (sql) {
      try {
        await ensureCommentsTable(sql);
        await sql`
          INSERT INTO comments (id, slug, name, text, created_at_label)
          VALUES (${newComment.id}, ${newComment.slug}, ${newComment.name}, ${newComment.text}, ${newComment.createdAt})
        `;
        savedToNeon = true;
      } catch (err) {
        console.warn("Failed saving comment to Neon, using file fallback:", err);
      }
    }

    if (!savedToNeon) {
      const existing = readLocalComments();
      writeLocalComments([newComment, ...existing]);
    }

    return NextResponse.json({ comment: newComment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
