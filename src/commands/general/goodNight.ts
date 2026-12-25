import { Command } from "../../shared/types/index.js";
import { COMMAND_CATEGORIES } from "../../shared/constants.js";
import { pickRandom } from "../../shared/replies.js";

export const goodNightCommand: Command = {
  name: "goodNight",
  category: COMMAND_CATEGORIES.GENERAL,
  description: 'Responde a "boa noite"',
  patterns: ["boa noite"],
  async execute(message, services) {
    const hour = new Date().getHours();
    const isNight = hour >= 18 || hour < 5;

    const onTime = [
      "Boa noite! 🌙",
      "Boa noite, descansa bem!",
      "Boa noite! Até amanhã.",
    ];
    const offTime = [
      "Boa noite? Ainda tá cedo, mas tudo bem.",
      "Já vai dormir? Boa noite, então!",
    ];

    await message.reply(pickRandom(isNight ? onTime : offTime));
  },
};
