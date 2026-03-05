import axios from 'axios';

interface DifyConfig {
  apiKey: string;
  baseUrl: string;
}

export class DifyService {
  private config: DifyConfig;

  constructor(apiKey: string, baseUrl: string = 'https://api.dify.ai/v1') {
    this.config = { apiKey, baseUrl };
  }

  async generateText(prompt: string, context: string, conversationId?: string, user: string = 'user') {
    try {
      const response = await axios.post(
        `${this.config.baseUrl}/completion-messages`,
        {
          inputs: {
            context: context, // Assuming the Dify app has a 'context' variable
          },
          query: prompt,
          response_mode: 'blocking', // or 'streaming'
          conversation_id: conversationId,
          user: user,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error: any) {
        console.error('Dify API Error:', error.response?.data || error.message);
        throw new Error('Failed to generate text from Dify');
    }
  }

  async chat(query: string, inputs: Record<string, any>, conversationId?: string, user: string = 'user') {
      try {
        const response = await axios.post(
          `${this.config.baseUrl}/chat-messages`,
          {
            inputs: inputs,
            query: query,
            response_mode: 'blocking',
            conversation_id: conversationId,
            user: user,
          },
          {
            headers: {
              'Authorization': `Bearer ${this.config.apiKey}`,
              'Content-Type': 'application/json',
            },
          }
        );
  
        return response.data;
      } catch (error: any) {
          console.error('Dify API Error:', error.response?.data || error.message);
          throw new Error('Failed to chat with Dify');
      }
    }
}
