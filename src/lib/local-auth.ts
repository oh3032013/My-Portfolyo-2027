import "server-only";

import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "ya_local_admin";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

type LocalAuthState = {
  secret: string;
  claimedHash: string | null;
};

const globalForAuth = globalThis as typeof globalThis & {
  __yaLocalAuth?: LocalAuthState;
};

function getAuthState(): LocalAuthState {
  if (!globalForAuth.__yaLocalAuth) {
    globalForAuth.__yaLocalAuth = {
      secret:
        process.env.ADMIN_SESSION_SECRET?.trim() ||
        randomBytes(32).toString("hex"),
      claimedHash: null,
    };
  }
  return globalForAuth.__yaLocalAuth;
}

function hashPasscode(passcode: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(passcode, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyHash(passcode: string, stored: string): boolean {
  const [salt, hex] = stored.split(":");
  if (!salt || !hex) return false;
  const expected = Buffer.from(hex, "hex");
  const actual = scryptSync(passcode, salt, 64);
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export function hasConfiguredPasscode(): boolean {
  const envCode = process.env.ADMIN_PASSCODE?.trim();
  if (envCode) return true;
  return Boolean(getAuthState().claimedHash);
}

export function claimOrVerifyLocalPasscode(passcode: string): boolean {
  const envCode = process.env.ADMIN_PASSCODE?.trim();
  if (envCode) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envCode);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  const state = getAuthState();
  if (!state.claimedHash) {
    state.claimedHash = hashPasscode(passcode);
    return true;
  }

  return verifyHash(passcode, state.claimedHash);
}

function signPayload(payloadB64: string): string {
  return createHmac("sha256", getAuthState().secret)
    .update(payloadB64)
    .digest("base64url");
}

export function createLocalSessionToken(email: string): string {
  const payload = JSON.stringify({
    email,
    exp: Date.now() + SESSION_TTL_MS,
  });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifyLocalSessionToken(
  token: string | undefined,
): { id: string; email: string } | null {
  if (!token) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  const expectedSig = signPayload(payloadB64);
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as { email?: string; exp?: number };

    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return {
      id: "local-owner",
      email: parsed.email || "owner@local.studio",
    };
  } catch {
    return null;
  }
}

export async function getLocalSession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  return verifyLocalSessionToken(token);
}

export async function setLocalSessionCookie(email: string) {
  const store = await cookies();
  const token = createLocalSessionToken(email);
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    partitioned: true,
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function clearLocalSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
