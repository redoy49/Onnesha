import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";
import { isAdminAuthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

interface InquiryRow {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  created_at_label: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.json");
let memoryInquiries: ContactInquiry[] = [];
let neonInquiriesTableInitialized = false;

// Per-IP sliding-window rate limiter (3 inquiries per 15 minutes)
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 3;
const inquiryRateMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (inquiryRateMap.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (prev.length >= RATE_LIMIT_MAX) {
    inquiryRateMap.set(ip, prev);
    return true;
  }
  prev.push(now);
  inquiryRateMap.set(ip, prev);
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
    console.warn("Could not initialize Neon client for inquiries:", err);
    return null;
  }
}

async function ensureInquiriesTable(sql: NonNullable<ReturnType<typeof getNeonClient>>) {
  if (neonInquiriesTableInitialized) return;
  await sql`
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      topic TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at_label TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;
  neonInquiriesTableInitialized = true;
}

function readLocalInquiries(): ContactInquiry[] {
  try {
    if (fs.existsSync(INQUIRIES_FILE)) {
      const raw = fs.readFileSync(INQUIRIES_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn("Error reading inquiries.json:", err);
  }
  return memoryInquiries;
}

function writeLocalInquiries(items: ContactInquiry[]) {
  memoryInquiries = items;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(items.slice(0, 500), null, 2), "utf-8");
  } catch (err) {
    console.warn("Error writing inquiries.json:", err);
  }
}

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json(
      { error: "Unauthorized: Admin privileges required." },
      { status: 401 }
    );
  }

  const sql = getNeonClient();
  if (sql) {
    try {
      await ensureInquiriesTable(sql);
      const rows = (await sql`
        SELECT id, name, email, topic, message, created_at_label
        FROM inquiries
        ORDER BY created_at DESC
        LIMIT 200
      `) as InquiryRow[];
      return NextResponse.json({
        inquiries: rows.map((r) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          topic: r.topic,
          message: r.message,
          createdAt: r.created_at_label,
        })),
      });
    } catch (err) {
      console.warn("Failed fetching inquiries from Neon, using file fallback:", err);
    }
  }

  return NextResponse.json({ inquiries: readLocalInquiries().slice(0, 200) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Honeypot anti-spam trap
    if (typeof body?.companyWebsite === "string" && body.companyWebsite.trim().length > 0) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    const clientIp = getClientIp(req);
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: "Too many messages sent recently. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : "";
    const email = typeof body?.email === "string" ? body.email.trim().slice(0, 120) : "";
    const topic = typeof body?.topic === "string" ? body.topic.trim().slice(0, 60) : "General";
    const message = typeof body?.message === "string" ? body.message.trim().slice(0, 2000) : "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const inquiry: ContactInquiry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      email,
      topic: topic || "General",
      message,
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
        await ensureInquiriesTable(sql);
        await sql`
          INSERT INTO inquiries (id, name, email, topic, message, created_at_label)
          VALUES (${inquiry.id}, ${inquiry.name}, ${inquiry.email}, ${inquiry.topic}, ${inquiry.message}, ${inquiry.createdAt})
        `;
        savedToNeon = true;
      } catch (err) {
        console.warn("Failed saving inquiry to Neon, using file fallback:", err);
      }
    }

    if (!savedToNeon) {
      const existing = readLocalInquiries();
      writeLocalInquiries([inquiry, ...existing]);
    }

    return NextResponse.json({ success: true, inquiry }, { status: 201 });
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
    return NextResponse.json({ error: "Inquiry id is required." }, { status: 400 });
  }

  const sql = getNeonClient();
  let deletedFromNeon = false;
  if (sql) {
    try {
      await ensureInquiriesTable(sql);
      await sql`DELETE FROM inquiries WHERE id = ${id}`;
      deletedFromNeon = true;
    } catch (err) {
      console.warn("Failed deleting inquiry from Neon, using file fallback:", err);
    }
  }

  if (!deletedFromNeon) {
    const remaining = readLocalInquiries().filter((item) => item.id !== id);
    writeLocalInquiries(remaining);
  }

  return NextResponse.json({ success: true, id });
}
