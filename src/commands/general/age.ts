import { Command } from "../../shared/types/index.js";
import { COMMAND_CATEGORIES } from "../../shared/constants.js";

export const ageCommand: Command = {
  name: "age",
  category: COMMAND_CATEGORIES.GENERAL,
  description: "Diz há quanto tempo o bot existe (BOT_CREATED_AT)",
  patterns: ["quantos anos você tem", "qual sua idade", "sua idade"],
  async execute(message, services) {
    const createdAt = services.config.bot.createdAt;
    const totalDays = Math.max(0, Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24)));

    if (totalDays >= 365) {
      const years = Math.floor(totalDays / 365);
      const remainingDays = totalDays % 365;
      await message.reply(`Estou no ar há ${years} ano(s) e ${remainingDays} dia(s)!`);
    } else {
      await message.reply(`Estou no ar há ${totalDays} dia(s)!`);
    }
  },
};
