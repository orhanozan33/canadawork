import http from "http";
import { createApp } from "./app";
import { env } from "./core/env";
import { connectPrisma } from "./core/prisma";
import { logger } from "./utils/logger";

async function bootstrap() {
  try {
    await connectPrisma();

    const app = createApp();
    const server = http.createServer(app);

    server.listen(env.PORT, () => {
      logger.info(`🚀 API listening on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    logger.error("Failed to bootstrap application", error);
    process.exit(1);
  }
}

bootstrap();

