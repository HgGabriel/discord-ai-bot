// Chance de mandar um GIF aleatório em qualquer mensagem (1 em N)
export const RANDOM_GIF_PROBABILITY = 1000000;

// Tamanho de mensagem aceito para chamar a IA
export const MIN_MESSAGE_LENGTH = 5;
export const MAX_MESSAGE_LENGTH = 400;

// Categorias de comandos
export const COMMAND_CATEGORIES = {
  FUN: 'fun',
  GENERAL: 'general',
  VOICE: 'voice'
} as const;

export type CommandCategory = typeof COMMAND_CATEGORIES[keyof typeof COMMAND_CATEGORIES];
