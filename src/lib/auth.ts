import { createHash } from "crypto";
import { cookies } from "next/headers";
import { safeEqual, verifyPassword } from "./password";

export const ADMIN_COOKIE = "coite_admin";

export function adminUser() {
  return process.env.ADMIN_USER || "";
}

export function adminPasswordHash() {
  return process.env.ADMIN_PASSWORD_HASH || "";
}

export function checkAdminCredentials(user: string, password: string) {
  const expectedUser = adminUser();
  const expectedHash = adminPasswordHash();
  if (!expectedUser || !expectedHash || !user || !password) return false;

  const userOk = safeEqual(user.trim(), expectedUser);
  const passOk = verifyPassword(password, expectedHash);
  return userOk && passOk;
}

export function adminCookieValue() {
  const material = adminPasswordHash() || "missing-admin-hash";
  return createHash("sha256").update(`coite-session:${material}`).digest("hex");
}

export async function isAdmin() {
  const jar = await cookies();
  return jar.get(ADMIN_COOKIE)?.value === adminCookieValue();
}

export function assertCron(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization");
  return header === `Bearer ${secret}`;
}
