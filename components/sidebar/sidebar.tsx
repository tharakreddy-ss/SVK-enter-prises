"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Users,
  BookOpen,
  BarChart3,
  UserCog,
  Settings,
  ChevronLeft,
  ChevronRight,
  Tags,
  ShoppingCart,
  ChevronDown,
} from "lucide-react";
import { useEffect, useState } from "react";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/helpers";
import { useUiStore } from "@/store/ui-store";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  children?: { href: string; label: string }[];
};

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    href: "/materials",
    label: "Materials",
    icon: Package,
    badge: "!",
    children: [
      { href: "/materials", label: "All Materials" },
      { href: "/materials/new", label: "Add Material" },
    ],
  },
  { href: "/pricing", label: "Pricing", icon: Tags },
  { href: "/customers", label: "Customers", icon: Users, badge: 10 },
  { href: "/sales", label: "Sales", icon: ShoppingCart },
  { href: "/ledger", label: "Ledger", icon: BookOpen },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/users", label: "Users", icon: UserCog },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const {
    sidebarCollapsed,
    toggleSidebar,
    mobileSidebarOpen,
    closeMobileSidebar,
  } = useUiStore();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    "/materials": true,
  });
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    closeMobileSidebar();
  }, [pathname, closeMobileSidebar]);

  // Desktop can collapse; mobile drawer is always full-width with labels
  const collapsed = isDesktop && sidebarCollapsed;

  return (
    <motion.aside
      animate={{ width: collapsed ? 80 : 260 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex h-dvh max-h-dvh flex-col border-r border-slate-800/80 bg-sidebar text-sidebar-foreground",
        "overflow-hidden transition-transform duration-300 ease-out",
        mobileSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
      )}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
        <Link href="/dashboard" className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white shadow-lg shadow-teal-900/40">
            SV
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2 }}
                className="min-w-0"
              >
                <div className="truncate text-sm font-semibold tracking-tight text-white">
                  {APP_NAME}
                </div>
                <div className="truncate text-[11px] text-slate-400">
                  Enterprise Suite
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Link>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain p-3">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const hasChildren = !!item.children?.length;
          const expanded = openMenus[item.href];

          return (
            <div key={item.href}>
              <div className="flex items-center gap-1">
                <Link
                  href={item.href}
                  className={cn(
                    "group relative flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200",
                    active
                      ? "bg-primary text-white shadow-md shadow-teal-900/30"
                      : "text-slate-300 hover:bg-white/5 hover:text-white",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="active-pill"
                      className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-emerald-300"
                    />
                  )}
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                      active && "text-white",
                    )}
                  />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex-1 truncate"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {!collapsed && item.badge != null && (
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                        active
                          ? "bg-white/20 text-white"
                          : "bg-amber-500/20 text-amber-300",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
                {hasChildren && !collapsed && (
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenus((s) => ({
                        ...s,
                        [item.href]: !s[item.href],
                      }))
                    }
                    className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
                  >
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        expanded && "rotate-180",
                      )}
                    />
                  </button>
                )}
              </div>
              <AnimatePresence>
                {hasChildren && expanded && !collapsed && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="ml-4 overflow-hidden border-l border-white/10 pl-3"
                  >
                    {item.children!.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          "mt-1 block rounded-lg px-3 py-2 text-xs transition",
                          pathname === child.href
                            ? "bg-white/10 text-white"
                            : "text-slate-400 hover:bg-white/5 hover:text-slate-200",
                        )}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={toggleSidebar}
        className="absolute -right-3 top-20 hidden h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-slate-600 shadow-md hover:text-primary dark:text-slate-300 md:flex"
        aria-label="Toggle sidebar"
      >
        {collapsed ? (
          <ChevronRight className="h-3.5 w-3.5" />
        ) : (
          <ChevronLeft className="h-3.5 w-3.5" />
        )}
      </button>
    </motion.aside>
  );
}
