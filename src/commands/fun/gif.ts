import { Command } from "../../shared/types/index.js";
import { COMMAND_CATEGORIES } from "../../shared/constants.js";

const TRIGGER = "gif";

export const gifCommand: Command = {
  name: "gif",
  category: COMMAND_CATEGORIES.FUN,
  description: "Busca um GIF no Tenor. Ex.: @bot gif gatinho",
  patterns: [TRIGGER],
  async execute(message, services) {
    // Usa o que vier depois de "gif" como termo de busca
    const content = message.content.toLowerCase();
    const query = content.slice(content.indexOf(TRIGGER) + TRIGGER.length).replace(/<@!?\d+>/g, "").trim();

    try {
      const gif = await services.tenor?.getRandomGif(query);
      if (gif && 'send' in message.channel) {
        await message.channel.send(gif);
      } else {
        await message.reply("Não achei nenhum GIF agora.");
      }
    } catch (error) {
      console.error("Error sending GIF:", error);
      await message.reply("Não consegui buscar o GIF agora.");
    }
  },
};
