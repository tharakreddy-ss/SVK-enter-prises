import { NextResponse } from "next/server";
import {
  applyMockDbPatch,
  MOCK_DB_KEYS,
  serializeMockDb,
  type MockDbKey,
} from "@/lib/mock-db";
import {
  hydrateMockDbFromMongo,
  persistMockDbKeys,
} from "@/lib/mock-db/persist";

export const runtime = "nodejs";

export async function GET() {
  await hydrateMockDbFromMongo();
  return NextResponse.json(serializeMockDb());
}

export async function PUT(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const patch = body as Partial<Record<MockDbKey, unknown>>;
  const keys = MOCK_DB_KEYS.filter((key) => key in patch);
  if (keys.length === 0) {
    return NextResponse.json({ ok: true });
  }

  applyMockDbPatch(patch, { silent: true });
  try {
    await persistMockDbKeys(keys);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Persist failed";
    console.error("[runtime-store] PUT failed:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
