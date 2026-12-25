import { config, validateConfiguration } from "./shared/config.js";
import { client } from "./core/client.js";
import { EventHandler } from "./core/event-handler.js";
import { logger } from "./core/logger.js";

async function startBot() {
  try {
    logger.log(`🚀 Starting ${config.bot.name}...`);

    // Validate configuration
    validateConfiguration();

    // Initialize event handler
    const eventHandler = new EventHandler(client);

    // Load all events dynamically
    await eventHandler.loadEvents();

    // Login to Discord with timeout
    const LOGIN_TIMEOUT_MS = 30000; // 30 seconds
    logger.log("🔐 Logging in to Discord...");
    logger.log(`⏱️  Login timeout set to ${LOGIN_TIMEOUT_MS / 1000} seconds`);
    logger.log("📡 Attempting to connect to Discord gateway...");

    const loginPromise = client.login(config.discord.token);
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => {
        reject(
          new Error(
            `Login timeout: Failed to connect to Discord within ${
              LOGIN_TIMEOUT_MS / 1000
            } seconds. Check your token and internet connection.`
          )
        );
      }, LOGIN_TIMEOUT_MS);
    });

    await Promise.race([loginPromise, timeoutPromise]);
    logger.log("✅ Successfully logged in to Discord!");
  } catch (error) {
    logger.error("❌ Failed to start bot:", error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on("SIGINT", () => {
  logger.log("\n🛑 Received SIGINT, shutting down gracefully...");
  client.destroy();
  process.exit(0);
});

process.on("SIGTERM", () => {
  logger.log("\n🛑 Received SIGTERM, shutting down gracefully...");
  client.destroy();
  process.exit(0);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  logger.error("❌ Unhandled Rejection at:", promise, "reason:", reason);
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  logger.error("❌ Uncaught Exception:", error);
  process.exit(1);
});

// Start the bot
startBot();
