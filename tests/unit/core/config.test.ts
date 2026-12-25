import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock environment variables
const mockEnv = {
  DISCORD_TOKEN: 'test-discord-token',
  DISCORD_CLIENT_ID: 'test-client-id',
  GOOGLE_API_KEY: 'test-google-key',
  ALLOWED_USERS: 'user1,user2,user3',
  TEST_SERVER_ID: 'test-server-id',
  TESTING_MODE: 'false',
  BOT_NAME: 'Robô de Teste'
};

vi.mock('dotenv', () => ({
  default: {
    config: vi.fn()
  }
}));

describe('Configuration', () => {
  beforeEach(() => {
    // Reset process.env
    Object.keys(mockEnv).forEach(key => {
      process.env[key] = mockEnv[key as keyof typeof mockEnv];
    });
  });

  it('should load configuration with all required fields', async () => {
    const { config } = await import('../../../src/shared/config.js');
    
    expect(config.discord.token).toBe('test-discord-token');
    expect(config.discord.clientId).toBe('test-client-id');
    expect(config.gemini.apiKey).toBe('test-google-key');
    expect(config.permissions.allowedUsers).toEqual(['user1', 'user2', 'user3']);
    expect(config.bot.name).toBe('Robô de Teste');
    expect(config.bot.personalityPrompt).toContain('Robô de Teste');
    expect(config.server.testServerId).toBe('test-server-id');
    expect(config.server.testingMode).toBe(false);
  });

  it('should use default values when environment variables are missing', async () => {
    // Remove some env vars
    delete process.env.ALLOWED_USERS;
    delete process.env.TESTING_MODE;
    delete process.env.BOT_NAME;
    delete process.env.TENOR_API_KEY;
    
    // Re-import to get fresh config
    vi.resetModules();
    const { config } = await import('../../../src/shared/config.js');
    
    expect(config.permissions.allowedUsers).toEqual([]);
    expect(config.bot.name).toBe('Assistente');
    expect(config.gemini.model).toBe('gemini-2.5-flash');
    expect(config.tenor.apiKey).toBeUndefined();
    expect(config.server.testingMode).toBe(false);
  });

  it('should validate configuration successfully', async () => {
    const { validateConfiguration } = await import('../../../src/shared/config.js');
    
    expect(() => validateConfiguration()).not.toThrow();
  });

  it('should throw ConfigurationError for missing required fields', async () => {
    delete process.env.DISCORD_TOKEN;
    
    vi.resetModules();
    
    await expect(async () => {
      await import('../../../src/shared/config.js');
    }).rejects.toThrow();
  });

  it('should parse boolean environment variables correctly', async () => {
    process.env.TESTING_MODE = 'true';
    
    vi.resetModules();
    const { config } = await import('../../../src/shared/config.js');
    
    expect(config.server.testingMode).toBe(true);
  });

  it('should use PERSONALITY_PROMPT when provided', async () => {
    process.env.PERSONALITY_PROMPT = 'Você é um pirata educado.';

    vi.resetModules();
    const { config } = await import('../../../src/shared/config.js');

    expect(config.bot.personalityPrompt).toBe('Você é um pirata educado.');
    delete process.env.PERSONALITY_PROMPT;
  });

  it('should parse array environment variables correctly', async () => {
    process.env.ALLOWED_USERS = 'user1, user2 , user3,';
    
    vi.resetModules();
    const { config } = await import('../../../src/shared/config.js');
    
    expect(config.permissions.allowedUsers).toEqual(['user1', 'user2', 'user3']);
  });
});