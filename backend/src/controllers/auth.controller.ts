import type { Request, Response, NextFunction } from "express";

import argon2 from "argon2";

import { SignJWT } from "jose";

import { createHash, randomBytes, randomUUID } from "node:crypto";

import { eq, or, isNull, sql, and } from "drizzle-orm";

import { db } from "../configs/database.js";

import { env } from "../configs/env.js";

import { users, refreshTokens } from "../db/schema.js";
import type { UserRole } from "../db/schema.js";

import { registerSchema, loginSchema } from "../zod-validations/auth.schema.js";

const COOKIE_NAME = "refreshToken";

const ACCESS_TOKEN_EXPIRY = env.ACCESS_TOKEN_EXPIRES_IN;

const REFRESH_TOKEN_EXPIRY_DAYS = env.REFRESH_TOKEN_EXPIRES_IN_DAYS;

const JWT_SECRET = new TextEncoder().encode(env.JWT_SECRET);

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/auth",
};

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function generateAccessToken(
  userId: number,
  role: UserRole,
): Promise<string> {
  return new SignJWT({
    jti: randomUUID(),
    role,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(String(userId))
    .setIssuer("syncropy")
    .setAudience("syncropy")
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_EXPIRY)
    .sign(JWT_SECRET);
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues,
    });
    return;
  }

  try {
    const { identifier, password } = result.data;
    const normalizedIdentifier = identifier.toLowerCase();

    const [user] = await db
      .select()
      .from(users)
      .where(
        or(
          eq(users.email, normalizedIdentifier),
          eq(users.username, identifier),
        ),
      )
      .limit(1);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid username/email or password",
      });
      return;
    }

    const passwordValid = await argon2.verify(user.password, password);

    if (!passwordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid username/email or password",
      });
      return;
    }

    const accessToken = await generateAccessToken(user.id, user.role);

    const refreshToken = randomBytes(32).toString("base64url");
    const tokenHash = hashToken(refreshToken);

    const refreshTokenExpiresAt = new Date(
      Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
    );

    await db.insert(refreshTokens).values({
      userId: user.id,
      tokenHash,
      expiresAt: refreshTokenExpiresAt,
    });

    res.cookie(COOKIE_NAME, refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        accessToken,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const refreshToken = req.cookies?.[COOKIE_NAME];

    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);

      await db
        .update(refreshTokens)
        .set({
          revokedAt: new Date(),
        })
        .where(
          and(
            eq(refreshTokens.tokenHash, tokenHash),
            isNull(refreshTokens.revokedAt),
          ),
        );
    }

    res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);

    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
}

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues,
    });
    return;
  }

  try {
    const { username, email, password } = result.data;

    const hashedPassword = await argon2.hash(password, {
      type: argon2.argon2id,
    });

    const [user] = await db
      .insert(users)
      .values({
        username,
        email,
        password: hashedPassword,
      })
      .returning({
        id: users.id,
        username: users.username,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllUsers(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const allUsers = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users);

    res.status(200).json({
      success: true,
      count: allUsers.length,
      data: allUsers,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAllUsers(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await db.execute(sql`TRUNCATE TABLE ${users} RESTART IDENTITY`);

    res.status(200).json({
      success: true,
      message: "All users deleted and identity sequence reset",
    });
  } catch (error) {
    next(error);
  }
}

export async function getProfile(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = res.locals.userId as number;

    const [user] = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function refresh(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const currentRefreshToken = req.cookies?.[COOKIE_NAME];

    if (!currentRefreshToken) {
      res.status(401).json({
        success: false,
        message: "Refresh token missing",
      });
      return;
    }

    const tokenHash = hashToken(currentRefreshToken);

    const result = await db.transaction(async (tx) => {
      // Find and lock the refresh-token record.
      const [storedToken] = await tx
        .select()
        .from(refreshTokens)
        .where(eq(refreshTokens.tokenHash, tokenHash))
        .limit(1)
        .for("update");

      if (
        !storedToken ||
        storedToken.revokedAt ||
        storedToken.expiresAt <= new Date()
      ) {
        return null;
      }

      // Fetch the user's current role.
      const [user] = await tx
        .select({
          role: users.role,
        })
        .from(users)
        .where(eq(users.id, storedToken.userId))
        .limit(1);

      if (!user) {
        return null;
      }

      // Generate replacement refresh token.
      const newRefreshToken = randomBytes(32).toString("base64url");
      const newTokenHash = hashToken(newRefreshToken);

      const newExpiresAt = new Date(
        Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
      );

      // Revoke the old refresh token.
      await tx
        .update(refreshTokens)
        .set({
          revokedAt: new Date(),
        })
        .where(
          and(
            eq(refreshTokens.id, storedToken.id),
            isNull(refreshTokens.revokedAt),
          ),
        );

      // Store the replacement refresh token hash.
      await tx.insert(refreshTokens).values({
        userId: storedToken.userId,
        tokenHash: newTokenHash,
        expiresAt: newExpiresAt,
      });

      // Generate a new access token with the current role.
      const accessToken = await generateAccessToken(
        storedToken.userId,
        user.role,
      );

      return {
        accessToken,
        refreshToken: newRefreshToken,
      };
    });

    if (!result) {
      res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);

      res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token",
      });
      return;
    }

    // Replace the old browser cookie.
    res.cookie(COOKIE_NAME, result.refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
}
