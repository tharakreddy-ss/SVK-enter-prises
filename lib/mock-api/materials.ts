import { mockDb } from "@/lib/mock-db";
import type { Material } from "@/types/dashboard";
import type { MaterialEditInput } from "@/lib/validations/material-edit";
import { materialEditSchema } from "@/lib/validations/material-edit";
import type { MaterialCreateInput } from "@/lib/validations/material-create";
import { materialCreateSchema } from "@/lib/validations/material-create";

function soldFromSales(materialId: string) {
  return mockDb.sales
    .filter((s) => s.materialId === materialId)
    .reduce((sum, s) => sum + s.quantity, 0);
}

function nextSku(category: Material["category"]) {
  const prefix =
    category === "Cement" ? "CEM" : category === "Iron" ? "IRN" : "FRT";
  const seq = String(mockDb.materials.length + 1).padStart(4, "0");
  return `${prefix}-${seq}`;
}

const CATEGORY_EMOJI: Record<Material["category"], string> = {
  Cement: "🧱",
  Iron: "⚙️",
  Fertilizer: "🌾",
  Sand: "🏖️",
  Bricks: "🧱",
  Pipes: "🔧",
  Paint: "🎨",
  Hardware: "🔩",
};

const UNIT_MAP: Record<string, string> = {
  Bag: "bag",
  Kg: "kg",
  Ton: "ton",
  Piece: "pcs",
};

export function createMaterial(raw: MaterialCreateInput): Material {
  const data = materialCreateSchema.parse(raw);
  const remaining = Math.max(0, data.actualStock - data.soldStock);
  const id = `m${Date.now().toString(36)}`;

  const material: Material = {
    id,
    sku: nextSku(data.category),
    name: data.name.trim(),
    brand: data.brand,
    category: data.category,
    purchasePrice: data.purchasePrice,
    sellingPrice: data.sellingPrice,
    openingStock: data.actualStock,
    recordedSoldStock: data.soldStock,
    stock: remaining,
    minStock: Math.max(1, Math.round(data.actualStock * 0.15)),
    unit: UNIT_MAP[data.unit] ?? data.unit.toLowerCase(),
    status: "Active",
    imageEmoji: CATEGORY_EMOJI[data.category] ?? "📦",
    gstPercent: data.gstPercent,
    supplier: data.supplier?.trim() || "—",
    supplierPhone: data.supplierPhone?.trim() || "",
    supplierAddress: data.supplierAddress?.trim() || "",
    description: data.description?.trim() || "",
    notes: data.notes?.trim() || "",
    imageUrl: data.imageUrl || "",
    imageName: data.imageName || "",
    imageSize: data.imageSize || 0,
    lastUpdated: new Date().toISOString(),
  };

  mockDb.materials = [...mockDb.materials, material];
  return material;
}

export function updateMaterialPrice(
  id: string,
  input: {
    purchasePrice: number;
    sellingPrice: number;
    gstPercent: number;
    status: "Active" | "Inactive";
    updatedBy?: string;
  },
): Material {
  const index = mockDb.materials.findIndex((m) => m.id === id);
  if (index < 0) throw new Error("Material not found");

  const current = mockDb.materials[index];
  const updatedBy = input.updatedBy ?? "SVK Admin";

  const historyEntry = {
    id: `pu-${Date.now()}`,
    materialId: id,
    oldPurchase: current.purchasePrice,
    newPurchase: input.purchasePrice,
    oldSell: current.sellingPrice,
    newSell: input.sellingPrice,
    changedAt: new Date().toISOString(),
    updatedBy,
    reason: "Manual price update",
  };

  mockDb.priceHistory = [historyEntry, ...mockDb.priceHistory];

  const updated: Material = {
    ...current,
    purchasePrice: input.purchasePrice,
    sellingPrice: input.sellingPrice,
    gstPercent: input.gstPercent,
    status: input.status,
    lastUpdated: historyEntry.changedAt,
    lastUpdatedBy: updatedBy,
  };

  mockDb.materials = [
    ...mockDb.materials.slice(0, index),
    updated,
    ...mockDb.materials.slice(index + 1),
  ];
  return updated;
}

/** Mutates in-memory mock DB — swap for Prisma later. */
export function updateMaterial(
  id: string,
  raw: MaterialEditInput,
): Material {
  const data = materialEditSchema.parse(raw);
  const index = mockDb.materials.findIndex((m) => m.id === id);
  if (index < 0) {
    throw new Error("Material not found");
  }

  const current = mockDb.materials[index];
  const sold = soldFromSales(id) + (current.recordedSoldStock ?? 0);
  const openingStock = data.remainingStock + sold;

  const updated: Material = {
    ...current,
    name: data.name,
    brand: data.brand,
    purchasePrice: data.purchasePrice,
    sellingPrice: data.sellingPrice,
    gstPercent: data.gstPercent,
    status: data.status,
    supplier: data.supplier,
    description: data.description ?? "",
    openingStock,
    stock: data.remainingStock,
    imageUrl: data.imageUrl ?? current.imageUrl ?? "",
    imageName: data.imageName ?? current.imageName ?? "",
    imageSize: data.imageSize ?? current.imageSize ?? 0,
    lastUpdated: new Date().toISOString(),
  };

  mockDb.materials = [
    ...mockDb.materials.slice(0, index),
    updated,
    ...mockDb.materials.slice(index + 1),
  ];
  return updated;
}

export function deleteMaterial(id: string): void {
  const index = mockDb.materials.findIndex((m) => m.id === id);
  if (index < 0) {
    throw new Error("Material not found");
  }
  mockDb.materials = mockDb.materials.filter((m) => m.id !== id);
  mockDb.priceHistory = mockDb.priceHistory.filter((p) => p.materialId !== id);
}

export function getMaterialById(id: string) {
  return mockDb.materials.find((m) => m.id === id) ?? null;
}

export function previewNextSku(category: Material["category"]) {
  return nextSku(category);
}
