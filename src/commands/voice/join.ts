import { getVoiceConnection, joinVoiceChannel } from "@discordjs/voice";
import { Command } from "../../shared/types/index.js";
import { COMMAND_CATEGORIES } from "../../shared/constants.js";

export const joinCommand: Command = {
  name: "join",
  category: COMMAND_CATEGORIES.VOICE,
  description: "Entra no canal de voz de quem chamou",
  patterns: ["entra na call", "entrar na call"],
  permissions: ["allowed_users"],
  async execute(message, services) {
    const channel = message.member?.voice.channel;
    if (!channel) {
      await message.reply("Entra num canal de voz primeiro que eu vou atrás.");
      return;
    }

    const connection = getVoiceConnection(message.guild!.id);
    if (connection) {
      connection.destroy();
    }

    try {
      joinVoiceChannel({
        channelId: channel.id,
        guildId: message.guild!.id,
        adapterCreator: message.guild!.voiceAdapterCreator,
      });
      await message.reply(`Entrei em ${channel.name}.`);
      
      console.log(`🎵 Joined voice channel: ${channel.name}`);
    } catch (error) {
      console.error("Error joining voice channel:", error);
      await message.reply("Não consegui entrar no canal de voz.");
    }
  },
};
