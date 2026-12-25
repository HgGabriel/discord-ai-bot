import axios from "axios";
import { config } from "../shared/config.js";
import { logger } from "../core/logger.js";

const TENOR_SEARCH_URL = "https://tenor.googleapis.com/v2/search";

interface TenorResult {
  itemurl?: string;
  url?: string;
}

/**
 * Busca GIFs na API do Tenor. Sem TENOR_API_KEY o serviço fica desligado
 * e o comando responde com uma mensagem em vez de um GIF.
 */
export class TenorService {
  isEnabled(): boolean {
    return Boolean(config.tenor.apiKey);
  }

  async getRandomGif(query?: string): Promise<string | null> {
    if (!this.isEnabled()) {
      logger.warn("⚠️ TENOR_API_KEY not set, skipping GIF search");
      return null;
    }

    const searchTerm = query?.trim() || config.tenor.defaultQuery;

    try {
      const { data } = await axios.get(TENOR_SEARCH_URL, {
        params: {
          q: searchTerm,
          key: config.tenor.apiKey,
          client_key: "discord-ai-bot",
          limit: 20,
          random: true,
          contentfilter: "medium",
          media_filter: "gif",
        },
        timeout: 5000,
      });

      const results: TenorResult[] = data?.results ?? [];
      if (results.length === 0) return null;

      const pick = results[Math.floor(Math.random() * results.length)];
      const gifUrl = pick.itemurl ?? pick.url ?? null;
      logger.log("🎭 Selected GIF:", gifUrl);
      return gifUrl;
    } catch (error) {
      logger.error("❌ Error searching Tenor:", error);
      return null;
    }
  }
}
