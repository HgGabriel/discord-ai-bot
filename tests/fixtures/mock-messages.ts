import { vi } from 'vitest';

export const createMockMessage = (overrides: any = {}) => ({
  content: 'test message',
  author: {
    username: 'testuser',
    bot: false,
    ...overrides.author
  },
  guild: {
    id: 'test-guild-id',
    name: 'Test Guild',
    ...overrides.guild
  },
  channel: {
    send: vi.fn().mockResolvedValue(undefined),
    ...overrides.channel
  },
  member: {
    voice: {
      channel: null
    },
    ...overrides.member
  },
  reply: vi.fn().mockResolvedValue(undefined),
  ...overrides
});

export const createMockMentionMessage = (content: string = 'hello') => 
  createMockMessage({
    content: `<@test-client-id> ${content}`
  });

export const createMockVoiceMessage = () =>
  createMockMessage({
    member: {
      voice: {
        channel: {
          id: 'voice-channel-id',
          name: 'Voice Channel'
        }
      }
    }
  });