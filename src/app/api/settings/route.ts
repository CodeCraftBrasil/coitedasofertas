import { NextResponse } from "next/server";
import { jsonError, requireAdmin } from "@/lib/guard";
import { getSettings, updateSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) return jsonError("Não autorizado.", 401);
  const body = (await request.json().catch(() => ({}))) as Record<string, string>;
  const settings = await updateSettings(body);
  return NextResponse.json({ settings });
}
