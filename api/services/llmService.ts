
import axios from 'axios';

export interface LLMConfig {
  provider: 'openai' | 'anthropic' | 'custom' | 'dify';
  apiKey?: string;
  baseUrl?: string;
  apiPath?: string;
  model?: string;
}

export class LLMService {
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
  }

  async generateText(prompt: string, context: string) {
    switch (this.config.provider) {
      case 'openai':
        return this.generateOpenAI(prompt, context);
      case 'anthropic':
        return this.generateAnthropic(prompt, context);
      case 'custom':
        return this.generateOpenAI(prompt, context);
      case 'dify':
      default:
        // Default Dify behavior is handled elsewhere or we can move it here
        throw new Error('Dify implementation should be handled by DifyService');
    }
  }

  private async generateOpenAI(prompt: string, context: string) {
    if (!this.config.apiKey) throw new Error('OpenAI API Key is missing');
    
    try {
      const rawBase = this.config.baseUrl || 'https://api.openai.com/v1';
      const base = rawBase.replace(/\/$/, '');
      const url = `${/\/v1$/.test(base) ? base : `${base}/v1`}/chat/completions`;
      const response = await axios.post(
        url,
        {
          model: this.config.model || 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: `You are a helpful novel writing assistant. Context:\n${context}` },
            { role: 'user', content: prompt }
          ],
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return { text: response.data.choices[0].message.content };
    } catch (error: any) {
      console.error('OpenAI API Error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'Failed to generate text from OpenAI');
    }
  }

  private async generateAnthropic(prompt: string, context: string) {
    if (!this.config.apiKey) throw new Error('Anthropic API Key is missing');

    try {
      const rawBase = this.config.baseUrl || 'https://api.anthropic.com/v1';
      const base = rawBase.replace(/\/$/, '');
      const url = `${/\/v1$/.test(base) ? base : `${base}/v1`}/messages`;
      const response = await axios.post(
        url,
        {
          model: this.config.model || 'claude-3-opus-20240229',
          max_tokens: 4096,
          system: `You are a helpful novel writing assistant. Context:\n${context}`,
          messages: [
            { role: 'user', content: prompt }
          ],
        },
        {
          headers: {
            'x-api-key': this.config.apiKey,
            'anthropic-version': '2023-06-01',
            'Content-Type': 'application/json',
          },
        }
      );
      return { text: response.data.content[0].text };
    } catch (error: any) {
        console.error('Anthropic API Error:', error.response?.data || error.message);
        throw new Error(error.response?.data?.error?.message || 'Failed to generate text from Anthropic');
    }
  }
}
