import { Router } from "express";

import { authenticate } from "../middleware/auth.js";
import { streamSong } from "../controllers/streaming.controller.js";

const router = Router();

router.get("/songs/:id", authenticate, streamSong);

export default router;
