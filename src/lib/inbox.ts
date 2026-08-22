import { randomUUID } from "crypto";
import { normalizeCategories } from "./categories";
import { extractMlbId, fetchMercadoLivreFromUrl } from "./ml";
import { upsertDeal } from "./store";
import type { Deal } from "./types";

const URL_RE = /https?:\/\/[^\s<>"')\]]+/gi;

export function extractUrls(text: string) {
  return [...text.matchAll(URL_RE)].map((match) => match[0].replace(/[.,;]+$/, ""));
}

function looksLikeAffiliate(url: string) {
  return /click\d*\.mercadolivre|\/sec\/|matt_tool|matt_word|afiliad|sid=affiliates|polycard_client=affiliates/i.test(url);
}

async function resolveProductUrl(url: string) {
  if (/mercadolivre\.com|mercadolibre\.com|MLBU?\d{6,}/i.test(url)) return url;
  const direct = extractMlbId(url);
  if (direct) return url;

  try {
    const res = await fetch(url, { redirect: "follow", cache: "no-store" });
    return res.url || url;
  } catch {
    return url;
  }
}

export async function importProductLink(
  rawUrl: string,
  categories?: string | string[],
  extras?: { title?: string; price?: number; thumbnail?: string },
) {
  const resolved = await resolveProductUrl(rawUrl);
  const draft = extras?.title && typeof extras.price === "number"
    ? await fetchMercadoLivreFromUrl(resolved).catch(() =>
        ({
          mlbId: extractMlbId(rawUrl) || extractMlbId(resolved) || randomUUID(),
          title: extras.title!,
          price: extras.price!,
          originalPrice: null,
          thumbnail: extras.thumbnail || "",
          pictures: extras.thumbnail ? [extras.thumbnail] : [],
          permalink: resolved,
          store: "Mercado Livre",
          categories: normalizeCategories(categories, extras.title),
          category: normalizeCategories(categories, extras.title)[0],
          shipping: "Entrega normal disponível",
          status: "active" as const,
          updatedAt: new Date().toISOString(),
        }),
      )
    : await fetchMercadoLivreFromUrl(resolved);

  const now = new Date().toISOString();
  const deal: Deal = {
    id: draft.mlbId || randomUUID(),
    ...draft,
    affiliateUrl: looksLikeAffiliate(rawUrl) ? rawUrl : looksLikeAffiliate(resolved) ? resolved : "",
    categories: normalizeCategories(categories, draft.title),
    category: normalizeCategories(categories, draft.title)[0],
    coupon: "",
    comment: "",
    featured: false,
    clicks: 0,
    createdAt: now,
    updatedAt: now,
    source: "manual",
  };

  return upsertDeal(deal);
}

export async function importProductLinks(text: string, categories?: string | string[]) {
  const urls = extractUrls(text);
  if (!urls.length) {
    throw new Error("Cole um ou mais links do Mercado Livre. Pode ser o link normal ou o de afiliado.");
  }

  const imported: Deal[] = [];
  const errors: string[] = [];

  for (const url of urls) {
    try {
      imported.push(await importProductLink(url, categories));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Link inválido";
      errors.push(`${url} — ${message}`);
    }
  }

  return { imported, errors, count: imported.length };
}
