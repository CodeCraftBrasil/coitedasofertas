import { fetchMercadoLivreById, searchMercadoLivre } from "./ml";
import { deleteDeal, getSettings, listDeals, patchDeal, upsertDeal } from "./store";
import type { Deal } from "./types";

function huntList(terms: string) {
  return terms
    .split(/[\n,]/)
    .map((term) => term.trim())
    .filter(Boolean);
}

function toAutoDeal(draft: Omit<Deal, "id" | "createdAt" | "clicks" | "featured" | "coupon" | "comment" | "affiliateUrl" | "source">): Deal {
  const now = new Date().toISOString();
  return {
    id: draft.mlbId,
    ...draft,
    affiliateUrl: "",
    coupon: "",
    comment: "",
    featured: false,
    clicks: 0,
    createdAt: now,
    updatedAt: now,
    source: "auto",
  };
}

export async function refreshAndRotate() {
  const settings = await getSettings();
  const deals = await listDeals();
  let updated = 0;
  let expired = 0;
  let added = 0;
  let removed = 0;

  for (const deal of deals) {
    try {
      const fresh = await fetchMercadoLivreById(deal.mlbId);
      const dead = fresh.status !== "active" || !fresh.price;
      await upsertDeal({
        ...deal,
        ...fresh,
        id: deal.id,
        coupon: deal.coupon,
        comment: deal.comment,
        affiliateUrl: deal.affiliateUrl,
        category: deal.category,
        categories: deal.categories,
        featured: deal.featured,
        clicks: deal.clicks,
        createdAt: deal.createdAt,
        source: deal.source || "manual",
        status: dead ? "expired" : fresh.status,
      });
      if (dead) expired += 1;
      else updated += 1;
    } catch {
      await patchDeal(deal.id, { status: "expired" });
      expired += 1;
    }
  }

  const terms = settings.autoHunt ? huntList(settings.huntTerms) : [];
  if (terms.length) {
    const existing = new Set((await listDeals()).map((deal) => deal.mlbId));
    for (const term of terms) {
      const found = await searchMercadoLivre(term, 4);
      for (const draft of found) {
        if (existing.has(draft.mlbId)) continue;
        await upsertDeal(toAutoDeal(draft));
        existing.add(draft.mlbId);
        added += 1;
      }
    }
  }

  const afterHunt = await listDeals();
  for (const deal of afterHunt) {
    if (deal.status !== "active" && deal.source === "auto") {
      await deleteDeal(deal.id);
      removed += 1;
    }
  }

  const live = await listDeals();
  const max = settings.maxDeals || 24;
  if (live.length > max) {
    const autoOldest = live
      .filter((deal) => deal.source === "auto" && !deal.featured)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    let over = live.length - max;
    for (const deal of autoOldest) {
      if (over <= 0) break;
      await deleteDeal(deal.id);
      removed += 1;
      over -= 1;
    }
  }

  return { updated, expired, added, removed, total: (await listDeals()).length };
}
