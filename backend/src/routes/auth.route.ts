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

import { authenticate } from "../middleware/auth.js";

const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/logout", logout);
authRouter.post("/refresh", refresh);
authRouter.get("/profile", authenticate, getProfile);

authRouter.get("/users", getAllUsers);
authRouter.delete("/users", deleteAllUsers);

export default authRouter;
