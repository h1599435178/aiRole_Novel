import { Request, Response } from 'express';
import { DifyService } from '../services/difyService';
import { LLMService, LLMConfig } from '../services/llmService';
import axios from 'axios';

const difyApiKey = process.env.DIFY_API_KEY || '';
const difyBaseUrl = process.env.DIFY_BASE_URL || 'https://api.dify.ai/v1';
const openaiApiKey = process.env.OPENAI_API_KEY || '';
const openaiBaseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com';
const openaiApiPath = process.env.OPENAI_API_PATH || 'v1/chat/completions';
const openaiDefaultModel = process.env.OPENAI_DEFAULT_MODEL || 'gpt-3.5-turbo';

const difyService = new DifyService(difyApiKey, difyBaseUrl);

export const generateText = async (req: Request, res: Response) => {
  try {
    const { prompt, context, conversation_id, config } = req.body;
    
    // Check if user has custom LLM settings
    if (config && (config.provider === 'openai' || config.provider === 'anthropic' || config.provider === 'custom')) {
      const llmConfig: LLMConfig = {
        provider: config.provider,
        apiKey: config.apiKey ?? (config.provider === 'openai' ? config.openaiKey : config.anthropicKey),
        baseUrl: config.apiBase ?? config.baseUrl ?? (config.provider === 'openai' ? config.openaiBaseUrl : config.anthropicBaseUrl),
        model: config.model ?? (config.provider === 'openai' ? config.openaiModel : config.anthropicModel)
      };
      
      const llmService = new LLMService(llmConfig);
      const result = await llmService.generateText(prompt, context);
      return res.json(result);
    }
    
    // Default to OpenAI if server has configured API key
    if (openaiApiKey) {
      const llmConfig: LLMConfig = {
        provider: 'openai',
        apiKey: openaiApiKey,
        baseUrl: openaiBaseUrl,
        apiPath: openaiApiPath,
        model: openaiDefaultModel
      };
      const llmService = new LLMService(llmConfig);
      const result = await llmService.generateText(prompt, context);
      return res.json(result);
    }
    
    // Fallback to Dify
    const result = await difyService.generateText(prompt, context, conversation_id);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const chat = async (req: Request, res: Response) => {
    try {
        const { query, inputs, conversation_id } = req.body;
        const result = await difyService.chat(query, inputs, conversation_id);
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const generateStream = async (req: Request, res: Response) => {
  try {
    const { prompt, context, config } = req.body;
    const provider = config?.provider || (openaiApiKey ? 'openai' : null);
    if (!provider) {
      return res.status(400).json({ error: 'No provider configured for streaming' });
    }
    if (provider === 'openai' || provider === 'custom') {
      const apiKey = config?.apiKey || openaiApiKey;
      const apiBase = (config?.apiBase || openaiBaseUrl).replace(/\/$/, '');
      const base = /\/v1$/.test(apiBase) ? apiBase : `${apiBase}/v1`;
      const url = `${base}/chat/completions`;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Transfer-Encoding', 'chunked');
      const streamResp = await axios.post(
        url,
        {
          model: config?.model || openaiDefaultModel,
          stream: true,
          messages: [
            { role: 'system', content: `You are a helpful novel writing assistant. Context:\n${context}` },
            { role: 'user', content: prompt }
          ],
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          responseType: 'stream',
        }
      );
      streamResp.data.on('data', (chunk: Buffer) => {
        const lines = chunk.toString('utf8').split('\n').filter(l => l.startsWith('data:'));
        for (const line of lines) {
          const payload = line.replace(/^data:\s*/, '');
          if (payload === '[DONE]') {
            res.end();
            return;
          }
          try {
            const json = JSON.parse(payload);
            const delta = json?.choices?.[0]?.delta?.content || json?.choices?.[0]?.message?.content || '';
            if (delta) res.write(delta);
          } catch { /* ignore parse errors */ }
        }
      });
      streamResp.data.on('end', () => res.end());
      streamResp.data.on('error', () => res.end());
      return;
    }
    // Fallback: non-stream providers return full text once
    const llmConfig: LLMConfig = {
      provider: provider as any,
      apiKey: config?.apiKey,
      baseUrl: config?.apiBase,
      model: config?.model,
    };
    const llmService = new LLMService(llmConfig);
    const result = await llmService.generateText(prompt, context);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.write((result as any)?.text || (result as any)?.answer || '');
    res.end();
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
