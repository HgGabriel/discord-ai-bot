# Discord AI Bot

Bot de Discord em TypeScript que conversa com IA (Google Gemini), entende imagens, busca GIFs no Tenor e entra em canais de voz. O nome e a personalidade vêm de variáveis de ambiente, então ele serve para qualquer servidor.

> Este projeto nasceu de um bot que fiz por diversão para um servidor do Discord entre amigos. Esta é a versão aberta e neutra, sem nada daquele servidor, pensada para quem quiser usar ou estudar o código.

## O que ele faz

- **Conversa com IA:** quando é mencionado, responde com o Gemini seguindo um prompt de personalidade configurável.
- **Entende imagens:** se a mensagem tiver uma imagem anexada, ela vai junto para o modelo.
- **GIFs:** `@bot gif gatinho` busca um GIF no Tenor.
- **Canal de voz:** `@bot entra na call` e `@bot sai da call`, e pode acompanhar um usuário entre os canais.
- **Respostas rápidas:** bom dia, boa tarde e boa noite conforme o horário, e há quanto tempo o bot está no ar.
- **Permissões:** comandos podem ser restritos a uma lista de usuários.

## Como funciona por dentro

```
src/
├── core/        # cliente do Discord, carregamento de comandos e eventos, permissões, logs
├── commands/    # um arquivo por comando, separados por categoria (fun, general, voice)
├── events/      # ready, messageCreate e voiceStateUpdate
├── services/    # integração com Gemini e Tenor
└── shared/      # configuração, personalidade, respostas prontas e tipos
```

- **Comandos e eventos carregados sozinhos:** basta criar um arquivo em `src/commands` ou `src/events` que ele é registrado na inicialização, sem mexer em nenhum outro lugar.
- **Configuração validada na partida:** as variáveis obrigatórias são conferidas antes de conectar ao Discord.
- **Falhas tratadas:** se a IA ou o Tenor falharem, o bot responde com uma mensagem pronta em vez de ficar calado.
- **Testes:** unitários e de integração com Vitest, com as APIs externas simuladas.

## Rodando

Requisitos: Node.js 20+, um bot criado no [Discord Developer Portal](https://discord.com/developers/applications) com a intenção *Message Content* ativada, e uma chave da API do Gemini.

```bash
npm install
cp .env.example .env   # preencha DISCORD_TOKEN, DISCORD_CLIENT_ID e GOOGLE_API_KEY
npm run dev            # desenvolvimento, com recarga automática
```

Produção:

```bash
npm run build
npm start
```

Testes:

```bash
npm run test:run
npm run test:coverage
```

## Configuração

Todas as opções estão comentadas em [`.env.example`](./.env.example). As principais:

| Variável | Para que serve |
| --- | --- |
| `BOT_NAME` | Nome com que o bot se apresenta |
| `PERSONALITY_PROMPT` | Prompt próprio, no lugar da personalidade padrão |
| `TENOR_API_KEY` | Liga o comando de GIF |
| `ALLOWED_USERS` | Quem pode usar os comandos de voz |
| `VOICE_FOLLOW_USER` | Usuário que o bot acompanha nos canais de voz |

## Stack

TypeScript, Node.js, discord.js 14, @discordjs/voice, Google Gemini (`@google/genai`), API do Tenor e Vitest.
