import { getVoiceConnection } from "@discordjs/voice";
import { Command } from "../../shared/types/index.js";
import { COMMAND_CATEGORIES } from "../../shared/constants.js";

export const leaveCommand: Command = {
  name: "leave",
  category: COMMAND_CATEGORIES.VOICE,
  description: "Sai do canal de voz",
  patterns: ["sai da call", "sair da call"],
  permissions: ["allowed_users"],
  async execute(message, services) {
    const connection = getVoiceConnection(message.guild!.id);
    
    if (!connection) {
      await message.reply("Não estou em nenhum canal de voz.");
      return;
    }

    try {
      connection.destroy();
      await message.reply("Saí da call. Até mais!");
      console.log("🔇 Left voice channel");
    } catch (error) {
      console.error("Error leaving voice channel:", error);
      await message.reply("Não consegui sair do canal de voz.");
    }
  },
};
