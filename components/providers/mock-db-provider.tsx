"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  loadRuntimeStoreFromServer,
  registerMockDbClientPersist,
} from "@/lib/mock-db/client-sync";

export function MockDbProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadRuntimeStoreFromServer()
      .catch((error) => {
        console.error("[runtime-store] load failed:", error);
      })
      .finally(() => {
        if (cancelled) return;
        registerMockDbClientPersist();
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-full items-center justify-center bg-background text-sm text-muted-foreground">
        Loading workspace…
      </div>
    );
  }

  return children;
}
