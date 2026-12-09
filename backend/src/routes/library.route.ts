import { Router } from "express";

import { authenticate } from "../middleware/auth.js";
import {
  scanLibraryController,
  getAllSongsController,
  getSongByIdController,
} from "../controllers/library.controller.js";

const router = Router();

router.post("/scan", authenticate, scanLibraryController);

router.get("/songs", authenticate, getAllSongsController);

router.get("/songs/:id", authenticate, getSongByIdController);

export default router;
