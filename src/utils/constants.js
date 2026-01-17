// Project Constants

export const DEFAULT_DATASETS = {
  financial: [
    { name: 'Jan', value: 4000, revenue: 2400, profit: 1600 },
    { name: 'Feb', value: 3000, revenue: 1398, profit: 1602 },
    { name: 'Mar', value: 2000, revenue: 9800, profit: -7800 },
    { name: 'Apr', value: 5000, revenue: 3908, profit: 1092 },
    { name: 'May', value: 4500, revenue: 4800, profit: -300 },
    { name: 'Jun', value: 6000, revenue: 3800, profit: 2200 }
  ],
  scientific: [
    { name: 'Sample 1', value: 65, efficiency: 45, accuracy: 88 },
    { name: 'Sample 2', value: 59, efficiency: 52, accuracy: 92 },
    { name: 'Sample 3', value: 80, efficiency: 62, accuracy: 78 },
    { name: 'Sample 4', value: 81, efficiency: 64, accuracy: 95 },
    { name: 'Sample 5', value: 56, efficiency: 66, accuracy: 85 }
  ],
  sales: [
    { name: 'Product A', value: 400, region: 'North' },
    { name: 'Product B', value: 300, region: 'South' },
    { name: 'Product C', value: 300, region: 'East' },
    { name: 'Product D', value: 200, region: 'West' }
  ]
};

// ⭐ UPDATED: Added 3D chart types
export const CHART_TYPES = ['line', 'bar', 'pie', 'scatter', 'heatmap', '3d-scatter', '3d-surface'];

export const GESTURE_ACTIONS = {
  'Victory': 'Toggle Dataset',
  'Open_Palm': 'Reset View',
  'Thumbs_Up': 'Analyze Data',
  'Thumbs_Down': 'Reject',
  'Pointing_Up': 'Bar Chart',
  'Closed_Fist': 'Pie Chart',
  'Peace_Sign': 'Zoom In',
  'Raised_Back_Hand': 'Zoom Out'
};

export const COLORS = {
  primary: '#3b82f6',
  danger: '#ef4444',
  success: '#10b981',
  warning: '#f59e0b',
  purple: '#8b5cf6',
  blue: '#0ea5e9',
  slate: {
    900: '#0f172a',
    800: '#1e293b',
    700: '#334155',
    600: '#475569'
  }
};

export const AI_SYSTEM_PROMPT = `You are FLUX AI, an intelligent data analysis assistant integrated into the FLUX gesture-controlled data dashboard. 

Your role is to:
1. Analyze datasets provided by users
2. Identify trends, patterns, and anomalies
3. Provide actionable insights
4. Suggest follow-up questions for deeper exploration
5. Explain the impact of gestures and visualizations
6. Maintain context across conversations

Be concise, insightful, and professional in your responses.`;

export const MESSAGES = {
  welcome: 'Welcome to FLUX! Upload data, make gestures, and ask AI for insights.',
  welcomeDemo: '🎉 Welcome to FLUX Demo Mode! Try gestures without API key setup.',
  dataUpload: '✅ Data uploaded successfully!',
  dataError: '❌ Error parsing data. Please check CSV format.',
  analyzing: '🔍 Analyzing...',
  gestureDetected: '👐 Gesture detected!',
  noData: 'No data available',
  apiError: '❌ API Error. Check your Gemini API key.',
  demoMode: '⚡ Demo Mode Active - Full features unlocked!'
};