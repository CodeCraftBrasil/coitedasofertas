import { NextResponse } from "next/server";
import { requireAdmin, jsonError } from "@/lib/guard";
import { importProductLink } from "@/lib/inbox";
import { patchDeal } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { listDeals } = await import("@/lib/store");
  const deals = await listDeals();
  return NextResponse.json({ deals });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return jsonError("Faça login no painel para caçar ofertas.", 401);
  }

  const body = (await request.json().catch(() => null)) as {
    url?: string;
    coupon?: string;
    comment?: string;
    featured?: boolean;
    affiliateUrl?: string;
    category?: string;
    categories?: string[];
  } | null;

  const url = body?.url?.trim();
  if (!url) return jsonError("Cole o link do produto no Mercado Livre.");

  try {
    const saved = await importProductLink(url, body?.categories?.length ? body.categories : body?.category);
    const deal = await patchDeal(saved.id, {
      coupon: body?.coupon?.trim() || saved.coupon,
      comment: body?.comment?.trim() || saved.comment,
      featured: Boolean(body?.featured),
      affiliateUrl: body?.affiliateUrl?.trim() || saved.affiliateUrl,
    });
    return NextResponse.json({ deal: deal || saved });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não deu para importar esse link.";
    return jsonError(message);
  }
}
