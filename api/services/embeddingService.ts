import axios from 'axios';

export interface EmbeddingConfig {
  provider?: 'openai' | 'custom';
  apiKey: string;
  apiBase?: string;
  model?: string;
}

export class EmbeddingService {
  private config: EmbeddingConfig;

  constructor(config: EmbeddingConfig) {
    this.config = config;
  }

  async createEmbedding(text: string) {
    const provider = this.config.provider || 'openai';
    if (provider === 'openai' || provider === 'custom') {
      const apiBase = (this.config.apiBase || 'https://api.openai.com/v1').replace(/\/$/, '');
      const base = /\/v1$/.test(apiBase) ? apiBase : `${apiBase}/v1`;
      const url = `${base}/embeddings`;
      const model = this.config.model || 'text-embedding-3-small';
      const resp = await axios.post(
        url,
        {
          model,
          input: text,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return resp.data.data[0].embedding as number[];
    }
    throw new Error('Unsupported embedding provider');
  }
}
