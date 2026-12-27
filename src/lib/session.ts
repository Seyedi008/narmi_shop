import { cookies } from "next/headers";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export const USER_SESSION_COOKIE = "narmi_user_session";
export const ADMIN_SESSION_COOKIE = "narmi_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function getSecret(): string {
  const raw =
    process.env.SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    process.env.DATABASE_URL ||
    "narmi-shop-fallback-secret-2026";
  return crypto
    .createHmac("sha256", raw)
    .update("narmi-session-key-v2")
    .digest("hex");
}

export function signToken(
  subject: string,
  ttlSeconds = SESSION_TTL_SECONDS
): string {
  const expiresAt = Date.now() + ttlSeconds * 1000;
  const payload = `v2:${subject}:${expiresAt}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifySignedToken(token: string | undefined): string | null {
  if (!token) return null;
  const lastDot = token.lastIndexOf(".");
  if (lastDot <= 0) return null;

  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  if (!payload || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  // Enforce versioned format & server-side expiration: v2:<subject>:<expiresAt>
  if (!payload.startsWith("v2:")) return null;
  const lastColon = payload.lastIndexOf(":");
  if (lastColon <= 3) return null;

  const subject = payload.slice(3, lastColon);
  const expStr = payload.slice(lastColon + 1);
  const expiresAt = Number(expStr);

  if (!subject || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    return null;
  }

  return subject;
}

export async function getAuthenticatedUser() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(USER_SESSION_COOKIE)?.value;
  const userId = verifySignedToken(rawToken);
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      username: true,
      phone: true,
      createdAt: true,
    },
  });

  return user;
}

export async function setUserSessionCookie(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set(USER_SESSION_COOKIE, signToken(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearUserSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(USER_SESSION_COOKIE);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySignedToken(token) === "admin";
}

export async function setAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, signToken("admin"), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}
