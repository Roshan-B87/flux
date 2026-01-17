// Gemini 3 Service with Fast & Reasoning Models + Google Search
import { GoogleGenAI } from '@google/genai';

// Model constants
export const MODEL_FAST = 'gemini-3-flash-preview'; // Fast model for quick responses
export const MODEL_REASONING = 'gemini-3-pro-preview'; // Reasoning model for complex analysis

class GeminiService {
  constructor(apiKey) {
    if (!apiKey) {
      throw new Error('API key is required');
    }

    // Initialize the Google Gen AI client
    this.ai = new GoogleGenAI({ apiKey: apiKey });

    this.conversationHistory = [];
    this.currentDataset = null;
    this.lastRequestTime = 0;
    
    // Rate limiting (5 seconds = 12 RPM for free tier)
    this.minRequestInterval = 5000; // 5 seconds
    this.maxRetries = 3;
    this.retryDelay = 10000; // 10 seconds
    
    // Default to fast model
    this.currentModel = MODEL_FAST;
    
    // Request queue to prevent concurrent requests
    this.requestQueue = [];
    this.isProcessing = false;
  }

  // Wait to respect rate limits
  async waitForRateLimit() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    if (timeSinceLastRequest < this.minRequestInterval) {
      const waitTime = this.minRequestInterval - timeSinceLastRequest;
      console.log(`⏳ Rate limit protection: waiting ${(waitTime/1000).toFixed(1)}s...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    this.lastRequestTime = Date.now();
  }

  // Process request queue
  async processQueue(requestFn) {
    return new Promise((resolve, reject) => {
      this.requestQueue.push({ requestFn, resolve, reject });
      this.processNextRequest();
    });
  }

  async processNextRequest() {
    if (this.isProcessing || this.requestQueue.length === 0) return;
    
    this.isProcessing = true;
    const { requestFn, resolve, reject } = this.requestQueue.shift();
    
    try {
      const result = await requestFn();
      resolve(result);
    } catch (error) {
      reject(error);
    } finally {
      this.isProcessing = false;
      setTimeout(() => this.processNextRequest(), 1000);
    }
  }

  /**
   * Chat with Gemini - Main method
   * @param {string} prompt - The user input
   * @param {boolean} deepReasoning - Use reasoning model for complex tasks
   * @param {boolean} enableSearch - Enable Google Search grounding
   * @returns {Promise<{text: string, sources?: Array}>}
   */
  async chatWithGemini(prompt, deepReasoning = false, enableSearch = false) {
    return this.processQueue(async () => {
      try {
        await this.waitForRateLimit();

        const model = deepReasoning ? MODEL_REASONING : MODEL_FAST;
        console.log(`🤖 Sending to ${model}${deepReasoning ? ' (Deep Reasoning)' : ''}`);

        // Build config
        const config = {};
        
        // Add Google Search if enabled
        if (enableSearch) {
          config.tools = [{ googleSearch: {} }];
          console.log('🔍 Google Search enabled');
        }

        // Add thinking config for reasoning model
        if (deepReasoning) {
          config.thinkingConfig = { thinkingBudget: 32768 };
          console.log('🧠 Deep reasoning enabled (32k tokens)');
        }

        // Generation config
        config.generationConfig = {
          temperature: deepReasoning ? 0.5 : 0.7, // Lower temp for reasoning
          topP: 0.95,
          topK: 40,
          maxOutputTokens: deepReasoning ? 8192 : 2048, // More tokens for reasoning
        };

        // Make the API call
        const response = await this.ai.models.generateContent({
          model: model,
          contents: [{
            role: "user",
            parts: [{ text: prompt }]
          }],
          config: config
        });

        const text = response.text || "No response received.";
        
        // Extract grounding sources if available
        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

        console.log('✅ Response received');
        if (sources && sources.length > 0) {
          console.log(`📚 Found ${sources.length} sources`);
        }

        return {
          text: text,
          sources: sources || []
        };

      } catch (error) {
        return this.handleError(error, prompt, deepReasoning, enableSearch);
      }
    });
  }

  // Handle errors with retry logic
  async handleError(error, prompt, deepReasoning, enableSearch, retryCount = 0) {
    console.error('❌ Gemini API Error:', error);

    const errorMessage = error.message || error.toString();
    
    // Handle rate limit errors (429)
    if (errorMessage.includes('429') || 
        errorMessage.includes('quota') || 
        errorMessage.includes('RESOURCE_EXHAUSTED') ||
        errorMessage.includes('rate limit')) {
      
      if (retryCount < this.maxRetries) {
        const waitTime = this.retryDelay * Math.pow(2, retryCount);
        console.warn(`⚠️ Rate limit! Retrying in ${waitTime/1000}s... (${retryCount + 1}/${this.maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        return this.chatWithGemini(prompt, deepReasoning, enableSearch);
      } else {
        throw new Error('⚠️ Rate limit exceeded.\n\nWait 60s or upgrade: https://aistudio.google.com/');
      }
    }

    // Handle API key errors
    if (errorMessage.includes('API_KEY_INVALID') || errorMessage.includes('401')) {
      throw new Error('❌ Invalid API key.\n\nGet new key: https://aistudio.google.com/app/apikey');
    }

    // Handle network errors
    if (errorMessage.includes('fetch') || errorMessage.includes('network')) {
      throw new Error('❌ Network error. Check your internet connection.');
    }

    // Handle blocked content
    if (errorMessage.includes('SAFETY') || errorMessage.includes('blocked')) {
      throw new Error('❌ Content blocked by safety filters. Please rephrase.');
    }

    throw new Error(errorMessage || 'Failed to get response from Gemini AI');
  }

  // Analyze new dataset (uses fast model by default)
  async analyzeNewDataset(data, datasetName) {
    this.currentDataset = { data, name: datasetName };
    
    const dataPreview = data.slice(0, 3).map(row => 
      Object.entries(row).map(([key, val]) => `${key}: ${val}`).join(', ')
    ).join('\n');

    const columns = Object.keys(data[0] || {}).join(', ');
    const numericColumns = Object.keys(data[0] || {}).filter(key => 
      typeof data[0][key] === 'number'
    );

    const prompt = `Analyze dataset "${datasetName}":

Data: ${data.length} rows
Columns: ${columns}
Numbers: ${numericColumns.join(', ')}

Sample:
${dataPreview}

Give 2-3 sentence analysis: what it shows, main trend, one insight.`;

    try {
      // Use FAST model for quick dataset analysis
      const result = await this.chatWithGemini(prompt, false, false);
      
      const followUpQuestions = [
        'What are the key metrics?',
        'Show me the overall trend',
        'Any anomalies in the data?',
        'Dataset description?'
      ];

      return {
        response: result.text,
        followUpQuestions,
        sources: result.sources
      };
    } catch (error) {
      console.error('Analysis Error:', error);
      throw error;
    }
  }

  // Describe current graph (uses reasoning for complex charts)
  async describeCurrentGraph(chartType, datasetName, useReasoning = false) {
    if (!this.currentDataset) {
      throw new Error('No dataset loaded. Please upload or select a dataset first.');
    }

    const data = this.currentDataset.data;
    const columns = Object.keys(data[0] || {}).join(', ');

    const prompt = `Analyze this ${chartType} chart for "${datasetName}":

Points: ${data.length}
Columns: ${columns}

${useReasoning ? 'Use deep reasoning to provide comprehensive analysis.' : 'Provide brief analysis.'}

Cover: main trend, what stands out, actionable insight.`;

    try {
      // Use reasoning model if requested (for complex analysis)
      const result = await this.chatWithGemini(prompt, useReasoning, false);
      
      const followUpQuestions = [
        'What does this trend suggest?',
        'How does this compare to standards?',
        'What action should I take?'
      ];

      return {
        response: result.text,
        followUpQuestions,
        sources: result.sources
      };
    } catch (error) {
      console.error('Graph Analysis Error:', error);
      throw error;
    }
  }

  // Answer data questions (auto-detects if reasoning is needed)
  async answerDataQuestion(question, enableSearch = false) {
    if (!this.currentDataset) {
      throw new Error('No dataset loaded. Please upload or select a dataset first.');
    }

    const data = this.currentDataset.data;
    const columns = Object.keys(data[0] || {}).join(', ');
    const sampleData = data.slice(0, 2).map(row => JSON.stringify(row)).join('\n');

    const prompt = `Dataset: "${this.currentDataset.name}"
Rows: ${data.length}, Columns: ${columns}

Sample:
${sampleData}

Question: ${question}

Answer clearly and concisely.`;

    // Auto-detect if reasoning is needed based on question complexity
    const needsReasoning = this.isComplexQuestion(question);

    try {
      const result = await this.chatWithGemini(prompt, needsReasoning, enableSearch);
      
      const followUpQuestions = [
        'Can you explain that further?',
        'What are the implications?',
        'What else should I know?'
      ];

      return {
        response: result.text,
        followUpQuestions,
        sources: result.sources
      };
    } catch (error) {
      console.error('Question Error:', error);
      throw error;
    }
  }

  // Detect if question needs deep reasoning
  isComplexQuestion(question) {
    const complexKeywords = [
      'why', 'explain', 'analyze', 'compare', 'predict', 
      'forecast', 'trend', 'pattern', 'correlation', 
      'relationship', 'impact', 'effect', 'cause'
    ];
    
    const lowerQuestion = question.toLowerCase();
    return complexKeywords.some(keyword => lowerQuestion.includes(keyword));
  }

  // Clear conversation history
  clearHistory() {
    this.conversationHistory = [];
  }

  // Get current rate limit status
  getRateLimitStatus() {
    const timeSinceLastRequest = Date.now() - this.lastRequestTime;
    const canMakeRequest = timeSinceLastRequest >= this.minRequestInterval;
    
    return {
      canMakeRequest,
      waitTime: canMakeRequest ? 0 : this.minRequestInterval - timeSinceLastRequest,
      lastRequestTime: this.lastRequestTime,
      requestsPerMinute: Math.floor(60000 / this.minRequestInterval),
      currentModel: this.currentModel
    };
  }

  // Get model info
  getModelInfo() {
    return {
      fast: MODEL_FAST,
      reasoning: MODEL_REASONING,
      current: this.currentModel,
      rateLimit: `${this.minRequestInterval/1000}s between requests`,
      maxRPM: Math.floor(60000 / this.minRequestInterval)
    };
  }

  // Adjust rate limit
  setRateLimit(seconds) {
    this.minRequestInterval = seconds * 1000;
    console.log(`⚙️ Rate limit: ${seconds}s (${Math.floor(60000 / (seconds * 1000))} RPM)`);
  }
}

export default GeminiService;
