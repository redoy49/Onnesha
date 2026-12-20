import { NextRequest, NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  getAdminSecret,
  isAdminAuthorized,
  setAdminSessionCookie,
  verifyAdminPassword,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store, private" };

export async function GET(req: NextRequest) {
  const authenticated = isAdminAuthorized(req);
  return NextResponse.json(
    {
      authenticated,
      role: authenticated ? "admin" : "reader",
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  if (!getAdminSecret()) {
    return NextResponse.json(
      { success: false, error: "Server admin secret is not configured." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let candidate = "";
  try {
    const body = (await req.json()) as { password?: unknown; secret?: unknown };
    if (typeof body?.password === "string") {
      candidate = body.password;
    } else if (typeof body?.secret === "string") {
      candidate = body.secret;
    }
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!candidate.trim()) {
    return NextResponse.json(
      { success: false, error: "Admin secret key is required." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!verifyAdminPassword(candidate)) {
    return NextResponse.json(
      { success: false, error: "Invalid admin secret key. Access denied." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const res = NextResponse.json(
    {
      success: true,
      authenticated: true,
      role: "admin",
    },
    { headers: NO_STORE_HEADERS }
  );
  setAdminSessionCookie(res, req);
  return res;
}

export async function DELETE(req: NextRequest) {
  const res = NextResponse.json(
    {
      success: true,
      authenticated: false,
      role: "reader",
    },
    { headers: NO_STORE_HEADERS }
  );
  clearAdminSessionCookie(res, req);
  return res;
}
