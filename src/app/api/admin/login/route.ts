import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminCookieValue, checkAdminCredentials, isAdmin } from "@/lib/auth";
import { jsonError } from "@/lib/guard";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ ok: await isAdmin() });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { user?: string; password?: string } | null;
  const user = typeof body?.user === "string" ? body.user : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!checkAdminCredentials(user, password)) {
    return jsonError("Usuário ou senha incorretos.", 401);
  }

  const jar = await cookies();
  jar.set(ADMIN_COOKIE, adminCookieValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
  return NextResponse.json({ ok: true });
}
