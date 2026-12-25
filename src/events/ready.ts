import { BotEvent } from "../shared/types/index.js";
import { logger } from "../core/logger.js";

export const readyEvent: BotEvent = {
  name: "ready",
  once: true,
  async execute(client) {
    logger.log(`🤖 ${client.user?.tag} está online!`);
    logger.log(`📊 Conectado a ${client.guilds.cache.size} servidor(es)`);

    client.user?.setPresence({
      status: 'online',
      activities: [{
        name: 'Me mencione para conversar',
        type: 4, // Status personalizado
      }]
    });
  },
};
