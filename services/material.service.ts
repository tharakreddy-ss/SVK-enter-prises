import { prisma } from "@/lib/prisma";
import {
  materialSchema,
  type MaterialInput,
} from "@/lib/validations/material";

export class ServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ServiceError";
  }
}

export const materialService = {
  async list(includeInactive = false) {
    return prisma.material.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: { name: "asc" },
    });
  },

  async getById(id: string) {
    return prisma.material.findUnique({ where: { id } });
  },

  async create(raw: MaterialInput) {
    const data = materialSchema.parse(raw);
    const existing = await prisma.material.findUnique({
      where: { sku: data.sku },
    });
    if (existing) {
      throw new ServiceError("A material with this SKU already exists");
    }
    return prisma.material.create({ data });
  },

  async update(id: string, raw: MaterialInput) {
    const data = materialSchema.parse(raw);
    const existing = await prisma.material.findFirst({
      where: { sku: data.sku, NOT: { id } },
    });
    if (existing) {
      throw new ServiceError("A material with this SKU already exists");
    }
    return prisma.material.update({ where: { id }, data });
  },

  async setActive(id: string, isActive: boolean) {
    return prisma.material.update({
      where: { id },
      data: { isActive },
    });
  },

  async countActive() {
    return prisma.material.count({ where: { isActive: true } });
  },
};
