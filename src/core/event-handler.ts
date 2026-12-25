import { Client } from "discord.js";
import { BotEvent } from "../shared/types/index.js";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readdir } from 'fs/promises';
import { logger } from "./logger.js";

export class EventHandler {
  private client: Client;
  private events: Map<string, BotEvent> = new Map();

  constructor(client: Client) {
    this.client = client;
  }

  async loadEvents(): Promise<void> {
    try {
      logger.log("📅 Loading events dynamically...");
      
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = dirname(__filename);
      const eventsPath = join(__dirname, '..', 'events');
      
      await this.loadEventsFromDirectory(eventsPath);
      
      logger.log(`✅ Loaded ${this.events.size} events:`, Array.from(this.events.keys()));
    } catch (error) {
      logger.error("❌ Error loading events:", error);
      throw error;
    }
  }

  private async loadEventsFromDirectory(dirPath: string): Promise<void> {
    try {
      const entries = await readdir(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
          // Recursively load events from subdirectories
          await this.loadEventsFromDirectory(fullPath);
        } else if (entry.isFile() && entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) {
          await this.loadEventFromFile(fullPath);
        }
      }
    } catch (error) {
      logger.error(`Error reading directory ${dirPath}:`, error);
    }
  }

  private async loadEventFromFile(filePath: string): Promise<void> {
    try {
      // Convert file path to module path for import
      const modulePath = 'file://' + filePath.replace(/\\/g, '/');
      const module = await import(modulePath);
      
      // Look for exported events in the module
      for (const [exportName, exportValue] of Object.entries(module)) {
        if (this.isValidEvent(exportValue)) {
          const event = exportValue as BotEvent;
          this.events.set(event.name, event);
          this.registerEvent(event);
          logger.log(`📅 Loaded event: ${event.name} (once: ${event.once || false})`);
        }
      }
    } catch (error) {
      logger.error(`Error loading event from ${filePath}:`, error);
    }
  }

  private isValidEvent(obj: any): obj is BotEvent {
    return (
      obj &&
      typeof obj === 'object' &&
      typeof obj.name === 'string' &&
      typeof obj.execute === 'function'
    );
  }

  private registerEvent(event: BotEvent): void {
    try {
      if (event.once) {
        this.client.once(event.name as any, (...args) => {
          this.executeEvent(event, ...args);
        });
      } else {
        this.client.on(event.name as any, (...args) => {
          this.executeEvent(event, ...args);
        });
      }
    } catch (error) {
      logger.error(`❌ Error registering event ${event.name}:`, error);
    }
  }

  private async executeEvent(event: BotEvent, ...args: any[]): Promise<void> {
    try {
      logger.log(`🎯 Executing event: ${event.name}`);
      await event.execute(this.client, ...args);
    } catch (error) {
      logger.error(`❌ Error executing event ${event.name}:`, error);
    }
  }

  // Get all loaded events (for debugging/info purposes)
  getLoadedEvents(): BotEvent[] {
    return Array.from(this.events.values());
  }

  // Get event by name
  getEvent(name: string): BotEvent | undefined {
    return this.events.get(name);
  }

  // Manually register an event (for testing or special cases)
  registerManualEvent(event: BotEvent): void {
    this.events.set(event.name, event);
    this.registerEvent(event);
    logger.log(`📅 Manually registered event: ${event.name}`);
  }

  // Remove an event listener (for testing or dynamic changes)
  removeEvent(eventName: string): boolean {
    const event = this.events.get(eventName);
    if (event) {
      this.client.removeAllListeners(eventName as any);
      this.events.delete(eventName);
      logger.log(`🗑️ Removed event: ${eventName}`);
      return true;
    }
    return false;
  }
}