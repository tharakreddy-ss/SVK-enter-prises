import { COMPANY } from "@/lib/constants";

/** Primary customer website navigation */
export const SITE_NAV = [
  { href: "/store", label: "Store" },
  { href: "/order", label: "Order materials" },
  { href: "/orders", label: "My orders" },
  { href: "/directions", label: "Directions" },
  { href: "/profile", label: "Profile" },
] as const;

export const SITE_SECONDARY_NAV = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "Help" },
] as const;

export const PRODUCT_LINES = [
  {
    id: "cement",
    name: "Cement",
    blurb:
      "OPC and specialty bags stocked for pours, plaster, and site batches — ready when crews need them.",
    image:
      "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Stacks of cement bags in a materials warehouse",
  },
  {
    id: "iron",
    name: "Iron & steel",
    blurb:
      "Rods, sections, and yard staples for fabricators and contractors across Guntur.",
    image:
      "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Steel reinforcement bars stacked at a construction yard",
  },
  {
    id: "fertilizers",
    name: "Fertilizers",
    blurb:
      "Reliable agri inputs for farms and dealers — consistent supply through the season.",
    image:
      "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Green crop field representing agricultural fertilizer supply",
  },
] as const;

export const HERO = {
  image:
    "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=2000&q=80",
  imageAlt: "Construction site materials and structure under open sky",
  brand: COMPANY.legalName,
  headline: "Order yard materials online.",
  support:
    "Browse the store, place material orders, track history, and find directions to Auto Nagar — mapped to our ERP counter.",
} as const;

export const STORE_HOURS = [
  { day: "Mon – Sat", hours: "8:00 AM – 8:00 PM" },
  { day: "Sunday", hours: "8:00 AM – 1:00 PM" },
] as const;

export const FAQ_ITEMS = [
  {
    q: "How do I sign in?",
    a: "Open Profile and sign in with your registered phone. Demo PIN is the last 4 digits of that phone (e.g. 9876543201 → 3201).",
  },
  {
    q: "Where do my website orders go?",
    a: "Orders appear instantly in Admin and Super Admin under Website Orders for confirmation and dispatch.",
  },
  {
    q: "Are store rates final?",
    a: "Rates mirror the yard catalog and can move with market stock. Staff confirm before loading.",
  },
  {
    q: "Can I get a GST invoice?",
    a: `Yes. Keep GSTIN on your profile. Our GSTIN is ${COMPANY.gstin}.`,
  },
  {
    q: "How do I find the yard?",
    a: "Use Directions for map, address, and open hours for Auto Nagar, Guntur.",
  },
] as const;
