import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { mockDb } from "@/lib/mock-db";
import { hydrateMockDbFromMongo } from "@/lib/mock-db/persist";
import type { Customer } from "@/types/dashboard";

const COOKIE = "svk_customer_session";
const MAX_AGE = 60 * 60 * 24 * 14; // 14 days

function secret() {
  return (
    process.env.AUTH_SECRET ||
    process.env.JWT_SECRET ||
    "svk-customer-dev-secret"
  );
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function encode(customerId: string) {
  const body = Buffer.from(
    JSON.stringify({ id: customerId, t: Date.now() }),
    "utf8",
  ).toString("base64url");
  return `${body}.${sign(body)}`;
}

function decode(token: string): string | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as { id?: string };
    return parsed.id ?? null;
  } catch {
    return null;
  }
}

export async function getCustomerSession(): Promise<Customer | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  const id = decode(raw);
  if (!id) return null;
  await hydrateMockDbFromMongo();
  const customer = mockDb.customers.find((c) => c.id === id) ?? null;
  if (!customer || customer.status !== "Active") return null;
  return customer;
}

export async function setCustomerSession(customerId: string) {
  const jar = await cookies();
  jar.set(COOKIE, encode(customerId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearCustomerSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

/** Demo PIN = last 4 digits of phone */
export function customerPinForPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.slice(-4);
}

export function findCustomerByPhone(phone: string) {
  const digits = phone.replace(/\D/g, "").slice(-10);
  return (
    mockDb.customers.find(
      (c) => c.phone.replace(/\D/g, "").slice(-10) === digits,
    ) ?? null
  );
}
