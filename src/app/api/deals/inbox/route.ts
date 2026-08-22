import { NextResponse } from "next/server";
import { jsonError, requireAdmin } from "@/lib/guard";
import { importProductLinks } from "@/lib/inbox";

export const dynamic = "force-dynamic";
export const preferredRegion = "gru1";
export const maxDuration = 30;

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return jsonError("Faça login no painel para enviar produtos.", 401);
  }

  const body = (await request.json().catch(() => null)) as {
    text?: string;
    category?: string;
    categories?: string[];
  } | null;
  const text = body?.text?.trim();
  if (!text) return jsonError("Cole os links dos produtos.");

  try {
    const result = await importProductLinks(text, body?.categories?.length ? body.categories : body?.category);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não deu para importar.";
    return jsonError(message);
  }
}
