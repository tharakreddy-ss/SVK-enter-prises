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

function nextSku(categoryName: string) {
  const prefix = categoryName
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, "X");
  const seq = String(mockDb.materials.length + 1).padStart(4, "0");
  return `${prefix}-${seq}`;
}

const CATEGORY_EMOJI: Record<string, string> = {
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
  const category = mockDb.categories.find((c) => c.id === data.categoryId);
  if (!category) throw new Error("Category not found");
  const subCategory = mockDb.subCategories.find(
    (s) => s.id === data.subCategoryId && s.categoryId === data.categoryId,
  );
  if (!subCategory) throw new Error("Sub category not found for this category");

  const id = `m${Date.now().toString(36)}`;
  const stock = Math.max(0, data.actualStock);

  const material: Material = {
    id,
    sku: nextSku(category.name),
    name: data.name.trim(),
    brand: data.brand.trim(),
    category: category.name,
    categoryId: category.id,
    subCategoryId: subCategory.id,
    subCategory: subCategory.name,
    purchasePrice: data.purchasePrice,
    sellingPrice: data.sellingPrice,
    openingStock: stock,
    recordedSoldStock: 0,
    stock,
    minStock: Math.max(0, data.lowStockThreshold),
    unit: UNIT_MAP[data.unit] ?? data.unit.toLowerCase(),
    status: "Active",
    imageEmoji: CATEGORY_EMOJI[category.name] ?? "📦",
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

export function previewNextSku(categoryName: string) {
  return nextSku(categoryName);
}
