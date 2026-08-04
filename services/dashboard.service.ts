import { materialService } from "@/services/material.service";
import { customerService } from "@/services/customer.service";
import { prisma } from "@/lib/prisma";

export const dashboardService = {
  async getStats() {
    const [materials, customers, users, materialsList] = await Promise.all([
      materialService.countActive(),
      customerService.countActive(),
      prisma.user.count(),
      materialService.list(),
    ]);

    const stockValue = materialsList.reduce(
      (sum, m) => sum + m.quantityOnHand * m.costPrice,
      0,
    );

    return {
      materials,
      customers,
      users,
      stockValue,
    };
  },
};
