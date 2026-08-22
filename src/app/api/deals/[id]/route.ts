import { NextResponse } from "next/server";
import { jsonError, requireAdmin } from "@/lib/guard";
import { deleteDeal, patchDeal } from "@/lib/store";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  if (!(await requireAdmin())) return jsonError("Não autorizado.", 401);
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const deal = await patchDeal(id, body);
  if (!deal) return jsonError("Oferta não encontrada.", 404);
  return NextResponse.json({ deal });
}

export async function DELETE(_request: Request, { params }: Params) {
  if (!(await requireAdmin())) return jsonError("Não autorizado.", 401);
  const { id } = await params;
  const ok = await deleteDeal(id);
  if (!ok) return jsonError("Oferta não encontrada.", 404);
  return NextResponse.json({ ok: true });
}
