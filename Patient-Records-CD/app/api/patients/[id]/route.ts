import { NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/lib/auth/db";
import { getSession } from "@/lib/auth/getSession";

/** PUT /api/patients/[id] — update a patient */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  if (!body.name) {
    return NextResponse.json({ error: "Patient name is required." }, { status: 400 });
  }

  const { DB } = await getEnv();
  const now = new Date().toISOString();

  await DB.prepare(
    `UPDATE patients SET name=?, age=?, address=?, id_no=?, phone=?, visit=?, diagnosis=?, note=?, updated_at=?
     WHERE id=?`
  ).bind(
    body.name,
    body.age || null,
    body.address || "",
    body.idNo || "",
    body.phone || "",
    body.visit || "",
    body.diagnosis || "",
    body.note || "",
    now,
    id
  ).run();

  return NextResponse.json({ ok: true });
}

/** DELETE /api/patients/[id] — delete a patient */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { DB } = await getEnv();

  await DB.prepare("DELETE FROM patients WHERE id = ?").bind(id).run();

  return NextResponse.json({ ok: true });
}
