import { Request, Response } from 'express';
import { EmbeddingService, EmbeddingConfig } from '../services/embeddingService';
import { LLMService, LLMConfig } from '../services/llmService';

export const createEmbedding = async (req: Request, res: Response) => {
  try {
    const { text, config } = req.body as { text: string, config?: any };
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'text is required' });
    }
    const provider = config?.provider || 'openai';
    const apiKey = config?.apiKey;
    if (!apiKey) {
      return res.status(400).json({ error: 'apiKey is required' });
    }
    const embeddingConfig: EmbeddingConfig = {
      provider: provider === 'custom' ? 'custom' : 'openai',
      apiKey,
      apiBase: config?.apiBase,
      model: config?.embeddingModel || 'text-embedding-3-small',
    };
    const service = new EmbeddingService(embeddingConfig);
    const vec = await service.createEmbedding(text);
    res.json({ embedding: vec });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
