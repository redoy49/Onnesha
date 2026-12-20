import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";
import { isAdminAuthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export interface ArticleComment {
  id: string;
  slug: string;
  name: string;
  text: string;
  createdAt: string;
}

interface CommentRow {
  id: string;
  slug: string;
  name: string;
  text: string;
  created_at_label: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const COMMENTS_FILE = path.join(DATA_DIR, "comments.json");
let memoryComments: ArticleComment[] = [];
let neonCommentsTableInitialized = false;

// Lightweight per-IP sliding-window rate limiter (5 comments per 10 minutes)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const commentRateMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (commentRateMap.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (prev.length >= RATE_LIMIT_MAX) {
    commentRateMap.set(ip, prev);
    return true;
  }
  prev.push(now);
  commentRateMap.set(ip, prev);
  return false;
}

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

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

async function ensureCommentsTable(sql: NonNullable<ReturnType<typeof getNeonClient>>) {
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
  const wantsAll = req.nextUrl.searchParams.get("all") === "true";
  if (wantsAll) {
    if (!isAdminAuthorized(req)) {
      return NextResponse.json(
        { error: "Unauthorized: Admin privileges required." },
        { status: 401 }
      );
    }

    const sql = getNeonClient();
    if (sql) {
      try {
        await ensureCommentsTable(sql);
        const rows = (await sql`
          SELECT id, slug, name, text, created_at_label
          FROM comments
          ORDER BY created_at DESC
          LIMIT 200
        `) as CommentRow[];
        return NextResponse.json({
          comments: rows.map((r) => ({
            id: r.id,
            slug: r.slug,
            name: r.name,
            text: r.text,
            createdAt: r.created_at_label,
          })),
        });
      } catch (err) {
        console.warn("Failed fetching all comments from Neon, using file fallback:", err);
      }
    }
    return NextResponse.json({ comments: readLocalComments().slice(0, 200) });
  }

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
      `) as CommentRow[];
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

    // Honeypot anti-spam trap: silently pretend success for bots filling hidden field
    if (typeof body?.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json(
        { comment: { id: "ignored", slug: "", name: "", text: "", createdAt: "" } },
        { status: 201 }
      );
    }

    const clientIp = getClientIp(req);
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: "Too many comments submitted recently. Please wait a few minutes." },
        { status: 429 }
      );
    }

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

export async function DELETE(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json(
      { error: "Unauthorized: Admin privileges required." },
      { status: 401 }
    );
  }

  const id = req.nextUrl.searchParams.get("id")?.trim().slice(0, 120);
  if (!id) {
    return NextResponse.json({ error: "Comment id is required." }, { status: 400 });
  }

  const sql = getNeonClient();
  let deletedFromNeon = false;
  if (sql) {
    try {
      await ensureCommentsTable(sql);
      await sql`DELETE FROM comments WHERE id = ${id}`;
      deletedFromNeon = true;
    } catch (err) {
      console.warn("Failed deleting comment from Neon, using file fallback:", err);
    }
  }

  if (!deletedFromNeon) {
    const remaining = readLocalComments().filter((c) => c.id !== id);
    writeLocalComments(remaining);
  }

  return NextResponse.json({ success: true, id });
}
