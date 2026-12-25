import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EventHandler } from '../../../src/core/event-handler.js';

// Mock Discord client
const mockClient = {
  on: vi.fn(),
  once: vi.fn(),
  removeAllListeners: vi.fn()
};

// Mock fs/promises for event loading
vi.mock('fs/promises', () => ({
  readdir: vi.fn().mockResolvedValue([])
}));

describe('EventHandler', () => {
  let eventHandler: EventHandler;

  beforeEach(() => {
    vi.clearAllMocks();
    eventHandler = new EventHandler(mockClient as any);
  });

  describe('loadEvents', () => {
    it('should initialize without errors', async () => {
      await expect(eventHandler.loadEvents()).resolves.not.toThrow();
    });
  });

  describe('registerManualEvent', () => {
    it('should register a manual event', () => {
      const mockEvent = {
        name: 'testEvent',
        execute: vi.fn()
      };

      eventHandler.registerManualEvent(mockEvent);
      
      const loadedEvents = eventHandler.getLoadedEvents();
      expect(loadedEvents).toContainEqual(mockEvent);
    });

    it('should register a one-time event', () => {
      const mockEvent = {
        name: 'testOnceEvent',
        once: true,
        execute: vi.fn()
      };

      eventHandler.registerManualEvent(mockEvent);
      
      expect(mockClient.once).toHaveBeenCalledWith('testOnceEvent', expect.any(Function));
    });

    it('should register a recurring event', () => {
      const mockEvent = {
        name: 'testRecurringEvent',
        once: false,
        execute: vi.fn()
      };

      eventHandler.registerManualEvent(mockEvent);
      
      expect(mockClient.on).toHaveBeenCalledWith('testRecurringEvent', expect.any(Function));
    });
  });

  describe('getLoadedEvents', () => {
    it('should return an array of events', () => {
      const events = eventHandler.getLoadedEvents();
      expect(Array.isArray(events)).toBe(true);
    });
  });

  describe('getEvent', () => {
    it('should return undefined for non-existent event', () => {
      const event = eventHandler.getEvent('nonExistentEvent');
      expect(event).toBeUndefined();
    });

    it('should return event for existing event', () => {
      const mockEvent = {
        name: 'existingEvent',
        execute: vi.fn()
      };

      eventHandler.registerManualEvent(mockEvent);
      
      const retrievedEvent = eventHandler.getEvent('existingEvent');
      expect(retrievedEvent).toEqual(mockEvent);
    });
  });

  describe('removeEvent', () => {
    it('should remove an existing event', () => {
      const mockEvent = {
        name: 'removableEvent',
        execute: vi.fn()
      };

      eventHandler.registerManualEvent(mockEvent);
      
      const removed = eventHandler.removeEvent('removableEvent');
      expect(removed).toBe(true);
      expect(mockClient.removeAllListeners).toHaveBeenCalledWith('removableEvent');
    });

    it('should return false for non-existent event', () => {
      const removed = eventHandler.removeEvent('nonExistentEvent');
      expect(removed).toBe(false);
    });
  });
});