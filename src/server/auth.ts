import crypto from "node:crypto";

export interface JwtPayload {
  sub: string;
  role: "admin";
  iat: number;
  exp: number;
}

const DEFAULT_SECRET = "ai-thuc-chien-2026-jwt-secret-key";

function getSecret(): string {
  return process.env["JWT_SECRET"] ?? DEFAULT_SECRET;
}

export function getAdminCredentials(): { username: string; password: string } {
  return {
    username: process.env["ADMIN_USER"] ?? "admin",
    password: process.env["ADMIN_PASS"] ?? "admin2026",
  };
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): string {
  const padLen = (4 - (input.length % 4)) % 4;
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLen);
  return Buffer.from(padded, "base64").toString("utf8");
}

export function signAdminToken(username: string, ttlSeconds = 86400): {
  token: string;
  expiresAt: string;
} {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + ttlSeconds;
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload: JwtPayload = { sub: username, role: "admin", iat: now, exp };
  const payloadEncoded = base64UrlEncode(JSON.stringify(payload));
  const data = `${header}.${payloadEncoded}`;
  const signature = base64UrlEncode(
    crypto.createHmac("sha256", getSecret()).update(data).digest()
  );
  return {
    token: `${data}.${signature}`,
    expiresAt: new Date(exp * 1000).toISOString(),
  };
}

export function verifyAdminToken(token: string): JwtPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }
  const [header, payloadEncoded, signature] = parts;
  if (!header || !payloadEncoded || !signature) {
    return null;
  }
  const data = `${header}.${payloadEncoded}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac("sha256", getSecret()).update(data).digest()
  );
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(base64UrlDecode(payloadEncoded)) as unknown;
    if (
      typeof decoded === "object" &&
      decoded !== null &&
      "role" in decoded &&
      decoded.role === "admin" &&
      "exp" in decoded &&
      typeof decoded.exp === "number" &&
      "sub" in decoded &&
      typeof decoded.sub === "string" &&
      "iat" in decoded &&
      typeof decoded.iat === "number"
    ) {
      const now = Math.floor(Date.now() / 1000);
      if (decoded.exp < now) {
        return null;
      }
      return {
        sub: decoded.sub,
        role: "admin",
        iat: decoded.iat,
        exp: decoded.exp,
      };
    }
    return null;
  } catch {
    return null;
  }
}
