import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mock-db";
import { hydrateMockDbFromMongo } from "@/lib/mock-db/persist";

/**
 * Customer pricing endpoint — selling rates only (no cost / purchase price).
 * Single source of truth = mockDb.materials (same as Materials / Pricing modules).
 */
export async function GET() {
  await hydrateMockDbFromMongo();
  const prices = mockDb.materials
    .filter((m) => m.status === "Active")
    .map((m) => ({
      id: m.id,
      sku: m.sku,
      name: m.name,
      brand: m.brand,
      category: m.category,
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
