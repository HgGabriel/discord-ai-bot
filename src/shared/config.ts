import dotenv from "dotenv";
import { BotConfig } from "./types/Config.js";
import { DEFAULT_BOT_NAME, buildPersonalityPrompt } from "./personality.js";

// Load environment variables
dotenv.config();

class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

function validateRequiredEnvVar(name: string, value: string | undefined): string {
  if (!value || value.trim() === "") {
    throw new ConfigurationError(
      `Required environment variable ${name} is missing or empty. Please check your .env file.`
    );
  }
  return value.trim();
}

function parseArrayEnvVar(value: string | undefined, defaultValue: string[] = []): string[] {
  if (!value || value.trim() === "") {
    return defaultValue;
  }
  return value.split(",").map(item => item.trim()).filter(item => item.length > 0);
}

function parseBooleanEnvVar(value: string | undefined, defaultValue: boolean = false): boolean {
  if (!value) return defaultValue;
  return value.toLowerCase() === "true" || value === "1";
}

function parseDateEnvVar(value: string | undefined, defaultValue: Date): Date {
  if (!value) return defaultValue;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? defaultValue : parsed;
}

function optionalEnvVar(value: string | undefined): string | undefined {
  return value && value.trim() !== "" ? value.trim() : undefined;
}

const botName = optionalEnvVar(process.env.BOT_NAME) ?? DEFAULT_BOT_NAME;

// Create and validate configuration
export const config: BotConfig = {
  discord: {
    token: validateRequiredEnvVar("DISCORD_TOKEN", process.env.DISCORD_TOKEN),
    clientId: validateRequiredEnvVar("DISCORD_CLIENT_ID", process.env.DISCORD_CLIENT_ID),
  },
  bot: {
    name: botName,
    personalityPrompt: buildPersonalityPrompt(botName, process.env.PERSONALITY_PROMPT),
    createdAt: parseDateEnvVar(process.env.BOT_CREATED_AT, new Date()),
  },
  gemini: {
    apiKey: validateRequiredEnvVar("GOOGLE_API_KEY", process.env.GOOGLE_API_KEY),
    model: optionalEnvVar(process.env.GEMINI_MODEL) ?? "gemini-2.5-flash",
  },
  tenor: {
    apiKey: optionalEnvVar(process.env.TENOR_API_KEY),
    defaultQuery: optionalEnvVar(process.env.TENOR_DEFAULT_QUERY) ?? "funny",
  },
  permissions: {
    allowedUsers: parseArrayEnvVar(process.env.ALLOWED_USERS),
    voiceFollowUser: optionalEnvVar(process.env.VOICE_FOLLOW_USER),
  },
  server: {
    testServerId: optionalEnvVar(process.env.TEST_SERVER_ID),
    testingMode: parseBooleanEnvVar(process.env.TESTING_MODE, false),
  },
};

// Validate configuration at startup
export function validateConfiguration(): void {
  try {
    // Test that all required fields are present
    const requiredFields = [
      config.discord.token,
      config.discord.clientId,
      config.gemini.apiKey,
    ];

    requiredFields.forEach((field, index) => {
      if (!field) {
        throw new ConfigurationError(`Configuration validation failed at field index ${index}`);
      }
    });

    console.log("✅ Configuration validated successfully");
  } catch (error) {
    console.error("❌ Configuration validation failed:", error);
    throw error;
  }
}

export { ConfigurationError };