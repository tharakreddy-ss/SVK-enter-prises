"use client";

import {
  applyMockDbPatch,
  mockDb,
  MOCK_DB_KEYS,
  serializeMockDb,
  setMockDbPersistHandler,
  type MockDbKey,
} from "@/lib/mock-db";

export async function loadRuntimeStoreFromServer() {
  const res = await fetch("/api/runtime-store", { cache: "no-store" });
  if (!res.ok) return;
  const data = (await res.json()) as Partial<Record<MockDbKey, unknown>>;
  applyMockDbPatch(data, { silent: true });
}

export function registerMockDbClientPersist() {
  setMockDbPersistHandler((keys) => {
    const payload = serializeMockDb(keys);
    void fetch("/api/runtime-store", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch((error) => {
      console.error("[runtime-store] client persist failed:", error);
    });
  });
}

export { mockDb, MOCK_DB_KEYS };
