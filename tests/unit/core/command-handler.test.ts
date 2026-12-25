import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CommandHandler } from '../../../src/core/command-handler.js';

// Mock the config
vi.mock('../../../src/shared/config.js', () => ({
  config: {
    discord: {
      clientId: 'test-client-id'
    },
    permissions: {
      allowedUsers: ['testuser', 'admin'],
    }
  }
}));

// Mock services
vi.mock('../../../src/services/gemini.js', () => ({
  GeminiService: vi.fn().mockImplementation(() => ({
    generateResponse: vi.fn().mockResolvedValue('AI response')
  }))
}));

vi.mock('../../../src/services/tenor.js', () => ({
  TenorService: vi.fn().mockImplementation(() => ({
    getRandomGif: vi.fn().mockResolvedValue('https://example.com/gif.gif')
  }))
}));

// Mock fs/promises for command loading
vi.mock('fs/promises', () => ({
  readdir: vi.fn().mockResolvedValue([])
}));

describe('CommandHandler', () => {
  let commandHandler: CommandHandler;

  beforeEach(() => {
    commandHandler = new CommandHandler();
  });

  describe('loadCommands', () => {
    it('should initialize without errors', async () => {
      await expect(commandHandler.loadCommands()).resolves.not.toThrow();
    });
  });

  describe('handleMessage', () => {
    it('should handle bot mentions correctly', async () => {
      const mockMessage = {
        content: '<@test-client-id> hello',
        author: {
          username: 'testuser'
        }
      };

      const result = await commandHandler.handleMessage(mockMessage as any);
      expect(typeof result).toBe('boolean');
    });

    it('should ignore messages without bot mention for most commands', async () => {
      const mockMessage = {
        content: 'hello world',
        author: {
          username: 'testuser'
        }
      };

      const result = await commandHandler.handleMessage(mockMessage as any);
      expect(result).toBe(false);
    });

    it('should handle errors gracefully', async () => {
      const mockMessage = {
        content: '<@test-client-id> test',
        author: {
          username: 'testuser'
        },
        reply: vi.fn().mockRejectedValue(new Error('Reply failed'))
      };

      const result = await commandHandler.handleMessage(mockMessage as any);
      expect(typeof result).toBe('boolean');
    });
  });

  describe('getLoadedCommands', () => {
    it('should return an array of commands', () => {
      const commands = commandHandler.getLoadedCommands();
      expect(Array.isArray(commands)).toBe(true);
    });
  });

  describe('getServices', () => {
    it('should return service container', () => {
      const services = commandHandler.getServices();
      expect(services).toBeDefined();
      expect(services.config).toBeDefined();
    });
  });
});