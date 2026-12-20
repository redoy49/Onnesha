import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export const ADMIN_SESSION_COOKIE = "onnesha_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const SIGNING_CONTEXT = "onnesha-admin-session-v1:";

export interface AdminSessionPayload {
  role: "admin";
  iat: number;
  exp: number;
}

const LEGACY_ADMIN_SECRET_KEY = ["NEXT", "PUBLIC", "ADMIN", "SECRET"].join("_");

/**
 * Server-only lookup for the admin secret.
 * Falls back to NEXT_PUBLIC_ADMIN_SECRET strictly on the server via dynamic
 * lookup so Next.js/Turbopack does not inline it at build time and existing
 * deployments continue working until migrated to ADMIN_SECRET.
 * Never returns a hardcoded fallback password.
 */
export function getAdminSecret(): string | null {
  const runtimeEnv = process.env as Record<string, string | undefined>;
  const primary = (runtimeEnv.ADMIN_SECRET || "").trim();
  const legacy = (runtimeEnv[LEGACY_ADMIN_SECRET_KEY] || "").trim();
  return primary || legacy || null;
}

export function getCronSecret(): string | null {
  const secret = (process.env.CRON_SECRET || "").trim();
  return secret || null;
}

/**
 * Timing-safe string comparison using SHA-256 digests so comparison time
 * does not leak secret length or prefix matches.
 */
export function safeEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash("sha256").update(a, "utf8").digest();
  const digestB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function getSigningKey(secret: string): Buffer {
  return crypto
    .createHash("sha256")
    .update(`${SIGNING_CONTEXT}${secret}`, "utf8")
    .digest();
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto
    .createHmac("sha256", getSigningKey(secret))
    .update(payloadB64, "utf8")
    .digest("base64url");
}

export function createAdminSessionToken(secret?: string): string {
  const activeSecret = (secret ?? getAdminSecret() ?? "").trim();
  if (!activeSecret) {
    throw new Error("Admin secret is not configured on the server.");
  }

  const now = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    role: "admin",
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(payloadB64, activeSecret);
  return `${payloadB64}.${signature}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const secret = getAdminSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = signPayload(payloadB64, secret);
  if (!safeEqual(providedSig, expectedSig)) return false;

  try {
    const raw = Buffer.from(payloadB64, "base64url").toString("utf8");
    const parsed = JSON.parse(raw) as Partial<AdminSessionPayload>;
    const now = Math.floor(Date.now() / 1000);
    return (
      parsed.role === "admin" &&
      typeof parsed.exp === "number" &&
      parsed.exp > now &&
      typeof parsed.iat === "number" &&
      parsed.iat <= now + 60
    );
  } catch {
    return false;
  }
}

export function verifyAdminPassword(candidate: string | undefined | null): boolean {
  if (!candidate) return false;
  const secret = getAdminSecret();
  if (!secret) return false;
  return safeEqual(candidate.trim(), secret);
}

export function extractHeaderToken(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization");
  if (authHeader) {
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (match && match[1].trim()) {
      return match[1].trim();
    }
  }

  const customHeader =
    req.headers.get("x-admin-token") ||
    req.headers.get("x-admin-secret") ||
    req.headers.get("x-admin-key");
  if (customHeader && customHeader.trim()) {
    return customHeader.trim();
  }

  return null;
}

export function isAdminAuthorized(req: NextRequest): boolean {
  const sessionCookie = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (verifyAdminSessionToken(sessionCookie)) {
    return true;
  }

  const headerToken = extractHeaderToken(req);
  if (headerToken && verifyAdminPassword(headerToken)) {
    return true;
  }

  return false;
}

export function isCronOrAdminAuthorized(req: NextRequest): boolean {
  if (isAdminAuthorized(req)) {
    return true;
  }

  const cronSecret = getCronSecret();
  const headerToken = extractHeaderToken(req);
  if (cronSecret && headerToken && safeEqual(headerToken, cronSecret)) {
    return true;
  }

  return false;
}

function shouldUseSecureCookie(req: NextRequest): boolean {
  if (process.env.VERCEL === "1") return true;
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedProto === "https") return true;
  if (req.nextUrl.protocol === "https:") return true;
  const host = req.nextUrl.hostname;
  if (
    process.env.NODE_ENV === "production" &&
    host !== "localhost" &&
    host !== "127.0.0.1" &&
    host !== "::1" &&
    host !== "[::1]"
  ) {
    return true;
  }
  return false;
}

export function setAdminSessionCookie(res: NextResponse, req: NextRequest): void {
  const token = createAdminSessionToken();
  res.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(req),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie(res: NextResponse, req: NextRequest): void {
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(req),
    path: "/",
    maxAge: 0,
  });
}
