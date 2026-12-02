import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { getEnvConfig } from "./config/env.js";

async function bootstrap() {
  const { port, jwtSecret } = getEnvConfig();

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not configured. Set JWT_SECRET in server/.env.");
  }

  await connectDatabase();

  const app = createApp();
  const server = app.listen(port, () => {
    console.log(`[server] Motobond API listening on http://localhost:${port}`);
  });

  const shutdown = async () => {
    console.log("[server] Shutting down gracefully...");
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

bootstrap().catch((err) => {
  console.error("[server] Startup failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
