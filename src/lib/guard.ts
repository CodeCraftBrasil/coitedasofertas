import { NextResponse } from "next/server";
import { isAdmin, assertCron } from "./auth";

export async function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireAdmin(request?: Request) {
  if (await isAdmin()) return true;
  if (request && assertCron(request)) return true;
  return false;
}
