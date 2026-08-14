import "server-only";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  applyMockDbPatch,
  MOCK_DB_KEYS,
  serializeMockDb,
  type MockDbKey,
} from "@/lib/mock-db";

function asJson(items: unknown): Prisma.InputJsonValue {
  return items as Prisma.InputJsonValue;
}

export async function persistMockDbKeys(keys: MockDbKey[]) {
  if (keys.length === 0) return;
  const payload = serializeMockDb(keys);
  await Promise.all(
    keys.map((name) =>
      prisma.runtimeCollection.upsert({
        where: { name },
        create: { name, items: asJson(payload[name] ?? []) },
        update: { items: asJson(payload[name] ?? []) },
      }),
    ),
  );
}

async function loadCollections(): Promise<Partial<Record<MockDbKey, unknown>> | null> {
  const rows = await prisma.runtimeCollection.findMany();
  if (rows.length === 0) return null;
  const patch: Partial<Record<MockDbKey, unknown>> = {};
  for (const row of rows) {
    if (MOCK_DB_KEYS.includes(row.name as MockDbKey)) {
      patch[row.name as MockDbKey] = row.items;
    }
  }
  return patch;
}

export async function hydrateMockDbFromMongo() {
  try {
    const patch = await loadCollections();
    if (!patch) {
      await persistMockDbKeys([...MOCK_DB_KEYS]);
      return;
    }
    applyMockDbPatch(patch, { silent: true });
  } catch (error) {
    console.error("[runtime-store] hydrate failed:", error);
  }
}

export async function withMockDbRead<T>(fn: () => T | Promise<T>): Promise<T> {
  await hydrateMockDbFromMongo();
  return fn();
}

export async function withMockDbWrite<T>(
  keys: MockDbKey[],
  fn: () => T | Promise<T>,
): Promise<T> {
  await hydrateMockDbFromMongo();
  const result = await fn();
  try {
    await persistMockDbKeys(keys);
  } catch (error) {
    console.error("[runtime-store] persist failed:", error);
  }
  return result;
}
