/** Respostas prontas usadas quando a IA não responde ou não é chamada. */
export const FALLBACK_REPLIES = [
  "Não entendi muito bem. Pode explicar de outro jeito?",
  "Hmm, essa eu vou ficar devendo.",
  "Não consegui pensar em nada bom agora. Tenta de novo daqui a pouco?",
  "Boa pergunta. Infelizmente não tenho uma boa resposta.",
  "Me pegou de surpresa. Reformula pra mim?",
];

export const ERROR_REPLIES = [
  "Algo deu errado aqui do meu lado. Tenta de novo em instantes.",
  "Tive um probleminha para responder. Já já eu volto ao normal.",
];

export function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
