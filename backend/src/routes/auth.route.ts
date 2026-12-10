import { Router } from "express";

import {
  register,
  login,
  logout,
  getProfile,
  deleteAllUsers,
  getAllUsers,
  refresh,
} from "../controllers/auth.controller.js";

import { authenticate, authorizeRole } from "../middleware/auth.js";

const authRouter = Router();

// Public routes
authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/refresh", refresh);

// Authenticated routes
authRouter.post("/logout", logout);
authRouter.get("/profile", authenticate, getProfile);

// Admin-only routes
authRouter.get("/users", authenticate, authorizeRole("admin"), getAllUsers);

authRouter.delete(
  "/users",
  authenticate,
  authorizeRole("admin"),
  deleteAllUsers,
);

export default authRouter;
