import { prisma } from "@/lib/prisma";

export const ledgerService = {
  async listRecent(limit = 20) {
    return prisma.ledgerEntry.findMany({
      take: limit,
      orderBy: { entryDate: "desc" },
      include: { customer: true },
    });
  },
};
