// Simple Gemini Chat Service
import { GoogleGenAI } from '@google/genai';

// Models
export const MODEL_FAST = 'gemini-3-flash-preview';
export const MODEL_PRO = 'gemini-3-pro-preview';

class SimpleChatService {
  constructor(apiKey) {
    if (!apiKey) {
      throw new Error('API key is required');
    }
    this.ai = new GoogleGenAI({ apiKey: apiKey });
    this.chatHistory = [];
  }

  // Send message to Gemini
  async sendMessage(prompt, useProModel = false) {
    try {
      const model = useProModel ? MODEL_PRO : MODEL_FAST;
      
      const response = await this.ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        }
      });

      const text = response.text || "No response received.";
      
      // Add to history
      this.chatHistory.push(
        { role: 'user', content: prompt },
        { role: 'assistant', content: text }
      );

      return {
        text: text,
        success: true
      };

    } catch (error) {
      console.error('Chat error:', error);
      
      // Handle rate limit
      if (error.message?.includes('429') || error.message?.includes('quota')) {
        return {
          text: '⚠️ Rate limit reached. Please wait a moment and try again.',
          success: false,
          error: 'rate_limit'
        };
      }

      return {
        text: `❌ Error: ${error.message}`,
        success: false,
        error: error.message
      };
    }
  }

  // Clear chat history
  clearHistory() {
    this.chatHistory = [];
  }

  // Get chat history
  getHistory() {
    return this.chatHistory;
  }
}

export default SimpleChatService;
