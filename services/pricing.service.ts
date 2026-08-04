/** Pricing helpers — expand when price lists / tiers ship. */
export const pricingService = {
  margin(costPrice: number, sellPrice: number) {
    if (costPrice <= 0) return 0;
    return ((sellPrice - costPrice) / costPrice) * 100;
  },
};
