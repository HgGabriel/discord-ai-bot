import { Client } from "discord.js";

export interface BotEvent {
  name: string;
  once?: boolean;
  execute(client: Client, ...args: any[]): Promise<void>;
}