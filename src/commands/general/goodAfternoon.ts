import { Command } from "../../shared/types/index.js";
import { COMMAND_CATEGORIES } from "../../shared/constants.js";
import { pickRandom } from "../../shared/replies.js";

export const goodAfternoonCommand: Command = {
  name: "goodAfternoon",
  category: COMMAND_CATEGORIES.GENERAL,
  description: 'Responde a "boa tarde"',
  patterns: ["boa tarde"],
  async execute(message, services) {
    const hour = new Date().getHours();
    const isAfternoon = hour >= 12 && hour < 18;

    const onTime = [
      "Boa tarde!",
      "Boa tarde! Como tá o dia por aí?",
      "Boa tarde pra você também!",
    ];
    const offTime = [
      "Boa tarde? Pelo relógio já é outra hora, mas boa tarde!",
      "A tarde já passou, mas fica o desejo.",
    ];

    await message.reply(pickRandom(isAfternoon ? onTime : offTime));
  },
};
