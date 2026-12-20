import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getAutomationConfig,
  updateAutomationConfig,
  getAutomationLogs,
  clearAutomationLogs,
  AutomationConfig,
} from "@/lib/ai/automation-config";
import { isCronOrAdminAuthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

const AutomationConfigPatchSchema = z.object({
  enabled: z.boolean().optional(),
  scheduleTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour HH:MM format (00:00-23:59).")
    .optional(),
  timezone: z
    .string()
    .min(1)
    .max(64)
    .refine(isValidTimeZone, "Invalid IANA timezone.")
    .optional(),
  language: z.enum(["bn", "en"]).optional(),
  niche: z.string().max(300).optional(),
  targetKeywords: z.array(z.string().max(100)).max(50).optional(),
  preferredEngine: z
    .enum(["chatgpt", "claude", "gemini", "grok", "kimi", "deepseek"])
    .optional(),
  researchProvider: z
    .enum(["gemini-grounding", "tavily", "smart-offline"])
    .optional(),
  targetWordCount: z.number().int().min(300).max(5000).optional(),
  autoPublish: z.boolean().optional(),
  pendingTopic: z.string().max(300).optional(),
});

export async function GET(req: NextRequest) {
  if (!isCronOrAdminAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Admin privileges required." },
      { status: 401 }
    );
  }

  try {
    const config = await getAutomationConfig();
    const logs = await getAutomationLogs(30);

    return NextResponse.json({
      success: true,
      config,
      logs,
    });
  } catch (err) {
    console.error("GET /api/cron/config error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch automation config" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!isCronOrAdminAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Admin privileges required." },
      { status: 401 }
    );
  }

  try {
    const json = await req.json();
    const parsed = AutomationConfigPatchSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid automation configuration payload.",
          details: parsed.error.format(),
        },
        { status: 400 }
      );
    }

    const updated = await updateAutomationConfig(parsed.data as Partial<AutomationConfig>);

    return NextResponse.json({
      success: true,
      config: updated,
    });
  } catch (err) {
    console.error("POST /api/cron/config error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to update automation config" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isCronOrAdminAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: Admin privileges required." },
      { status: 401 }
    );
  }

  try {
    await clearAutomationLogs();
    return NextResponse.json({
      success: true,
      message: "Automation history cleared successfully.",
    });
  } catch (err) {
    console.error("DELETE /api/cron/config error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to clear automation history" },
      { status: 500 }
    );
  }
}
