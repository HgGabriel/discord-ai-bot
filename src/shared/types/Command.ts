import { Message } from "discord.js";
import { ServiceContainer } from "./Config.js";

export interface Command {
  name: string;
  category: string;
  description: string;
  patterns: string[];
  permissions?: string[];
  /** Se false, o comando funciona sem mencionar o bot. Padrão: true. */
  requiresMention?: boolean;
  execute(message: Message, services: ServiceContainer): Promise<void>;
}
