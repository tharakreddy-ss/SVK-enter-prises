import { getDashboardAnalytics } from "@/services/dashboard-analytics.service";
import { mockDb } from "@/lib/mock-db";

/**
 * Mock API layer — swap implementations to Prisma/Postgres later
 * without changing UI consumers.
 */
export const mockApi = {
  async getDashboard() {
    return getDashboardAnalytics();
  },
  async getCustomers() {
    return mockDb.customers;
  },
  async getMaterials() {
    return mockDb.materials;
  },
  async updateMaterial(id: string, data: Parameters<typeof import("./materials").updateMaterial>[1]) {
    const { updateMaterial } = await import("./materials");
    return updateMaterial(id, data);
  },
  async updateMaterialPrice(
    id: string,
    data: Parameters<typeof import("./materials").updateMaterialPrice>[1],
  ) {
    const { updateMaterialPrice } = await import("./materials");
    return updateMaterialPrice(id, data);
  },
  async deleteMaterial(id: string) {
    const { deleteMaterial } = await import("./materials");
    return deleteMaterial(id);
  },
  async getPricing() {
    return mockDb.materials
      .filter((m) => m.status === "Active")
      .map((m) => ({
        id: m.id,
        name: m.name,
        sellingPrice: m.sellingPrice,
        purchasePrice: m.purchasePrice,
        gstPercent: m.gstPercent,
        lastUpdated: m.lastUpdated,
      }));
  },
  async getSales(limit?: number) {
    return typeof limit === "number"
      ? mockDb.sales.slice(0, limit)
      : mockDb.sales;
  },
  async getLedger() {
    return mockDb.ledger;
  },
  async getPriceHistory() {
    return mockDb.priceHistory;
  },
  async getUsers() {
    return mockDb.users;
  },
  async getNotifications() {
    return mockDb.notifications;
  },
  async getActivities() {
    return mockDb.activities;
  },
};
