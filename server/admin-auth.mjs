import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const passwordLength = 64;
const scryptOptions = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function readAdminUsers(filePath) {
  try {
    const users = JSON.parse(await readFile(filePath, "utf8"));
    if (!Array.isArray(users)) throw new Error("Admin users file must contain an array");
    return users;
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

export async function writeAdminUsers(filePath, users) {
  await writeFile(filePath, `${JSON.stringify(users, null, 2)}\n`, { mode: 0o600 });
}

export function normalizeUsername(username) {
  return String(username).trim().toLowerCase();
}

export function validateUsername(username) {
  return /^[a-z0-9][a-z0-9._-]{2,31}$/.test(normalizeUsername(username));
}

export function validatePassword(password) {
  return typeof password === "string" && password.length >= 12 && password.length <= 256;
}

export function isTrustedAdminOrigin(origin, requestHost, isSecureRequest, allowedOrigins) {
  if (typeof origin !== "string" || !origin) return false;
  if (allowedOrigins.has(origin)) return true;
  if (typeof requestHost !== "string" || !requestHost) return false;

  try {
    const originUrl = new URL(origin);
    const requestProtocol = isSecureRequest ? "https:" : "http:";
    const requestUrl = new URL(`${requestProtocol}//${requestHost}`);
    return originUrl.origin === origin && originUrl.origin === requestUrl.origin;
  } catch {
    return false;
  }
}

export function isTrustedAdminRequest(origin, requestHost, isSecureRequest, fetchSite, allowedOrigins, referer) {
  if (fetchSite === "same-origin") return true;
  if (fetchSite) return false;

  let requestOrigin = origin;
  if (!requestOrigin && typeof referer === "string") {
    try {
      requestOrigin = new URL(referer).origin;
    } catch {
      return false;
    }
  }
  return isTrustedAdminOrigin(requestOrigin, requestHost, isSecureRequest, allowedOrigins);
}

export function createAdminUser(username, password) {
  const salt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(password, salt, passwordLength, scryptOptions).toString("hex");
  return {
    username: normalizeUsername(username),
    salt,
    passwordHash,
    updatedAt: new Date().toISOString(),
  };
}

export function verifyAdminPassword(password, user) {
  if (!user || typeof user.salt !== "string" || typeof user.passwordHash !== "string") {
    scryptSync(String(password), "invalid-admin-account", passwordLength, scryptOptions);
    return false;
  }

  const expected = Buffer.from(user.passwordHash, "hex");
  const actual = scryptSync(String(password), user.salt, passwordLength, scryptOptions);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function createSessionStore(ttlMs = 8 * 60 * 60 * 1000) {
  const sessions = new Map();

  return {
    create(username) {
      const token = randomBytes(32).toString("hex");
      sessions.set(token, { username, expiresAt: Date.now() + ttlMs });
      return token;
    },
    get(token) {
      const session = sessions.get(token);
      if (!session) return null;
      if (session.expiresAt <= Date.now()) {
        sessions.delete(token);
        return null;
      }
      return session;
    },
    delete(token) {
      sessions.delete(token);
    },
  };
}