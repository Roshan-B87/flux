// AI Chart Annotation Service
import { GoogleGenAI } from '@google/genai';

class ChartAnnotationService {
  constructor(apiKey) {
    if (!apiKey) {
      throw new Error('API key is required');
    }
    this.ai = new GoogleGenAI({ apiKey: apiKey });
    this.lastRequestTime = 0;
    this.minRequestInterval = 5000; // 5 seconds
  }

  // Wait for rate limit
  async waitForRateLimit() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    if (timeSinceLastRequest < this.minRequestInterval) {
      const waitTime = this.minRequestInterval - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    this.lastRequestTime = Date.now();
  }

  // Generate AI annotations for current chart
  async generateAnnotations(chartData, chartType, datasetName) {
    try {
      await this.waitForRateLimit();

      // Prepare data summary
      const dataSummary = this.prepareDataSummary(chartData);
      
      const prompt = `You are a data analyst. Analyze this ${chartType} chart for "${datasetName}".

Data Summary:
${dataSummary}

Generate 3-5 SHORT insight annotations (max 10 words each) that could be placed on the chart:
- Highlight peaks, drops, or anomalies
- Identify trends or patterns  
- Suggest actionable insights
- Mark important data points

Format each annotation as:
[data_point_index] | [insight_text] | [importance: high/medium/low]

Example:
3 | Sales peak during holidays | high
7 | Unusual drop - investigate | high
12 | Steady growth trend | medium

Keep annotations VERY short and actionable.`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          temperature: 0.7,
          maxOutputTokens: 512,
        }
      });

      const text = response.text();
      return this.parseAnnotations(text, chartData);

    } catch (error) {
      console.error('Annotation error:', error);
      return {
        success: false,
        error: error.message,
        annotations: []
      };
    }
  }

  // Prepare concise data summary
  prepareDataSummary(chartData) {
    if (!chartData || chartData.length === 0) return 'No data';

    const keys = Object.keys(chartData[0]);
    const numericKeys = keys.filter(key => typeof chartData[0][key] === 'number');
    
    let summary = `Data points: ${chartData.length}\n`;
    summary += `Columns: ${keys.join(', ')}\n\n`;
    
    // Show first, middle, last data points
    const indices = [0, Math.floor(chartData.length / 2), chartData.length - 1];
    summary += 'Sample data:\n';
    indices.forEach(i => {
      const row = chartData[i];
      summary += `Point ${i}: ${JSON.stringify(row)}\n`;
    });

    // Basic statistics for numeric columns
    if (numericKeys.length > 0) {
      summary += '\nKey metrics:\n';
      numericKeys.slice(0, 2).forEach(key => {
        const values = chartData.map(d => d[key]).filter(v => typeof v === 'number');
        const max = Math.max(...values);
        const min = Math.min(...values);
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        summary += `${key}: min=${min.toFixed(1)}, max=${max.toFixed(1)}, avg=${avg.toFixed(1)}\n`;
      });
    }

    return summary;
  }

  // Parse AI response into structured annotations
  parseAnnotations(text, chartData) {
    const annotations = [];
    const lines = text.split('\n').filter(line => line.trim());

    for (const line of lines) {
      // Try to parse format: [index] | [text] | [importance]
      const match = line.match(/(\d+)\s*\|\s*(.+?)\s*\|\s*(high|medium|low)/i);
      
      if (match) {
        const index = parseInt(match[1]);
        const annotationText = match[2].trim();
        const importance = match[3].toLowerCase();

        // Validate index
        if (index >= 0 && index < chartData.length) {
          annotations.push({
            dataIndex: index,
            text: annotationText,
            importance: importance,
            color: this.getAnnotationColor(importance),
            dataPoint: chartData[index]
          });
        }
      }
    }

    return {
      success: true,
      annotations: annotations,
      totalCount: annotations.length
    };
  }

  // Get color based on importance
  getAnnotationColor(importance) {
    switch (importance) {
      case 'high':
        return '#ef4444'; // Red
      case 'medium':
        return '#f59e0b'; // Orange
      case 'low':
        return '#3b82f6'; // Blue
      default:
        return '#6b7280'; // Gray
    }
  }

  // Quick insights (simpler, no data point specific)
  async getQuickInsights(chartData, chartType, datasetName) {
    try {
      await this.waitForRateLimit();

      const dataSummary = this.prepareDataSummary(chartData);
      
      const prompt = `Analyze this ${chartType} chart for "${datasetName}" and provide 3 quick insights (one sentence each):

${dataSummary}

Format:
1. [First key insight]
2. [Second key insight]  
3. [Third actionable recommendation]

Keep each insight under 15 words.`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash-exp',
        contents: prompt,
        config: {
          temperature: 0.7,
          maxOutputTokens: 256,
        }
      });

      return {
        success: true,
        insights: response.text()
      };

    } catch (error) {
      console.error('Quick insights error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default ChartAnnotationService;
