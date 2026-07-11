import { NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/lib/auth/db";
import { hashPassword, verifyPassword, isLegacyMd5Hash } from "@/lib/auth/password";
import { createSessionToken, SESSION_COOKIE } from "@/lib/auth/session";

const DAY_SECONDS = 60 * 60 * 24;

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const remember = Boolean(body.remember);

  if (!username || !password) {
    return NextResponse.json(
      { error: "Enter your username and password to continue." },
      { status: 400 }
    );
  }

  const { DB, AUTH_SECRET } = await getEnv();

  const user = await DB.prepare(
    "SELECT id, username, password_hash, role FROM users WHERE username = ?"
  )
    .bind(username)
    .first<{ id: string; username: string; password_hash: string; role: string }>();

  // Same generic error whether the username doesn't exist or the password is wrong —
  // a login attempt shouldn't be usable to enumerate registered usernames.
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return NextResponse.json({ error: "Incorrect username or password." }, { status: 401 });
  }

  // If this account's password was just reset by hand with a raw MD5 hash, upgrade it
  // to the normal PBKDF2 format now that we've confirmed the password is correct — the
  // MD5 value only ever exists briefly, between a manual reset and the next login.
  if (isLegacyMd5Hash(user.password_hash)) {
    const upgraded = await hashPassword(password);
    await DB.prepare("UPDATE users SET password_hash = ? WHERE id = ?")
      .bind(upgraded, user.id)
      .run();
  }

  const maxAge = remember ? DAY_SECONDS * 30 : DAY_SECONDS;
  const token = await createSessionToken(
    { userId: user.id, username: user.username, role: user.role },
    AUTH_SECRET,
    maxAge
  );

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  return response;
}