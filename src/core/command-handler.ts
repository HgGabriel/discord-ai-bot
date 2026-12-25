import { Message } from "discord.js";
import { Command, ServiceContainer } from "../shared/types/index.js";
import { config } from "../shared/config.js";
import { GeminiService } from "../services/gemini.js";
import { TenorService } from "../services/tenor.js";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readdir } from 'fs/promises';
import { logger } from "./logger.js";
import { ERROR_REPLIES, pickRandom } from "../shared/replies.js";

export class CommandHandler {
  private commands: Map<string, Command> = new Map();
  private services: ServiceContainer;

  constructor() {
    this.services = {
      config,
      gemini: new GeminiService(),
      tenor: new TenorService(),
    };
  }

  async loadCommands(): Promise<void> {
    try {
      logger.log("📂 Loading commands dynamically...");
      
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = dirname(__filename);
      const commandsPath = join(__dirname, '..', 'commands');
      
      await this.loadCommandsFromDirectory(commandsPath);
      
      logger.log(`✅ Loaded ${this.commands.size} commands:`, Array.from(this.commands.keys()));
    } catch (error) {
      logger.error("❌ Error loading commands:", error);
      throw error;
    }
  }

  private async loadCommandsFromDirectory(dirPath: string): Promise<void> {
    try {
      const entries = await readdir(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
          // Recursively load commands from subdirectories
          await this.loadCommandsFromDirectory(fullPath);
        } else if (entry.isFile() && /\.(ts|js)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
          await this.loadCommandFromFile(fullPath);
        }
      }
    } catch (error) {
      logger.error(`Error reading directory ${dirPath}:`, error);
    }
  }

  private async loadCommandFromFile(filePath: string): Promise<void> {
    try {
      // Convert file path to module path for import
      const modulePath = 'file://' + filePath.replace(/\\/g, '/');
      const module = await import(modulePath);
      
      // Look for exported commands in the module
      for (const [exportName, exportValue] of Object.entries(module)) {
        if (this.isValidCommand(exportValue)) {
          const command = exportValue as Command;
          this.commands.set(command.name, command);
          logger.log(`📝 Loaded command: ${command.name} (${command.category})`);
        }
      }
    } catch (error) {
      logger.error(`Error loading command from ${filePath}:`, error);
    }
  }

  private isValidCommand(obj: any): obj is Command {
    return (
      obj &&
      typeof obj === 'object' &&
      typeof obj.name === 'string' &&
      typeof obj.category === 'string' &&
      typeof obj.description === 'string' &&
      Array.isArray(obj.patterns) &&
      typeof obj.execute === 'function'
    );
  }

  async handleMessage(message: Message): Promise<boolean> {
    try {
      const content = message.content.toLowerCase();
      const botMention = `<@${config.discord.clientId}>`;
      const isMentioned = content.includes(botMention);
      
      // Check if message matches any command patterns
      for (const [commandName, command] of this.commands) {
        if (this.matchesCommand(content, command, isMentioned)) {
          logger.log(`🎯 Executing command: ${commandName}`);
          
          // Check permissions if required
          if (command.permissions && !(await this.hasPermission(message.author.username, command.permissions))) {
            logger.log(`🚫 Permission denied for user ${message.author.username} on command ${commandName}`);
            const { PermissionManager } = await import('./permission-manager.js');
            await message.reply(PermissionManager.getPermissionDeniedMessage());
            return true;
          }
          
          await command.execute(message, this.services);
          return true;
        }
      }
      
      return false;
    } catch (error) {
      logger.error("❌ Error handling command:", error);
      
      try {
        await message.reply(pickRandom(ERROR_REPLIES));
      } catch (replyError) {
        logger.error("Failed to send error message:", replyError);
      }
      
      return false;
    }
  }

  private matchesCommand(content: string, command: Command, isMentioned: boolean): boolean {
    // Por padrão o comando só roda quando o bot é mencionado
    const requiresMention = command.requiresMention !== false;
    
    if (requiresMention && !isMentioned) {
      return false;
    }
    
    // Check if content matches any of the command patterns
    return command.patterns.some(pattern => content.includes(pattern.toLowerCase()));
  }

  private async hasPermission(username: string, requiredPermissions: string[]): Promise<boolean> {
    const { PermissionManager } = await import('./permission-manager.js');
    const granted = PermissionManager.hasPermission(username, requiredPermissions);
    PermissionManager.logPermissionCheck(username, requiredPermissions, granted);
    return granted;
  }

  // Get all loaded commands (for debugging/info purposes)
  getLoadedCommands(): Command[] {
    return Array.from(this.commands.values());
  }

  // Get command by name
  getCommand(name: string): Command | undefined {
    return this.commands.get(name);
  }

  // Get services (for testing purposes)
  getServices(): ServiceContainer {
    return this.services;
  }
}