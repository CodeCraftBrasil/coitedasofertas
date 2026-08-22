import { dealCategories } from "./categories";
import type { Deal } from "./types";

export function pickRelatedDeals(deals: Deal[], id: string, limit = 4) {
  const current = deals.find((deal) => deal.id === id);
  if (!current) return [];
  const cats = new Set(dealCategories(current));
  return deals
    .filter((deal) => deal.id !== id && deal.status === "active")
    .sort((a, b) => {
      const aHit = dealCategories(a).some((cat) => cats.has(cat)) ? 1 : 0;
      const bHit = dealCategories(b).some((cat) => cats.has(cat)) ? 1 : 0;
      return bHit - aHit || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .slice(0, limit);
}
