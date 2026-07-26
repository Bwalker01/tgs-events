import { createHash, randomBytes, timingSafeEqual } from "crypto";
import { prisma } from "./db";

export const ADMIN_COOKIE = "tgs_admin";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function adminPassword() {
  return process.env.ADMIN_PASSWORD ?? "";
}

// Hash both sides to a fixed-length digest before comparing, so the compare
// itself is constant-time regardless of input length (avoids leaking a
// length signal that a naive timingSafeEqual(a, b) on raw strings would).
export function checkAdminPassword(password: string) {
  const expected = adminPassword();
  if (!expected) return false;
  const a = createHash("sha256").update(password).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function createAdminSession() {
  const id = randomBytes(24).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await prisma.adminSession.create({ data: { id, expiresAt } });
  return { id, expiresAt };
}

export async function isValidAdminSession(sessionId: string | undefined) {
  if (!sessionId) return false;
  const session = await prisma.adminSession.findUnique({ where: { id: sessionId } });
  if (!session) return false;
  if (session.expiresAt < new Date()) {
    await prisma.adminSession.delete({ where: { id: sessionId } }).catch(() => {});
    return false;
  }
  return true;
}

export async function deleteAdminSession(sessionId: string | undefined) {
  if (!sessionId) return;
  await prisma.adminSession.delete({ where: { id: sessionId } }).catch(() => {});
}
