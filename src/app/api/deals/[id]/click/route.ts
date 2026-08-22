import { NextResponse } from "next/server";
import { jsonError } from "@/lib/guard";
import { incrementClicks } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deal = await incrementClicks(id);
  if (!deal) return jsonError("Oferta não encontrada.", 404);
  return NextResponse.json({ clicks: deal.clicks });
}
