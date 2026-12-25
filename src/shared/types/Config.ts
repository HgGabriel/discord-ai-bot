export interface BotConfig {
  discord: {
    token: string;
    clientId: string;
  };
  bot: {
    name: string;
    personalityPrompt: string;
    createdAt: Date;
  };
  gemini: {
    apiKey: string;
    model: string;
  };
  tenor: {
    apiKey?: string;
    defaultQuery: string;
  };
  permissions: {
    allowedUsers: string[];
    voiceFollowUser?: string;
  };
  server: {
    testServerId?: string;
    testingMode: boolean;
  };
}

export interface ServiceContainer {
  config: BotConfig;
  gemini?: any;
  tenor?: any;
  logger?: any;
}
