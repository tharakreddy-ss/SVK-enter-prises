export const APP_NAME = "SVK ERP";
export const APP_TAGLINE = "Trading operations for SVK Enterprises";

/** Company profile used in A4 print headers / footers across ERP modules */
export const COMPANY = {
  legalName: "SVK Enterprises",
  tradeName: "SVK ERP",
  logoText: "SV",
  tagline: "Cement · Iron · Fertilizers",
  address: "Auto Nagar, Guntur, Andhra Pradesh 522001",
  phone: "+91 98765 43210",
  email: "accounts@svkenterprises.in",
  gstin: "37AABCSVKERP1Z9",
  website: "www.svkenterprises.in",
} as const;

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/materials", label: "Materials" },
  { href: "/pricing", label: "Pricing" },
  { href: "/customers", label: "Customers" },
  { href: "/sales", label: "Sales" },
  { href: "/ledger", label: "Ledger" },
  { href: "/reports", label: "Reports" },
  { href: "/users", label: "Users" },
  { href: "/settings", label: "Settings" },
] as const;

export const MATERIAL_UNITS = ["pcs", "kg", "m", "ltr", "box", "roll", "bag"] as const;
