import { mockDb } from "@/lib/mock-db";
import { getMaterialById } from "@/lib/mock-api/materials";
import { getSellableMaterialsTree } from "@/lib/mock-api/sales";

export type Availability = "in_stock" | "limited" | "ask";

export type PublicMaterial = {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  categoryId?: string;
  categoryName?: string;
  subCategoryId?: string;
  subCategory?: string;
  unit: string;
  sellingPrice: number;
  gstPercent: number;
  stock: number;
  availability: Availability;
  imageEmoji: string;
  imageUrl?: string;
  description?: string;
  lastUpdated: string;
};

export type PublicSellableTree = ReturnType<typeof getPublicSellableTree>;

function remainingStock(materialId: string) {
  const material = mockDb.materials.find((m) => m.id === materialId);
  if (!material) return 0;
  const fromSales = mockDb.sales
    .filter((s) => s.materialId === materialId)
    .reduce((sum, s) => sum + s.quantity, 0);
  return Math.max(
    0,
    material.openingStock - fromSales - (material.recordedSoldStock ?? 0),
  );
}

function toAvailability(stock: number, minStock: number): Availability {
  if (stock <= 0) return "ask";
  if (stock <= minStock) return "limited";
  return "in_stock";
}

/** Same category → subcategory → material mapping as Place Order (no cost price). */
export function getPublicSellableTree() {
  return getSellableMaterialsTree().map((category) => ({
    id: category.id,
    name: category.name,
    subCategories: category.subCategories.map((sub) => ({
      id: sub.id,
      name: sub.name,
      materials: sub.materials.map((m) => {
        const full = getMaterialById(m.id);
        const stock = m.stock;
        return {
          id: m.id,
          sku: m.sku,
          name: m.name,
          brand: m.brand,
          category: category.name,
          categoryId: category.id,
          categoryName: category.name,
          subCategoryId: sub.id,
          subCategory: sub.name,
          unit: m.unit,
          sellingPrice: m.sellingPrice,
          gstPercent: m.gstPercent,
          stock,
          availability: toAvailability(stock, full?.minStock ?? 0),
          imageEmoji: m.imageEmoji,
          imageUrl: m.imageUrl,
          description: full?.description,
          lastUpdated: full?.lastUpdated ?? "",
        } satisfies PublicMaterial;
      }),
    })),
  }));
}

export function listPublicMaterials(opts?: {
  category?: string;
  q?: string;
}): PublicMaterial[] {
  const q = opts?.q?.trim().toLowerCase() ?? "";
  const category = opts?.category?.trim().toLowerCase() ?? "";
  const flat = getPublicSellableTree().flatMap((cat) =>
    cat.subCategories.flatMap((sub) => sub.materials),
  );

  return flat
    .filter((m) => {
      if (category && m.category.toLowerCase() !== category) return false;
      if (!q) return true;
      const hay = `${m.name} ${m.brand} ${m.sku} ${m.category} ${m.subCategory ?? ""}`.toLowerCase();
      return hay.includes(q);
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getPublicMaterial(id: string): PublicMaterial | null {
  const m = getMaterialById(id);
  if (!m || m.status !== "Active") return null;
  const stock = remainingStock(m.id);
  const category =
    mockDb.categories.find((c) => c.id === m.categoryId)?.name ?? m.category;
  const subCategory =
    mockDb.subCategories.find((s) => s.id === m.subCategoryId)?.name ??
    m.subCategory;

  return {
    id: m.id,
    sku: m.sku,
    name: m.name,
    brand: m.brand,
    category,
    categoryId: m.categoryId,
    categoryName: category,
    subCategoryId: m.subCategoryId,
    subCategory,
    unit: m.unit,
    sellingPrice: m.sellingPrice,
    gstPercent: m.gstPercent,
    stock,
    availability: toAvailability(stock, m.minStock),
    imageEmoji: m.imageEmoji,
    imageUrl: m.imageUrl,
    description: m.description,
    lastUpdated: m.lastUpdated,
  };
}

export function listPublicCategories() {
  return getPublicSellableTree().map((c) => ({
    id: c.id,
    name: c.name,
    description: "",
    count: c.subCategories.reduce((n, s) => n + s.materials.length, 0),
  }));
}

export function availabilityLabel(a: Availability) {
  if (a === "in_stock") return "In stock";
  if (a === "limited") return "Limited";
  return "Ask for availability";
}
