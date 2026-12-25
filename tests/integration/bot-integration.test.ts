import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock all external dependencies
vi.mock('discord.js', () => ({
  Client: vi.fn().mockImplementation(() => ({
    login: vi.fn().mockResolvedValue('logged in'),
    destroy: vi.fn(),
    on: vi.fn(),
    once: vi.fn(),
    user: { tag: 'TestBot#1234' },
    guilds: { cache: { size: 1 } },
    users: { cache: { size: 10 } }
  })),
  GatewayIntentBits: {
    Guilds: 1,
    GuildMessages: 2,
    GuildMembers: 4,
    MessageContent: 8,
    GuildVoiceStates: 16
  }
}));

vi.mock('@google/genai', () => ({
  GoogleGenAI: vi.fn().mockImplementation(() => ({
    models: {
      generateContent: vi.fn().mockResolvedValue({
        text: () => 'Test AI response'
      })
    }
  }))
}));

vi.mock('dotenv', () => ({
  default: {
    config: vi.fn()
  }
}));

// Mock environment variables
process.env.DISCORD_TOKEN = 'test-token';
process.env.DISCORD_CLIENT_ID = 'test-client-id';
process.env.GOOGLE_API_KEY = 'test-api-key';

describe('Bot Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize configuration without errors', async () => {
    const { config, validateConfiguration } = await import('../../src/shared/config.js');
    
    expect(() => validateConfiguration()).not.toThrow();
    expect(config.discord.token).toBeDefined();
    expect(config.gemini.apiKey).toBeDefined();
  });

  it('should create services without errors', async () => {
    const { GeminiService } = await import('../../src/services/gemini.js');
    const { TenorService } = await import('../../src/services/tenor.js');
    
    expect(() => new GeminiService()).not.toThrow();
    expect(() => new TenorService()).not.toThrow();
  });

  it('should create handlers without errors', async () => {
    const { CommandHandler } = await import('../../src/core/command-handler.js');
    const { EventHandler } = await import('../../src/core/event-handler.js');
    const { Client } = await import('discord.js');
    
    const client = new Client({ intents: [] });
    
    expect(() => new CommandHandler()).not.toThrow();
    expect(() => new EventHandler(client as any)).not.toThrow();
  });

  it('should handle message flow without errors', async () => {
    const { CommandHandler } = await import('../../src/core/command-handler.js');
    
    const commandHandler = new CommandHandler();
    await commandHandler.loadCommands();
    
    const mockMessage = {
      content: '<@test-client-id> hello',
      author: {
        username: 'testuser',
        bot: false
      },
      guild: {
        id: 'test-guild'
      },
      reply: vi.fn().mockResolvedValue(undefined)
    };
    
    const result = await commandHandler.handleMessage(mockMessage as any);
    expect(typeof result).toBe('boolean');
  });
});