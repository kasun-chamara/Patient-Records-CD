import { NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/lib/auth/db";
import { getSession } from "@/lib/auth/getSession";

/** GET /api/patients — list patients with optional search and pagination */
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { DB } = await getEnv();
  const q = request.nextUrl.searchParams.get("q")?.trim().toLowerCase() || "";
  const page = Math.max(1, Number(request.nextUrl.searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(request.nextUrl.searchParams.get("limit")) || 10));
  const offset = (page - 1) * limit;

  let patients;
  let total;

  if (q) {
    const countResult = await DB.prepare(
      "SELECT COUNT(*) as count FROM patients WHERE LOWER(name) LIKE ? OR LOWER(id_no) LIKE ?"
    ).bind(`%${q}%`, `%${q}%`).first<{ count: number }>();
    total = countResult?.count ?? 0;

    patients = await DB.prepare(
      "SELECT * FROM patients WHERE LOWER(name) LIKE ? OR LOWER(id_no) LIKE ? ORDER BY created_at DESC LIMIT ? OFFSET ?"
    ).bind(`%${q}%`, `%${q}%`, limit, offset).all();
  } else {
    const countResult = await DB.prepare(
      "SELECT COUNT(*) as count FROM patients"
    ).first<{ count: number }>();
    total = countResult?.count ?? 0;

    patients = await DB.prepare(
      "SELECT * FROM patients ORDER BY created_at DESC LIMIT ? OFFSET ?"
    ).bind(limit, offset).all();
  }

  return NextResponse.json({
    patients: patients.results,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
}

/** POST /api/patients — create a new patient */
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  if (!body.name) {
    return NextResponse.json({ error: "Patient name is required." }, { status: 400 });
  }

  const { DB } = await getEnv();

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await DB.prepare(
    `INSERT INTO patients (id, name, age, address, id_no, phone, visit, diagnosis, note, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    id,
    body.name,
    body.age || null,
    body.address || "",
    body.idNo || "",
    body.phone || "",
    body.visit || "",
    body.diagnosis || "",
    body.note || "",
    session.userId,
    now,
    now
  ).run();

  return NextResponse.json({
    patient: { id, ...body, created_by: session.userId, created_at: now, updated_at: now }
  }, { status: 201 });
}
