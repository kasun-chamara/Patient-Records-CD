import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "session";

export interface SessionPayload {
  userId: string;
  username: string;
  role: string;
}

function getSecretKey(secret: string) {
  return new TextEncoder().encode(secret);
}

/** Sign a session JWT. maxAgeSeconds controls both token expiry and the cookie's maxAge. */
export async function createSessionToken(
  payload: SessionPayload,
  secret: string,
  maxAgeSeconds: number
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + maxAgeSeconds)
    .sign(getSecretKey(secret));
}

/** Verify a session JWT, returning its payload or null if missing/invalid/expired. */
export async function verifySessionToken(
  token: string,
  secret: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(secret));
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}
