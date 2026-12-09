import { cookies } from "next/headers";
import {
  OWNER_SESSION_COOKIE,
  OWNER_SESSION_MAX_AGE,
  OWNER_SESSION_PATH,
  checkOwnerPassword,
  checkSameOrigin,
} from "@/lib/server/owner-auth";
import { readJson } from "@/lib/server/request";

const noStore = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" };

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: noStore });
}

/** Owner sign-in: { password } in the body, never in the URL. Sets the session cookie. */
export async function POST(request: Request) {
  const origin = checkSameOrigin(request);
  if (!origin.ok) return json({ error: origin.error }, origin.status);

  const body = await readJson(request);
  const result = await checkOwnerPassword(body?.password);
  if (!result.ok) return json({ error: result.error }, result.status);

  (await cookies()).set(OWNER_SESSION_COOKIE, result.session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: OWNER_SESSION_PATH,
    maxAge: OWNER_SESSION_MAX_AGE,
  });
  return json({ ok: true });
}

/** Sign out. */
export async function DELETE(request: Request) {
  const origin = checkSameOrigin(request);
  if (!origin.ok) return json({ error: origin.error }, origin.status);

  (await cookies()).set(OWNER_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: OWNER_SESSION_PATH,
    maxAge: 0,
  });
  return json({ ok: true });
}
