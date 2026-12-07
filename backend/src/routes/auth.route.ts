import { Router } from "express";

import {
  register,
  deleteAllUsers,
  getAllUsers,
} from "../controllers/auth.controller.js";

const authRouter = Router();

authRouter.post("/register", register);
authRouter.get("/users", getAllUsers);
authRouter.delete("/users", deleteAllUsers);

export default authRouter;
