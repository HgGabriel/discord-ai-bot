import { BotEvent } from "../shared/types/index.js";
import { CommandHandler } from "../core/command-handler.js";
import { config } from "../shared/config.js";
import { RANDOM_GIF_PROBABILITY, MIN_MESSAGE_LENGTH, MAX_MESSAGE_LENGTH } from "../shared/constants.js";
import { TenorService } from "../services/tenor.js";
import { GeminiService } from "../services/gemini.js";
import { logger } from "../core/logger.js";
import { ERROR_REPLIES, FALLBACK_REPLIES, pickRandom } from "../shared/replies.js";

// Initialize services
const tenorService = new TenorService();
const geminiService = new GeminiService();

// Initialize command handler (will be loaded in the main application)
let commandHandler: CommandHandler;

export const messageCreateEvent: BotEvent = {
  name: "messageCreate",
  async execute(client, message) {
    // Skip bot messages
    if (message.author.bot) return;
    
    // If in testing mode, only respond to messages from the test server
    if (config.server.testingMode && message.guild?.id !== config.server.testServerId) {
      return;
    }

    // Initialize command handler if not already done
    if (!commandHandler) {
      commandHandler = new CommandHandler();
      await commandHandler.loadCommands();
    }

    const content = message.content.toLowerCase();
    const botMention = `<@${config.discord.clientId}>`;
    const isMentioned = content.includes(botMention);

    // GIF aleatório raro (1 em RANDOM_GIF_PROBABILITY mensagens)
    const randomNumber = Math.floor(Math.random() * RANDOM_GIF_PROBABILITY);
    if (randomNumber === 0) {
      const randomGif = await tenorService.getRandomGif();
      if (randomGif) {
        await message.channel.send(randomGif);
        return;
      }
    }

    // Try to handle the message with the command handler
    const wasHandled = await commandHandler.handleMessage(message);
    
    // If no command was matched and the bot was mentioned, try AI response or default
    if (!wasHandled && isMentioned) {
      await handleMentionFallback(message, content);
    }
  },
};

async function handleMentionFallback(message: any, content: string): Promise<void> {
  try {
    await message.channel.sendTyping();

    // Pequena pausa aleatória (1 a 3 s) para a resposta parecer mais natural
    const typingDelay = Math.floor(Math.random() * 2000) + 1000;
    await new Promise(resolve => setTimeout(resolve, typingDelay));

    if (content.length >= MIN_MESSAGE_LENGTH && content.length <= MAX_MESSAGE_LENGTH) {
      const aiResponse = await geminiService.generateResponse(message);
      if (aiResponse?.trim()) {
        await message.reply(aiResponse);
        return;
      }
    }

    await message.reply(pickRandom(FALLBACK_REPLIES));
  } catch (error) {
    logger.error("Error in mention fallback:", error);
    await message.reply(pickRandom(ERROR_REPLIES));
  }
}
