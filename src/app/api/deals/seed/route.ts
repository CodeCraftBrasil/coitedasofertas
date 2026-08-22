import { NextResponse } from "next/server";
import { jsonError, requireAdmin } from "@/lib/guard";
import { searchMercadoLivre } from "@/lib/ml";
import { upsertDeal } from "@/lib/store";
import type { Deal } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST() {
  if (!(await requireAdmin())) return jsonError("Não autorizado.", 401);

  const drafts = await searchMercadoLivre("oferta do dia", 8);
  const now = new Date().toISOString();
  const deals: Deal[] = [];

  for (const draft of drafts) {
    const deal = await upsertDeal({
      id: draft.mlbId,
      ...draft,
      affiliateUrl: "",
      coupon: "",
      comment: "Caçada de exemplo pelo Coiote. Troque pelos seus links no painel.",
      featured: deals.length < 2,
      clicks: 0,
      createdAt: now,
      updatedAt: now,
      source: "auto",
    });
    deals.push(deal);
  }

  return NextResponse.json({ deals, count: deals.length });
}
