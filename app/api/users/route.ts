import { NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/lib/auth/db";
import { getSession } from "@/lib/auth/getSession";
import { hashPassword } from "@/lib/auth/password";

/** GET /api/users — list all users (super_admin only) */
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { DB } = await getEnv();
  const users = await DB.prepare(
    "SELECT id, username, role, created_at FROM users ORDER BY created_at DESC"
  ).all<{ id: string; username: string; role: string; created_at: string }>();

  return NextResponse.json({ users: users.results });
}

/** POST /api/users — create a new user (super_admin only) */
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const role = typeof body.role === "string" && body.role === "super_admin" ? "super_admin" : "staff";

  if (!username || !password) {
    return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
  }

  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const { DB } = await getEnv();

  const existing = await DB.prepare("SELECT id FROM users WHERE username = ?").bind(username).first();
  if (existing) {
    return NextResponse.json({ error: "A user with that username already exists." }, { status: 409 });
  }

  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);
  const createdAt = new Date().toISOString();

  await DB.prepare(
    "INSERT INTO users (id, username, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)"
  ).bind(id, username, passwordHash, role, createdAt).run();

  return NextResponse.json({ user: { id, username, role, created_at: createdAt } }, { status: 201 });
}
