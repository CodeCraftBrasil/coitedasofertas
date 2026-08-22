import { NextResponse } from "next/server";
import { jsonError, requireAdmin } from "@/lib/guard";
import { deleteDeals } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) return jsonError("Não autorizado.", 401);
  const body = (await request.json().catch(() => null)) as { ids?: string[] } | null;
  const ids = Array.isArray(body?.ids) ? body.ids.filter(Boolean) : [];
  if (!ids.length) return jsonError("Selecione pelo menos uma oferta.");
  const removed = await deleteDeals(ids);
  return NextResponse.json({ ok: true, removed });
}
