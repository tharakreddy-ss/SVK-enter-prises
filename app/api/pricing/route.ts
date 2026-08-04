import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mock-db";

/**
 * Customer Mobile App pricing endpoint.
 * Single source of truth = mockDb.materials (same as Materials / Pricing modules).
 * Swap this handler to Prisma later without changing the response shape.
 */
export async function GET() {
  const prices = mockDb.materials
    .filter((m) => m.status === "Active")
    .map((m) => ({
      id: m.id,
      sku: m.sku,
      name: m.name,
      brand: m.brand,
      category: m.category,
      purchasePrice: m.purchasePrice,
      sellingPrice: m.sellingPrice,
      gstPercent: m.gstPercent,
      unit: m.unit,
      imageUrl: m.imageUrl || null,
      lastUpdated: m.lastUpdated,
      lastUpdatedBy: m.lastUpdatedBy ?? null,
    }));

  return NextResponse.json({
    source: "materials",
    updatedAt: new Date().toISOString(),
    count: prices.length,
    data: prices,
  });
}
