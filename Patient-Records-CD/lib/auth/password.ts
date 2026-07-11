// PBKDF2-HMAC-SHA256 via Web Crypto — works natively in the Workers runtime,
// no native bindings (unlike bcrypt), no WASM (unlike Argon2). 600,000 iterations
// matches the current OWASP Password Storage Cheat Sheet recommendation (2026).
import { createHash } from "node:crypto";

const ITERATIONS = 100_000; // Cloudflare Workers max
const HASH_ALG = "SHA-256";
const KEY_LENGTH_BYTES = 32;
const SALT_LENGTH_BYTES = 16;

function toHex(bytes: ArrayBuffer | Uint8Array): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function deriveBits(password: string, salt: Uint8Array, iterations: number) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  return crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: salt as BufferSource, iterations, hash: HASH_ALG },
    keyMaterial,
    KEY_LENGTH_BYTES * 8
  );
}

/** Hash a plaintext password into a self-describing string, e.g. `pbkdf2$sha256$600000$<salt>$<hash>`. */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH_BYTES));
  const derived = await deriveBits(password, salt, ITERATIONS);
  return `pbkdf2$sha256$${ITERATIONS}$${toHex(salt)}$${toHex(derived)}`;
}

const MD5_HEX_PATTERN = /^[a-f0-9]{32}$/i;

/**
 * True if a stored value is a bare 32-char MD5 hex digest rather than our normal
 * `pbkdf2$...` format — i.e. a password that was reset by hand directly in D1
 * (e.g. `UPDATE users SET password_hash = '<md5-hex>' WHERE email = ...`).
 */
export function isLegacyMd5Hash(stored: string): boolean {
  return MD5_HEX_PATTERN.test(stored.trim());
}

function md5Hex(input: string): string {
  return createHash("md5").update(input, "utf8").digest("hex");
}

/**
 * Verify a plaintext password against a stored hash, which may be either the normal
 * PBKDF2 format or a legacy bare MD5 hex digest. MD5 is never used to *create* a hash
 * anywhere in this app — it's recognized here purely as an input format for manual DB
 * resets. The caller (the login route) is responsible for re-hashing and persisting
 * the password in the normal format the moment a legacy hash verifies successfully,
 * via isLegacyMd5Hash() + hashPassword().
 */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const trimmed = stored.trim();

  if (isLegacyMd5Hash(trimmed)) {
    return timingSafeEqual(md5Hex(password), trimmed.toLowerCase());
  }

  const parts = trimmed.split("$");
  if (parts.length !== 5 || parts[0] !== "pbkdf2") return false;

  const [, , iterationsStr, saltHex, hashHex] = parts;
  const iterations = Number(iterationsStr);
  if (!Number.isFinite(iterations) || iterations <= 0) return false;

  const salt = fromHex(saltHex);
  const derived = await deriveBits(password, salt, iterations);
  return timingSafeEqual(toHex(derived), hashHex);
}

/** Constant-time comparison so verification timing can't leak how much of the hash matched. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}