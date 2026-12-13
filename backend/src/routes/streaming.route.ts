import { Router } from "express";

import { authenticate } from "../middleware/auth.js";
import { authenticatePlayback } from "../middleware/playback-auth.js";

import { streamSong } from "../controllers/streaming.controller.js";
import { issuePlaybackToken } from "../controllers/playback-token.controller.js";

const router = Router();

// Normal API authentication is required to obtain a playback token.
router.post("/songs/:id/token", authenticate, issuePlaybackToken);

// The audio element uses the temporary playback token.
router.get("/songs/:id", authenticatePlayback, streamSong);

export default router;
