import { Command } from "../../shared/types/index.js";
import { COMMAND_CATEGORIES } from "../../shared/constants.js";
import { pickRandom } from "../../shared/replies.js";

export const goodMorningCommand: Command = {
  name: "goodMorning",
  category: COMMAND_CATEGORIES.GENERAL,
  description: 'Responde a "bom dia"',
  patterns: ["bom dia"],
  async execute(message, services) {
    const hour = new Date().getHours();
    const isMorning = hour >= 5 && hour < 12;

    const onTime = [
      "Bom dia! ☀️",
      "Bom dia! Bora que hoje rende.",
      "Bom dia! Já tomou café?",
      "Bom dia pra você também!",
    ];
    const offTime = [
      "Bom dia? Já passou do meio-dia, mas vale a intenção.",
      "Bom dia atrasado, mas bom dia!",
    ];

    await message.reply(pickRandom(isMorning ? onTime : offTime));
  },
};
