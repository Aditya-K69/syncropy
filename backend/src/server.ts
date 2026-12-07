import { createServer } from "node:http";

import app from "./app.js";
import { env } from "./configs/env.js";
import logger from "./configs/logger.js";

const server = createServer(app);

server.listen(env.PORT, () => {
  logger.info(
    {
      port: env.PORT,
      environment: env.NODE_ENV,
    },
    "Syncropy server started",
  );
});

// Graceful shutdown
function shutdown(signal: string): void {
  logger.info({ signal }, "Shutdown signal received");

  server.close((error) => {
    if (error) {
      logger.error({ err: error }, "Server shutdown failed");
      process.exitCode = 1;
      return;
    }

    logger.info("HTTP server closed successfully");
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
