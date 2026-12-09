import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Owner sign-in for /owner/prices. The owner types OWNER_PASSWORD once; the server answers
 * with a signed, httpOnly session cookie scoped to /api/owner. No secret ever goes in a URL
 * or in browser storage. Changing OWNER_PASSWORD in Vercel signs everyone out, because the
 * cookie signature is derived from it.
 */
export const OWNER_SESSION_COOKIE = "sb_owner_session";
export const OWNER_SESSION_PATH = "/api/owner";
export const OWNER_SESSION_MAX_AGE = 12 * 60 * 60; // seconds
const MIN_PASSWORD_LENGTH = 12;

export type OwnerAuthResult = { ok: true } | { ok: false; status: 401 | 403 | 503; error: string };

function configuredPassword(): string | null {
  const password = process.env.OWNER_PASSWORD;
  return password && password.length >= MIN_PASSWORD_LENGTH ? password : null;
}

const NOT_CONFIGURED: OwnerAuthResult = {
  ok: false,
  status: 503,
  error: `OWNER_PASSWORD is not set (or shorter than ${MIN_PASSWORD_LENGTH} characters) in the environment.`,
};

function sameBytes(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

function sign(password: string, expiresAt: number) {
  return createHmac("sha256", password).update(`owner-session:${expiresAt}`).digest("base64url");
}

/** Slows down password guessing. */
const penalty = () => new Promise((resolve) => setTimeout(resolve, 800));

/**
 * Rejects cross-site writes. Browsers always send Origin on POST/PUT/DELETE; it must
 * match the host the request came to. (The SameSite=Strict cookie already blocks most
 * of this; the check is a second lock.)
 */
export function checkSameOrigin(request: Request): OwnerAuthResult {
  const origin = request.headers.get("origin");
  if (!origin) return { ok: true };
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    if (host && new URL(origin).host === host) return { ok: true };
  } catch {
    // malformed Origin header
  }
  return { ok: false, status: 403, error: "Cross-site request refused." };
}

/** Checks a typed password. On success returns the cookie value to set. */
export async function checkOwnerPassword(
  provided: unknown,
): Promise<{ ok: true; session: string } | Extract<OwnerAuthResult, { ok: false }>> {
  const password = configuredPassword();
  if (!password) return NOT_CONFIGURED as Extract<OwnerAuthResult, { ok: false }>;

  if (typeof provided === "string" && provided.length > 0 && provided.length <= 200 && sameBytes(provided, password)) {
    const expiresAt = Date.now() + OWNER_SESSION_MAX_AGE * 1000;
    return { ok: true, session: `${expiresAt}.${sign(password, expiresAt)}` };
  }

  await penalty();
  return { ok: false, status: 401, error: "Wrong password." };
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return null;
}

/** Verifies the owner session cookie on an /api/owner request. */
export function checkOwnerSession(request: Request): OwnerAuthResult {
  const password = configuredPassword();
  if (!password) return NOT_CONFIGURED;

  const signedOut: OwnerAuthResult = { ok: false, status: 401, error: "Please sign in." };
  const value = readCookie(request, OWNER_SESSION_COOKIE);
  if (!value) return signedOut;

  const [rawExpiry, signature] = value.split(".");
  const expiresAt = Number(rawExpiry);
  if (!signature || !Number.isSafeInteger(expiresAt) || expiresAt <= Date.now()) return signedOut;
  if (expiresAt > Date.now() + OWNER_SESSION_MAX_AGE * 1000) return signedOut;
  if (!sameBytes(signature, sign(password, expiresAt))) return signedOut;

  return { ok: true };
}
