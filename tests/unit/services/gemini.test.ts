import { describe, it, expect, vi, beforeEach } from "vitest";
import { GeminiService } from "../../../src/services/gemini.js";

// Mock the Google GenAI module
vi.mock("@google/genai", () => ({
  GoogleGenAI: vi.fn().mockImplementation(() => ({
    models: {
      generateContent: vi.fn().mockResolvedValue({
        text: "Mocked AI response",
      }),
    },
  })),
}));

// Mock config
vi.mock("../../../src/shared/config.js", () => ({
  config: {
    bot: {
      name: "Assistente",
      personalityPrompt: "Você é um bot de teste.",
    },
    gemini: {
      apiKey: "test-api-key",
      model: "gemini-2.5-flash",
    },
  },
}));

describe("GeminiService", () => {
  let geminiService: GeminiService;

  beforeEach(() => {
    geminiService = new GeminiService();
  });

  describe("generateResponse", () => {
    it("should generate a response for a valid message", async () => {
      const mockMessage = {
        content: "Hello, bot!",
        author: {
          username: "testuser",
        },
        attachments: new Map(),
      };

      const response = await geminiService.generateResponse(mockMessage as any);

      expect(response).toBeDefined();
      expect(typeof response).toBe("string");
    });

    it("should return fallback response on API error", async () => {
      const mockMessage = {
        content: "Test message",
        author: {
          username: "testuser",
        },
        attachments: new Map(),
      };

      // Mock API error
      const errorService = new GeminiService();
      (errorService as any).ai.models.generateContent = vi
        .fn()
        .mockRejectedValue(new Error("API Error"));

      const response = await errorService.generateResponse(mockMessage as any);

      expect(response).toBeDefined();
      expect(typeof response).toBe("string");
      // Should be one of the fallback responses
      expect(response.length).toBeGreaterThan(0);
    });

    it("should handle empty responses", async () => {
      const mockMessage = {
        content: "Test",
        author: {
          username: "testuser",
        },
        attachments: new Map(),
      };

      const emptyService = new GeminiService();
      (emptyService as any).ai.models.generateContent = vi
        .fn()
        .mockResolvedValue({
          text: "",
        });

      const response = await emptyService.generateResponse(mockMessage as any);

      expect(response).toBeDefined();
      expect(response.length).toBeGreaterThan(0);
    });
  });

  describe("testConnection", () => {
    it("should return true for successful connection", async () => {
      const result = await geminiService.testConnection();
      expect(result).toBe(true);
    });

    it("should return false for failed connection", async () => {
      const failService = new GeminiService();
      (failService as any).ai.models.generateContent = vi
        .fn()
        .mockRejectedValue(new Error("Connection failed"));

      const result = await failService.testConnection();
      expect(result).toBe(false);
    });
  });
});
