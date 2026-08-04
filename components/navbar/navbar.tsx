"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Bell,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  PanelRight,
  LogOut,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/ui-store";
import { cn } from "@/lib/helpers";

type Props = {
  userName?: string | null;
  notificationCount?: number;
  signOutAction: () => Promise<void>;
};

export function Navbar({ userName, notificationCount = 0, signOutAction }: Props) {
  const { theme, setTheme } = useTheme();
  const { toggleRightPanel, rightPanelOpen, toggleMobileSidebar } = useUiStore();

  return (
    <header className="glass relative z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border/80 px-4 md:px-6">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="shrink-0 md:hidden"
        onClick={toggleMobileSidebar}
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="relative max-w-md min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder="Search invoices, customers, materials…"
          className="h-10 w-full rounded-xl border border-border bg-white/80 pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:bg-card"
        />
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleRightPanel}
          className={cn(rightPanelOpen && "bg-primary/10 text-primary")}
          aria-label="Toggle insights panel"
        >
          <PanelRight className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
        >
          <Sun className="h-4 w-4 dark:hidden" />
          <Moon className="hidden h-4 w-4 dark:block" />
        </Button>

        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="h-4 w-4" />
          {notificationCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
              {notificationCount}
            </span>
          )}
        </Button>

        <Link href="/settings">
          <Button variant="ghost" size="icon" aria-label="Settings">
            <Settings className="h-4 w-4" />
          </Button>
        </Link>

        <div className="ml-1 hidden items-center gap-2 rounded-xl border border-border bg-white/70 px-2 py-1.5 dark:bg-card sm:flex">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-xs font-semibold text-primary">
            {(userName ?? "A").slice(0, 1).toUpperCase()}
          </div>
          <div className="pr-1">
            <div className="text-xs font-semibold leading-none">{userName ?? "Admin"}</div>
            <div className="mt-1 text-[10px] text-muted-foreground">Administrator</div>
          </div>
          <Link href="/profile" className="rounded-lg p-1.5 hover:bg-muted">
            <User className="h-3.5 w-3.5 text-muted-foreground" />
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-lg p-1.5 hover:bg-muted"
              aria-label="Sign out"
            >
              <LogOut className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
