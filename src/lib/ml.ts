import { guessCategories } from "./categories";
import type { Deal } from "./types";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
const SHARE_UA = "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)";

function collectIds(input: string) {
  const text = safeDecode(input);
  const items: string[] = [];
  const catalogs: string[] = [];
  const pushItem = (digits: string) => {
    const id = `MLB${digits.replace(/\D/g, "")}`;
    if (id.length >= 9 && !items.includes(id)) items.push(id);
  };
  const pushCatalog = (id: string) => {
    const clean = id.toUpperCase();
    if (!catalogs.includes(clean)) catalogs.push(clean);
  };

  for (const match of text.matchAll(/(?:item_id|wid)=MLB-?(\d{6,})/gi)) {
    pushItem(match[1]);
  }
  for (const match of text.matchAll(/\/up\/(MLBU\d+)/gi)) {
    pushCatalog(match[1]);
  }
  for (const match of text.matchAll(/\b(MLBU\d{6,})\b/gi)) {
    pushCatalog(match[1]);
  }

  const withoutDeals = text.replace(/[?&#]pdp_filters=[^&#\s]*/gi, "").replace(/deal[=:]MLB-?\d+/gi, "");
  for (const match of withoutDeals.matchAll(/\bMLB-?(\d{6,})\b/gi)) {
    pushItem(match[1]);
  }

  return {
    items: items.sort((a, b) => b.length - a.length),
    catalogs,
  };
}

export function extractMlbId(input: string): string | null {
  return collectIds(input).items[0] || null;
}

export function extractMlbIds(input: string): string[] {
  return collectIds(input).items;
}

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function httpsUrl(url?: string | null) {
  if (!url) return "";
  return url.replace(/^http:\/\//, "https://");
}

function bestPicture(item: {
  pictures?: { secure_url?: string; url?: string }[];
  thumbnail?: string;
  secure_thumbnail?: string;
}) {
  const first = item.pictures?.[0];
  return (
    httpsUrl(first?.secure_url) ||
    httpsUrl(first?.url) ||
    httpsUrl(item.secure_thumbnail) ||
    httpsUrl(item.thumbnail)
  );
}

function mapItemToDraft(
  item: Record<string, unknown>,
  mlbId: string,
): Omit<Deal, "id" | "createdAt" | "clicks" | "featured" | "coupon" | "comment" | "affiliateUrl" | "source"> {
  const pictures = Array.isArray(item.pictures)
    ? (item.pictures as { secure_url?: string; url?: string }[])
        .map((p) => httpsUrl(p.secure_url || p.url))
        .filter(Boolean)
        .slice(0, 6)
    : [];

  const shipping = item.shipping as { free_shipping?: boolean } | undefined;
  const price = Number(item.price ?? 0);
  const original = item.original_price != null ? Number(item.original_price) : null;
  const status = String(item.status || "active");
  const categories = guessCategories(String(item.title || item.name || ""));

  return {
    mlbId,
    title: String(item.title || item.name || "Produto Mercado Livre"),
    price,
    originalPrice: original && original > price ? original : null,
    thumbnail: bestPicture(item as never) || pictures[0] || "",
    pictures: pictures.length ? pictures : [],
    permalink: String(item.permalink || `https://www.mercadolivre.com.br/p/${mlbId}`),
    store: "Mercado Livre",
    categories,
    category: categories[0],
    shipping: shipping?.free_shipping ? "Frete grátis" : "Entrega normal disponível",
    status: status === "active" ? "active" : status === "paused" ? "paused" : "closed",
    updatedAt: new Date().toISOString(),
  };
}

async function getAccessToken() {
  if (process.env.ML_ACCESS_TOKEN) return process.env.ML_ACCESS_TOKEN;
  const id = process.env.ML_APP_ID;
  const secret = process.env.ML_CLIENT_SECRET;
  if (!id || !secret) return null;

  const res = await fetch("https://api.mercadolibre.com/oauth/token", {
    method: "POST",
    cache: "no-store",
    headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: id,
      client_secret: secret,
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { access_token?: string };
  return data.access_token || null;
}

async function fetchJson(url: string) {
  const token = await getAccessToken();
  const target =
    token && !url.includes("access_token=") ? `${url}${url.includes("?") ? "&" : "?"}access_token=${token}` : url;
  const res = await fetch(target, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "User-Agent": BROWSER_UA,
      "Accept-Language": "pt-BR,pt;q=0.9",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) return null;
  return (await res.json()) as Record<string, unknown>;
}

function parseBRL(value?: string | null) {
  if (!value) return null;
  const raw = value.trim();
  if (/^\d+\.\d{1,2}$/.test(raw)) return Number(raw);
  const normalized = raw.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : null;
}

function parseShareHtml(html: string, pageUrl: string, fallbackId = "") {
  if (html.includes("account-verification")) return null;

  const ogTitle = html.match(/property="og:title" content="([^"]+)"/i)?.[1];
  const ogImage = html.match(/property="og:image" content="([^"]+)"/i)?.[1];
  const ogUrl = html.match(/property="og:url" content="([^"]+)"/i)?.[1];
  if (!ogTitle) return null;

  const itemId =
    html.match(/"item_id"\s*:\s*"(MLB\d+)"/i)?.[1] ||
    html.match(/wid=MLB-?(\d{6,})/i)?.[1]?.replace(/^/, "MLB") ||
    fallbackId;
  const mlbId = itemId.startsWith("MLB") ? itemId : fallbackId || itemId;
  const priceFromTitle = ogTitle.match(/R\$\s*([\d.]+,\d{1,2}|\d+)/i)?.[1];
  const price = parseBRL(priceFromTitle) ?? parseBRL(html.match(/"price"\s*:\s*"?([\d.]+)"?/)?.[1] ?? null);
  const original = parseBRL(html.match(/original_price[^0-9]*([\d.]+)/)?.[1] ?? null);
  const title = ogTitle.replace(/\s*-\s*R\$.*$/i, "").trim();

  return mapItemToDraft(
    {
      title,
      name: title,
      price: price ?? 0,
      original_price: original,
      permalink: ogUrl || pageUrl,
      thumbnail: ogImage,
      secure_thumbnail: ogImage,
      pictures: ogImage ? [{ secure_url: ogImage }] : [],
      status: "active",
    },
    mlbId || fallbackId || "MLB",
  );
}

async function fetchHtml(pageUrl: string) {
  const res = await fetch(pageUrl.split("#")[0], {
    cache: "no-store",
    redirect: "follow",
    headers: {
      "User-Agent": SHARE_UA,
      Accept: "text/html",
      "Accept-Language": "pt-BR,pt;q=0.9",
    },
  });
  if (!res.ok) return null;
  return res.text();
}

async function fetchFromHtmlPage(pageUrl: string, fallbackId = "") {
  const html = await fetchHtml(pageUrl);
  if (!html) return null;
  return parseShareHtml(html, pageUrl, fallbackId);
}

async function fetchFromSharePage(mlbId: string) {
  const dashed = `MLB-${mlbId.replace(/^MLB/i, "")}`;
  const urls = [
    `https://produto.mercadolivre.com.br/${dashed}`,
    `https://www.mercadolivre.com.br/p/${mlbId}`,
    mlbId.startsWith("MLBU") ? `https://www.mercadolivre.com.br/up/${mlbId}` : "",
  ].filter(Boolean);

  for (const pageUrl of urls) {
    const scraped = await fetchFromHtmlPage(pageUrl, mlbId);
    if (scraped) return scraped;
  }

  return null;
}

export async function fetchMercadoLivreById(mlbId: string) {
  const item = await fetchJson(`https://api.mercadolibre.com/items/${mlbId}`);
  if (item && !item.error && (item.title || item.price)) {
    return mapItemToDraft(item, mlbId);
  }

  const product = await fetchJson(`https://api.mercadolibre.com/products/${mlbId}`);
  if (product && !product.error) {
    const winner = product.buy_box_winner as { item_id?: string; price?: number } | undefined;
    if (winner?.item_id) {
      const winnerItem = await fetchJson(`https://api.mercadolibre.com/items/${winner.item_id}`);
      if (winnerItem && !winnerItem.error) {
        return mapItemToDraft(winnerItem, String(winner.item_id));
      }
    }

    return mapItemToDraft(
      {
        ...product,
        title: product.name,
        price: winner?.price ?? product.buy_box_winner,
        permalink: product.permalink || product.short_description,
      },
      mlbId,
    );
  }

  const scraped = await fetchFromSharePage(mlbId);
  if (scraped) return scraped;

  throw new Error(
    "O Mercado Livre bloqueia a Vercel. Publique com título, preço e foto ou coloque ML_APP_ID e ML_CLIENT_SECRET.",
  );
}

export async function fetchMercadoLivreFromUrl(url: string) {
  if (/mercado ?livre|mercadolibre/i.test(url)) {
    const scraped = await fetchFromHtmlPage(url);
    if (scraped?.title) return scraped;
  }

  const { items, catalogs } = collectIds(url);
  for (const catalog of catalogs) {
    const scraped = await fetchFromHtmlPage(`https://www.mercadolivre.com.br/up/${catalog}`, catalog);
    if (scraped?.title) return scraped;
  }

  const unique = [...new Set(items)];
  if (!unique.length && !catalogs.length) {
    try {
      const html = await fetchHtml(url);
      if (html) {
        const scraped = parseShareHtml(html, url);
        if (scraped?.title) return scraped;
        unique.push(...collectIds(`${url} ${html.slice(0, 40000)}`).items);
      }
    } catch {
      // keep empty
    }
  }

  if (!unique.length) {
    throw new Error("Cole um link do Mercado Livre que tenha o código MLB (ex: MLB1234567890).");
  }

  let lastError: Error | null = null;
  for (const id of unique) {
    try {
      return await fetchMercadoLivreById(id);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Falha ao buscar produto.");
    }
  }
  throw (
    lastError ||
    new Error("O Mercado Livre bloqueia a Vercel. Publique com título, preço e foto ou coloque ML_APP_ID e ML_CLIENT_SECRET.")
  );
}

export async function searchMercadoLivre(query: string, limit = 8) {
  const data = await fetchJson(
    `https://api.mercadolibre.com/sites/MLB/search?q=${encodeURIComponent(query)}&limit=${Math.max(limit * 3, 12)}&sort=sold_quantity_desc`,
  );
  const results = Array.isArray(data?.results) ? (data.results as Record<string, unknown>[]) : [];
  const drafts = results
    .map((item) => {
      const id = String(item.id || "");
      if (!id.startsWith("MLB")) return null;
      return mapItemToDraft(item, id);
    })
    .filter(Boolean) as ReturnType<typeof mapItemToDraft>[];

  const discounted = drafts.filter((item) => item.originalPrice && item.originalPrice > item.price);
  const rest = drafts.filter((item) => !item.originalPrice || item.originalPrice <= item.price);
  return [...discounted, ...rest].slice(0, limit);
}
