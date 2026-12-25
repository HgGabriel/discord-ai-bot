import { BotEvent } from "../shared/types/index.js";
import { getVoiceConnection, joinVoiceChannel } from "@discordjs/voice";
import { config } from "../shared/config.js";
import { logger } from "../core/logger.js";

/**
 * Opcional: se VOICE_FOLLOW_USER estiver definido, o bot acompanha esse usuário
 * entre os canais de voz e sai quando ele sai.
 */
export const voiceStateUpdateEvent: BotEvent = {
  name: "voiceStateUpdate",
  async execute(client, oldState, newState) {
    const followUser = config.permissions.voiceFollowUser;
    if (!followUser || newState.member?.user.username !== followUser) return;

    try {
      const connection = getVoiceConnection(newState.guild.id);

      if (newState.channelId === null) {
        connection?.destroy();
        logger.log(`🔇 ${followUser} left voice, disconnecting`);
      } else {
        joinVoiceChannel({
          channelId: newState.channelId,
          guildId: newState.guild.id,
          adapterCreator: newState.guild.voiceAdapterCreator,
        });
        logger.log(`🎧 Following ${followUser} to voice channel: ${newState.channel?.name}`);
      }
    } catch (error) {
      logger.error("Error in voice state update:", error);
    }
  },
};
