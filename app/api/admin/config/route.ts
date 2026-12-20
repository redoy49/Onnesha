import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { isAdminAuthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const key = (process.env.GEMINI_API_KEY || "").trim();

  return NextResponse.json({
    success: true,
    hasGeminiKey: Boolean(key),
  });
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const geminiApiKey = body?.geminiApiKey;
    if (!geminiApiKey || typeof geminiApiKey !== "string") {
      return NextResponse.json({ success: false, error: "Invalid API key" }, { status: 400 });
    }

    const cleanKey = geminiApiKey.trim();
    if (!cleanKey || /[\r\n]/.test(cleanKey)) {
      return NextResponse.json({ success: false, error: "Invalid API key format" }, { status: 400 });
    }

    if (process.env.VERCEL === "1") {
      return NextResponse.json(
        {
          success: false,
          error: "On Vercel, update GEMINI_API_KEY in Project Settings → Environment Variables.",
        },
        { status: 400 }
      );
    }

    process.env.GEMINI_API_KEY = cleanKey;

    // Persist to local .env.local (development/self-hosted only)
    const envPath = path.join(process.cwd(), ".env.local");
    let content = "";
    if (fs.existsSync(envPath)) {
      content = fs.readFileSync(envPath, "utf-8");
      if (/^GEMINI_API_KEY=/m.test(content)) {
        content = content.replace(/^GEMINI_API_KEY=.*/gm, () => `GEMINI_API_KEY=${cleanKey}`);
      } else {
        content = `${content.trimEnd()}\nGEMINI_API_KEY=${cleanKey}\n`;
      }
    } else {
      content = `# Local Environment\nGEMINI_API_KEY=${cleanKey}\n`;
    }

    fs.writeFileSync(envPath, content, "utf-8");

    return NextResponse.json({
      success: true,
      message: "Gemini API key saved to .env.local and activated in memory.",
      hasGeminiKey: true,
    });
  } catch (err: any) {
    console.error("Save config error:", err);
    return NextResponse.json({ success: false, error: err.message || "Failed to save key" }, { status: 500 });
  }
}
