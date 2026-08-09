"use client";

import {
  LayoutDashboard,
  Package,
  Users,
  BookOpen,
  BarChart3,
  Settings,
  ShoppingCart,
  Shield,
  Truck,
  ClipboardPlus,
  IdCard,
  Landmark,
  Inbox,
  PackageCheck,
} from "lucide-react";
import { AppSidebar, type SidebarNavItem } from "@/components/sidebar/app-sidebar";

/** Admin portal nav — mirrors Super Admin without Manage Admins */
const ADMIN_NAV: SidebarNavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    href: "/place-order",
    label: "Place an Order",
    icon: ClipboardPlus,
  },
  {
    href: "/materials",
    label: "Materials",
    icon: Package,
    children: [
      { href: "/materials", label: "Catalog" },
      { href: "/materials/new", label: "Add Material" },
    ],
  },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/web-orders", label: "Website Orders", icon: PackageCheck },
  { href: "/enquiries", label: "Web Enquiries", icon: Inbox },
  { href: "/staff", label: "Staff", icon: IdCard },
  { href: "/suppliers", label: "Suppliers", icon: Truck },
  { href: "/sales", label: "Sales", icon: ShoppingCart },
  { href: "/ledger", label: "Ledger", icon: BookOpen },
  {
    href: "/finance/revenue",
    label: "Finance",
    icon: Landmark,
    children: [
      { href: "/finance/revenue", label: "Revenue" },
      { href: "/finance/expenses", label: "Expenses" },
      { href: "/finance/profit-loss", label: "Profit & Loss" },
    ],
  },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  return (
    <AppSidebar
      items={ADMIN_NAV}
      homeHref="/dashboard"
      brandSubtitle="Admin Portal"
      layoutId="admin-active-pill"
    />
  );
}

const SUPER_ADMIN_NAV: SidebarNavItem[] = [
  { href: "/super-admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    href: "/super-admin/place-order",
    label: "Place an Order",
    icon: ClipboardPlus,
  },
  {
    href: "/super-admin/admins",
    label: "Manage Admins",
    icon: Shield,
    badge: "SA",
  },
  {
    href: "/super-admin/materials",
    label: "Materials",
    icon: Package,
    children: [
      { href: "/super-admin/materials", label: "Catalog" },
      { href: "/super-admin/materials/new", label: "Add Material" },
    ],
  },
  { href: "/super-admin/customers", label: "Customers", icon: Users },
  { href: "/super-admin/web-orders", label: "Website Orders", icon: PackageCheck },
  { href: "/super-admin/enquiries", label: "Web Enquiries", icon: Inbox },
  { href: "/super-admin/staff", label: "Staff", icon: IdCard },
  { href: "/super-admin/suppliers", label: "Suppliers", icon: Truck },
  { href: "/super-admin/sales", label: "Sales", icon: ShoppingCart },
  { href: "/super-admin/ledger", label: "Ledger", icon: BookOpen },
  {
    href: "/super-admin/finance/revenue",
    label: "Finance",
    icon: Landmark,
    children: [
      { href: "/super-admin/finance/revenue", label: "Revenue" },
      { href: "/super-admin/finance/expenses", label: "Expenses" },
      { href: "/super-admin/finance/profit-loss", label: "Profit & Loss" },
    ],
  },
  { href: "/super-admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/super-admin/settings", label: "System Settings", icon: Settings },
];

export function SuperAdminSidebar() {
  return (
    <AppSidebar
      items={SUPER_ADMIN_NAV}
      homeHref="/super-admin/dashboard"
      brandSubtitle="Super Admin Portal"
      brandBadge="SA"
      layoutId="super-admin-active-pill"
    />
  );
}
