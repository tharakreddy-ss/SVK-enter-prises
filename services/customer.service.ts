import { prisma } from "@/lib/prisma";

export const customerService = {
  async list() {
    return prisma.customer.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
  },

  async countActive() {
    return prisma.customer.count({ where: { isActive: true } });
  },
};
