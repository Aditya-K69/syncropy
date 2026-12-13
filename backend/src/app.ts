import express from "express";
import cors from "cors";
import helmet from "helmet";
import { pinoHttp } from "pino-http";

import logger from "./configs/logger.js";
import { env } from "./configs/env.js";
import errorHandler from "./middleware/error.js";
import authRouter from "./routes/auth.route.js";
import libraryRouter from "./routes/library.route.js";
import streamingRouter from "./routes/streaming.route.js";
import cookieParser from "cookie-parser";

const app = express();

app.disable("x-powered-by");

app.use(
  pinoHttp({
    logger,
    customLogLevel(_req, res, err) {
      if (err || res.statusCode >= 500) return "error";
      if (res.statusCode >= 400) return "warn";
      return "info";
    },
  }),
);

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  }),
);

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(
  express.json({
    limit: "1mb",
  }),
);
app.use(cookieParser());

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  }),
);

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

app.use("/auth", authRouter);
app.use("/library", libraryRouter);
app.use("/streaming", streamingRouter);
app.use(errorHandler);

export default app;
