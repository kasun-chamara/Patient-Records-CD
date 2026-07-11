import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getEnv } from "./db";
import { verifySessionToken, SESSION_COOKIE, SessionPayload } from "./session";

/**
 * Reads and verifies the session cookie. Returns null if missing/invalid — does not redirect.
 * Safe to call from Server Components and Route Handlers (Node runtime under OpenNext).
 * Do not call this from middleware.ts — middleware runs on the edge runtime, which is a
 * different, more restricted execution context than the rest of the app under the adapter.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const { AUTH_SECRET } = await getEnv();
  return verifySessionToken(token, AUTH_SECRET);
}

/** Use at the top of a protected layout or page. Redirects to /login if there's no valid session. */
export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}
