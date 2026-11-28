import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const ADMIN_COOKIE_NAME = "adtechgt_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 días

function getExpectedToken(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;

  return createHash("sha256")
    .update(`adtechgt-admin-v1:${password}`)
    .digest("hex");
}

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function verifyAdminPassword(inputPassword: string): boolean {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword) return false;
  return safeCompare(inputPassword, configuredPassword);
}

export async function createAdminSession(): Promise<void> {
  const token = getExpectedToken();
  if (!token) {
    throw new Error("ADMIN_PASSWORD no está configurada en .env.local");
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const expectedToken = getExpectedToken();
  if (!expectedToken) return false;

  const cookieStore = await cookies();
  const currentToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!currentToken) return false;

  return safeCompare(currentToken, expectedToken);
}