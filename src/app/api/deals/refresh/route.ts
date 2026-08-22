import { NextResponse } from "next/server";
import { jsonError, requireAdmin } from "@/lib/guard";
import { refreshAndRotate } from "@/lib/rotate";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return POST(request);
}

export async function POST(request: Request) {
  if (!(await requireAdmin(request))) {
    return jsonError("Não autorizado.", 401);
  }

  const result = await refreshAndRotate();
  return NextResponse.json({ ok: true, ...result });
}
