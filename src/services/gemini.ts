import { GoogleGenAI, Part } from "@google/genai";
import { Message } from "discord.js";
import { config } from "../shared/config.js";
import { FALLBACK_REPLIES, pickRandom } from "../shared/replies.js";
import { logger } from "../core/logger.js";
import axios from "axios";

export class GeminiService {
  private ai: GoogleGenAI;
  private personalityPrompt: string;
  private model: string;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: config.gemini.apiKey });
    this.personalityPrompt = config.bot.personalityPrompt;
    this.model = config.gemini.model;
    logger.log(`🔑 Gemini ready (model: ${this.model})`);
  }

  async generateResponse(message: Message): Promise<string> {
    try {
      logger.log(
        "🤖 Generating AI response for user:",
        message.author.username
      );

      const userContext = `\n\nVocê atualmente está respondendo o usuário: "${message.author.username}."`;
      const fullPrompt = this.personalityPrompt + userContext;

      const contentParts: Part[] = [{ text: message.content }];

      if (message.attachments.size > 0) {
        for (const attachment of message.attachments.values()) {
          if (attachment.contentType?.startsWith("image/")) {
            try {
              const response = await axios.get(attachment.url, {
                responseType: "arraybuffer",
              });
              const imageBuffer = Buffer.from(response.data);
              contentParts.push({
                inlineData: {
                  mimeType: attachment.contentType,
                  data: imageBuffer.toString("base64"),
                },
              });
              logger.log(`🖼️ Added image attachment: ${attachment.name}`);
            } catch (error) {
              logger.error(
                `❌ Failed to download image attachment: ${attachment.name}`,
                error
              );
            }
          }
        }
      }

      const result = await this.ai.models.generateContent({
        model: this.model,
        contents: [
          {
            role: "user",
            parts: [{ text: fullPrompt }, ...contentParts],
          },
        ],
      });
      const responseText = result?.text || "";

      if (!responseText || responseText.trim() === "") {
        logger.warn("⚠️ Gemini returned empty response, using fallback");
        return this.getFallbackResponse();
      }

      return responseText;
    } catch (error) {
      logger.error("❌ Error generating Gemini response:", error);
      return this.handleApiError(error as Error);
    }
  }

  private handleApiError(error: Error): string {
    logger.error("Gemini API Error Details:", error.message);
    return this.getFallbackResponse();
  }

  private getFallbackResponse(): string {
    return pickRandom(FALLBACK_REPLIES);
  }

  // Method for testing purposes
  async testConnection(): Promise<boolean> {
    try {
      const result = await this.ai.models.generateContent({
        model: this.model,
        contents: [{ role: "user", parts: [{ text: "Responda apenas 'ok'" }] }],
      });
      return !!result?.text;
    } catch (error) {
      logger.error("Gemini connection test failed:", error);
      return false;
    }
  }
}
