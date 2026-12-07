import type { Request, Response, NextFunction } from "express";
import argon2 from "argon2";

import { db } from "../configs/database.js";
import { users } from "../db/schema.js";
import { registerSchema } from "../zod-validations/auth.schema.js";
import { sql } from "drizzle-orm";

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
