import { mockDb } from "@/lib/mock-db";
import type { CatalogCategory, CatalogSubCategory } from "@/types/dashboard";
import {
  categoryCreateSchema,
  subCategoryCreateSchema,
  type CategoryCreateInput,
  type SubCategoryCreateInput,
} from "@/lib/validations/catalog";

function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

export function listCategories() {
  return [...mockDb.categories].sort((a, b) => a.name.localeCompare(b.name));
}

export function listSubCategories(categoryId?: string) {
  const rows = categoryId
    ? mockDb.subCategories.filter((s) => s.categoryId === categoryId)
    : [...mockDb.subCategories];
  return rows.sort((a, b) => a.name.localeCompare(b.name));
}

export function getCategoryById(id: string) {
  return mockDb.categories.find((c) => c.id === id) ?? null;
}

export function createCategory(raw: CategoryCreateInput): CatalogCategory {
  const data = categoryCreateSchema.parse(raw);
  const name = normalizeName(data.name);
  const exists = mockDb.categories.some(
    (c) => c.name.toLowerCase() === name.toLowerCase(),
  );
  if (exists) throw new Error("A category with this name already exists");

  const category: CatalogCategory = {
    id: `cat-${Date.now().toString(36)}`,
    name,
    description: data.description?.trim() || "",
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  mockDb.categories = [...mockDb.categories, category];
  return category;
}

export function createSubCategory(
  raw: SubCategoryCreateInput,
): CatalogSubCategory {
  const data = subCategoryCreateSchema.parse(raw);
  const category = getCategoryById(data.categoryId);
  if (!category) throw new Error("Category not found");

  const name = normalizeName(data.name);
  const exists = mockDb.subCategories.some(
    (s) =>
      s.categoryId === data.categoryId &&
      s.name.toLowerCase() === name.toLowerCase(),
  );
  if (exists) {
    throw new Error("A sub category with this name already exists in the category");
  }

  const subCategory: CatalogSubCategory = {
    id: `sub-${Date.now().toString(36)}`,
    categoryId: data.categoryId,
    name,
    description: data.description?.trim() || "",
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  mockDb.subCategories = [...mockDb.subCategories, subCategory];
  return subCategory;
}

export function getCatalogModuleData() {
  const categories = listCategories();
  const subCategories = listSubCategories();
  const materialCounts = new Map<string, number>();
  const subMaterialCounts = new Map<string, number>();

  for (const m of mockDb.materials) {
    if (m.categoryId) {
      materialCounts.set(m.categoryId, (materialCounts.get(m.categoryId) ?? 0) + 1);
    } else {
      const byName = categories.find(
        (c) => c.name.toLowerCase() === String(m.category).toLowerCase(),
      );
      if (byName) {
        materialCounts.set(byName.id, (materialCounts.get(byName.id) ?? 0) + 1);
      }
    }
    if (m.subCategoryId) {
      subMaterialCounts.set(
        m.subCategoryId,
        (subMaterialCounts.get(m.subCategoryId) ?? 0) + 1,
      );
    }
  }

  return {
    categories: categories.map((c) => ({
      ...c,
      subCategoryCount: subCategories.filter((s) => s.categoryId === c.id).length,
      materialCount: materialCounts.get(c.id) ?? 0,
    })),
    subCategories: subCategories.map((s) => {
      const parent = categories.find((c) => c.id === s.categoryId);
      return {
        ...s,
        categoryName: parent?.name ?? "—",
        materialCount: subMaterialCounts.get(s.id) ?? 0,
      };
    }),
    cards: {
      categories: categories.length,
      activeCategories: categories.filter((c) => c.isActive).length,
      subCategories: subCategories.length,
      materials: mockDb.materials.length,
    },
  };
}

export type CatalogTreeMaterial = {
  id: string;
  name: string;
  brand: string;
  sku: string;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  status: "Active" | "Inactive";
  imageEmoji: string;
  imageUrl?: string;
  gstPercent: number;
};

function catalogRemainingStock(materialId: string) {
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

function toCatalogMaterial(m: (typeof mockDb.materials)[number]): CatalogTreeMaterial {
  return {
    id: m.id,
    name: m.name,
    brand: m.brand,
    sku: m.sku,
    unit: m.unit,
    purchasePrice: m.purchasePrice,
    sellingPrice: m.sellingPrice,
    stock: catalogRemainingStock(m.id),
    status: m.status,
    imageEmoji: m.imageEmoji,
    imageUrl: m.imageUrl,
    gstPercent: m.gstPercent,
  };
}

export function getMaterialsCatalogTree() {
  const catalog = getCatalogModuleData();
  const tree = catalog.categories.map((category) => {
    const subs = catalog.subCategories.filter((s) => s.categoryId === category.id);
    return {
      ...category,
      subCategories: subs.map((sub) => {
        const materials: CatalogTreeMaterial[] = mockDb.materials
          .filter((m) => {
            if (m.subCategoryId) return m.subCategoryId === sub.id;
            return (
              m.categoryId === category.id &&
              (m.subCategory ?? "").toLowerCase() === sub.name.toLowerCase()
            );
          })
          .map(toCatalogMaterial);
        return { ...sub, materials };
      }),
      ungroupedMaterials: mockDb.materials
        .filter((m) => {
          const inCategory =
            m.categoryId === category.id ||
            (!m.categoryId &&
              m.category.toLowerCase() === category.name.toLowerCase());
          if (!inCategory) return false;
          if (!m.subCategoryId && !m.subCategory) return true;
          return !subs.some(
            (s) =>
              s.id === m.subCategoryId ||
              s.name.toLowerCase() === (m.subCategory ?? "").toLowerCase(),
          );
        })
        .map(toCatalogMaterial),
    };
  });

  return {
    tree,
    cards: catalog.cards,
    categories: catalog.categories,
  };
}
