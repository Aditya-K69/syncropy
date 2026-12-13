import { randomUUID } from "node:crypto";
import { SignJWT } from "jose";

import { env } from "../configs/env.js";

const JWT_SECRET = new TextEncoder().encode(env.JWT_SECRET);

const PLAYBACK_TOKEN_TTL = "120s";

export async function createPlaybackToken(
  userId: number,
  songId: number,
): Promise<string> {
  return new SignJWT({
    purpose: "playback",
    songId,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(String(userId))
    .setIssuer("syncropy")
    .setAudience("syncropy-playback")
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime(PLAYBACK_TOKEN_TTL)
    .sign(JWT_SECRET);
}
