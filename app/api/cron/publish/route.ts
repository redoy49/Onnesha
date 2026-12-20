import { NextRequest, NextResponse } from "next/server";
import { runAutomatedPublishingPipeline } from "@/lib/ai/automation-agent";
import { getAutomationConfig, updateAutomationConfig } from "@/lib/ai/automation-config";
import { isCronOrAdminAuthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // Allow up to 300 seconds for deep research + writing

// Concurrency lock to prevent duplicate concurrent runs
let isPipelineRunning = false;

export async function GET(req: NextRequest) {
  if (!isCronOrAdminAuthorized(req)) {
    return NextResponse.json(
      {
        success: false,
        error: "Unauthorized: Provide a valid CRON_SECRET or Admin credentials.",
      },
      { status: 401 }
    );
  }

  const config = await getAutomationConfig();
  if (!config.enabled) {
    return NextResponse.json({
      success: true,
      skipped: true,
      message: "Daily automation is currently paused in dashboard configuration.",
      config,
    });
  }

  const effectiveTopic = config.pendingTopic?.trim() || "";
  if (!effectiveTopic) {
    return NextResponse.json({
      success: true,
      skipped: true,
      message: "No title provided. Automation stays off until you provide a title.",
      config,
    });
  }

  if (isPipelineRunning) {
    return NextResponse.json(
      {
        success: false,
        error: "An automation run is already in progress. Please wait for it to complete.",
      },
      { status: 429 }
    );
  }

  try {
    isPipelineRunning = true;
    const result = await runAutomatedPublishingPipeline({
      customTopic: effectiveTopic,
    });
    if (result.success) {
      await updateAutomationConfig({ pendingTopic: "" });
    }
    return NextResponse.json(result);
  } finally {
    isPipelineRunning = false;
  }
}

export async function POST(req: NextRequest) {
  if (!isCronOrAdminAuthorized(req)) {
    return NextResponse.json(
      {
        success: false,
        error: "Unauthorized: Provide a valid CRON_SECRET or Admin credentials.",
      },
      { status: 401 }
    );
  }

  if (isPipelineRunning) {
    return NextResponse.json(
      {
        success: false,
        error: "An automation run is already in progress. Please wait for it to complete.",
      },
      { status: 429 }
    );
  }

  let customTopic: string | undefined = undefined;
  let forceDraft = false;
  let customApiKey: string | undefined = undefined;
  let customConfig = undefined;

  try {
    const json = await req.json();
    if (json && typeof json === "object") {
      customTopic = typeof json.customTopic === "string" ? json.customTopic : undefined;
      forceDraft = Boolean(json.forceDraft);
      customApiKey = typeof json.apiKey === "string" ? json.apiKey : undefined;
      customConfig = json.customConfig || (json.enabled !== undefined ? json : undefined);
    }
  } catch {
    // Body is optional
  }

  const config = await getAutomationConfig();
  const trimmedCustom = (customTopic || "").trim();
  const trimmedPending = (config.pendingTopic || "").trim();
  const usedPendingTopic = !trimmedCustom && Boolean(trimmedPending);
  const effectiveTopic = trimmedCustom || trimmedPending;
  if (!effectiveTopic) {
    return NextResponse.json(
      {
        success: false,
        skipped: true,
        error: "No title provided. Automation stays off until you provide a title.",
      },
      { status: 400 }
    );
  }
  customTopic = effectiveTopic;

  const isStream =
    req.nextUrl.searchParams.get("stream") === "true" ||
    req.headers.get("accept")?.includes("text/event-stream");

  if (isStream) {
    const encoder = new TextEncoder();
    let isStreamActive = true;
    let heartbeat: NodeJS.Timeout | null = null;

    const stream = new ReadableStream({
      async start(controller) {
        const send = (data: any) => {
          if (!isStreamActive) return;
          try {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
          } catch {
            isStreamActive = false;
          }
        };

        // Keep-alive heartbeat every 5s so long-running deep research doesn't drop the HTTP socket
        heartbeat = setInterval(() => {
          if (!isStreamActive) {
            if (heartbeat) clearInterval(heartbeat);
            return;
          }
          try {
            controller.enqueue(encoder.encode(`: ping\n\n`));
          } catch {
            isStreamActive = false;
            if (heartbeat) clearInterval(heartbeat);
          }
        }, 5000);

        try {
          isPipelineRunning = true;
          const result = await runAutomatedPublishingPipeline({
            customTopic,
            forceDraft,
            apiKey: customApiKey,
            customConfig,
            onProgress: (step, message, sourcesCount) => {
              send({ type: "progress", step, message, sourcesCount });
            },
          });
          if (result.success && usedPendingTopic) {
            await updateAutomationConfig({ pendingTopic: "" });
          }
          send({ type: "completed", result });
          if (isStreamActive) {
            try {
              controller.close();
            } catch {}
          }
        } catch (err: any) {
          send({ type: "error", error: err.message || "Failed execution" });
          if (isStreamActive) {
            try {
              controller.close();
            } catch {}
          }
        } finally {
          isStreamActive = false;
          if (heartbeat) clearInterval(heartbeat);
          isPipelineRunning = false;
        }
      },
      cancel() {
        isStreamActive = false;
        if (heartbeat) clearInterval(heartbeat);
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  }

  try {
    isPipelineRunning = true;
    const result = await runAutomatedPublishingPipeline({
      customTopic,
      forceDraft,
      apiKey: customApiKey,
      customConfig,
    });
    if (result.success && usedPendingTopic) {
      await updateAutomationConfig({ pendingTopic: "" });
    }
    return NextResponse.json(result);
  } finally {
    isPipelineRunning = false;
  }
}
