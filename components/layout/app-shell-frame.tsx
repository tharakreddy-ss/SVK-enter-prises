"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useUiStore } from "@/store/ui-store";

const SIDEBAR_EXPANDED = 260;
const SIDEBAR_COLLAPSED = 80;

type Props = {
  sidebar: React.ReactNode;
  navbar: React.ReactNode;
  children: React.ReactNode;
};

/**
 * ERP shell: fixed sidebar + fixed navbar, only main content scrolls.
 */
export function AppShellFrame({ sidebar, navbar, children }: Props) {
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);
  const mobileSidebarOpen = useUiStore((s) => s.mobileSidebarOpen);
  const closeMobileSidebar = useUiStore((s) => s.closeMobileSidebar);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileSidebar();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileSidebarOpen, closeMobileSidebar]);

  const desktopWidth = sidebarCollapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED;

  return (
    <div className="flex h-dvh max-h-dvh overflow-hidden bg-background">
      <motion.div
        aria-hidden
        initial={false}
        animate={{ width: desktopWidth }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="hidden shrink-0 md:block"
      />

      {sidebar}

      {mobileSidebarOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-[1px] md:hidden"
          onClick={closeMobileSidebar}
        />
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="shrink-0">{navbar}</div>
        <div className="portal-canvas flex min-h-0 flex-1 overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
