import { promises as fs } from "fs";
import path from "path";
import { dealCategories } from "./categories";
import { pickRelatedDeals } from "./related";
import type { Deal, Settings, StoreData } from "./types";

const DATA_PATH = path.join(process.cwd(), "data", "deals.json");

export const defaultSettings: Settings = {
  whatsappUrl: "https://chat.whatsapp.com/HcbHmJeeGsYGQL7vIhya57",
  telegramUrl: "https://t.me/+DGWcWuJ4iDM0ZTc5",
  instagramUrl: "",
  xUrl: "",
  featuredCouponCode: "",
  featuredCouponLabel: "Cupom Mercado Livre",
  featuredCouponUrl: "https://www.mercadolivre.com.br",
  affiliateTag: "",
  huntTerms: "",
  autoHunt: true,
  maxDeals: 24,
};

async function readStore(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      deals: Array.isArray(parsed.deals)
        ? parsed.deals.map((deal) => ({
            ...deal,
            source: deal.source || "manual",
            categories: dealCategories(deal),
            category: dealCategories(deal)[0],
          }))
        : [],
      settings: { ...defaultSettings, ...parsed.settings },
    };
  } catch {
    return { deals: [], settings: defaultSettings };
  }
}

async function writeStore(store: StoreData) {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, JSON.stringify(store, null, 2), "utf8");
}

export async function getSettings() {
  const store = await readStore();
  return store.settings;
}

export async function updateSettings(patch: Partial<Settings>) {
  const store = await readStore();
  store.settings = { ...store.settings, ...patch };
  await writeStore(store);
  return store.settings;
}

export async function listDeals() {
  const store = await readStore();
  return store.deals.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function getDeal(id: string) {
  const store = await readStore();
  return store.deals.find((deal) => deal.id === id) ?? null;
}

export async function getRelatedDeals(id: string, limit = 4) {
  const store = await readStore();
  return pickRelatedDeals(store.deals, id, limit);
}

export async function upsertDeal(deal: Deal) {
  const store = await readStore();
  const index = store.deals.findIndex((item) => item.id === deal.id || item.mlbId === deal.mlbId);
  if (index >= 0) {
    store.deals[index] = {
      ...store.deals[index],
      ...deal,
      id: store.deals[index].id,
      clicks: store.deals[index].clicks,
      createdAt: store.deals[index].createdAt,
    };
  } else {
    store.deals.unshift(deal);
  }
  await writeStore(store);
  return store.deals.find((item) => item.mlbId === deal.mlbId)!;
}

export async function patchDeal(id: string, patch: Partial<Deal>) {
  const store = await readStore();
  const index = store.deals.findIndex((deal) => deal.id === id);
  if (index < 0) return null;
  const next = { ...store.deals[index], ...patch, updatedAt: new Date().toISOString() };
  if (patch.categories) {
    next.categories = dealCategories({ ...next, categories: patch.categories });
    next.category = next.categories[0];
  }
  store.deals[index] = next;
  await writeStore(store);
  return store.deals[index];
}

export async function deleteDeal(id: string) {
  const removed = await deleteDeals([id]);
  return removed > 0;
}

export async function deleteDeals(ids: string[]) {
  const store = await readStore();
  const remove = new Set(ids);
  const before = store.deals.length;
  store.deals = store.deals.filter((deal) => !remove.has(deal.id));
  await writeStore(store);
  return before - store.deals.length;
}

export async function incrementClicks(id: string) {
  const store = await readStore();
  const deal = store.deals.find((item) => item.id === id);
  if (!deal) return null;
  deal.clicks += 1;
  await writeStore(store);
  return deal;
}

export async function replaceDeals(deals: Deal[]) {
  const store = await readStore();
  store.deals = deals;
  await writeStore(store);
  return store.deals;
}
