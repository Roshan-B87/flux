import React, { useState, useRef, useEffect } from 'react';
import Plot from 'react-plotly.js';
import { getChart } from '../services/plotlyService';
import { parseCSV } from '../services/dataService';
import { DEFAULT_DATASETS, CHART_TYPES, MESSAGES } from '../utils/constants';
import { Zap, Hand, Send, LogOut, Loader, Upload, Eye, EyeOff, Target } from 'lucide-react';
import useAdvancedGestureDetection from '../hooks/useAdvancedGestureDetection';
import GeminiService from '../services/geminiService';
import ChartHoverTooltip from '../components/ChartHoverTooltip';
import logo from '../assets/logo.png';

const DashboardPageAdvanced = ({ onLogout }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const chartContainerRef = useRef(null);
  const [isOverChart, setIsOverChart] = useState(false);
  
  // State
  const [showVideo, setShowVideo] = useState(true);
  const [aiResponse, setAiResponse] = useState(MESSAGES.welcome);
  const [loading, setLoading] = useState(false);
  const [currentDataset, setCurrentDataset] = useState('financial');
  const [chartType, setChartType] = useState('line');
  const [scale, setScale] = useState(1);
  const [apiKey] = useState(localStorage.getItem('fluxApiKey') || '');
  
  // Advanced gesture detection
  const { 
    gestureDetected, 
    isLoading: gestureLoading,
    isPinching,
    isClicking,
    cursorPos
  } = useAdvancedGestureDetection(videoRef, canvasRef);
  
  const lastGestureRef = useRef('');
  const gestureTimeoutRef = useRef(null);
  const [gestureHistory, setGestureHistory] = useState([]);
  const [datasets, setDatasets] = useState(DEFAULT_DATASETS);
  const [userMessage, setUserMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { role: 'assistant', content: MESSAGES.welcome }
  ]);
  const [followUpQuestions, setFollowUpQuestions] = useState([]);
  const geminiServiceRef = useRef(null);

  // Initialize Gemini Service
  useEffect(() => {
    if (apiKey) {
      try {
        geminiServiceRef.current = new GeminiService(apiKey);
        const defaultData = datasets.financial;
        analyzeCurrentDataset(defaultData, 'financial');
      } catch (error) {
        console.error('Failed to initialize Gemini:', error);
        setAiResponse('❌ Failed to initialize Gemini AI. Check your API key.');
      }
    }
  }, [apiKey]);

  // Handle pinch gesture for zoom
  useEffect(() => {
    if (isPinching) {
      setScale(prev => Math.min(prev + 0.05, 3));
    }
  }, [isPinching]);

  // Detect if cursor is over chart
  useEffect(() => {
    if (!cursorPos || !chartContainerRef.current) {
      setIsOverChart(false);
      return;
    }

    const chartRect = chartContainerRef.current.getBoundingClientRect();
    const isOver = (
      cursorPos.x >= chartRect.left &&
      cursorPos.x <= chartRect.right &&
      cursorPos.y >= chartRect.top &&
      cursorPos.y <= chartRect.bottom
    );

    setIsOverChart(isOver);
  }, [cursorPos]);

  // Handle file upload with Gemini analysis
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const csv = e.target.result;
        const data = parseCSV(csv);
        
        const uploadedName = file.name.replace('.csv', '');
        setDatasets(prev => ({
          ...prev,
          [uploadedName]: data
        }));
        setCurrentDataset(uploadedName);
        
        await analyzeCurrentDataset(data, uploadedName);
      } catch (error) {
        const errorMsg = `❌ ${MESSAGES.dataError}`;
        setAiResponse(errorMsg);
        setChatHistory(prev => [...prev, { role: 'assistant', content: errorMsg }]);
      }
    };
    reader.readAsText(file);
  };

  // Analyze dataset with Gemini AI
  const analyzeCurrentDataset = async (data, datasetName) => {
    if (!geminiServiceRef.current) {
      setAiResponse('❌ Gemini Service not initialized. Please check your API key.');
      return;
    }

    setLoading(true);
    try {
      const result = await geminiServiceRef.current.analyzeNewDataset(data, datasetName);
      setAiResponse(result.response);
      setFollowUpQuestions(result.followUpQuestions);
      setChatHistory(prev => [...prev, { role: 'assistant', content: result.response }]);
    } catch (error) {
      const errorMsg = `❌ Error analyzing data: ${error.message}`;
      console.error('Analysis error:', error);
      setAiResponse(errorMsg);
      setChatHistory(prev => [...prev, { role: 'assistant', content: errorMsg }]);
    } finally {
      setLoading(false);
    }
  };

  // Gesture controls (existing gestures from MediaPipe)
  useEffect(() => {
    const handleGesture = (gestureName) => {
      if (lastGestureRef.current !== gestureName) {
        lastGestureRef.current = gestureName;
        addToGestureHistory(gestureName);
        
        if (gestureTimeoutRef.current) clearTimeout(gestureTimeoutRef.current);
        gestureTimeoutRef.current = setTimeout(() => {
          lastGestureRef.current = '';
        }, 1000);

        return true;
      }
      return false;
    };

    if (gestureDetected.includes('Victory')) {
      if (handleGesture('Victory')) {
        const datasetKeys = Object.keys(datasets);
        const currentIndex = datasetKeys.indexOf(currentDataset);
        const nextIndex = (currentIndex + 1) % datasetKeys.length;
        const nextDataset = datasetKeys[nextIndex];
        setCurrentDataset(nextDataset);
        setAiResponse(`✌️ Switched to ${nextDataset.toUpperCase()} dataset!`);
      }
    } 
    else if (gestureDetected.includes('Open_Palm')) {
      if (handleGesture('Open_Palm')) {
        setScale(1);
        setChartType('line');
        setAiResponse('✋ View reset to default!');
      }
    }
    else if (gestureDetected.includes('Thumbs_Up')) {
      if (handleGesture('Thumbs_Up')) {
        analyzeDataset();
      }
    }
    else if (gestureDetected.includes('Thumbs_Down')) {
      if (handleGesture('Thumbs_Down')) {
        setAiResponse('👎 Got it! Try another action.');
      }
    }
    else if (gestureDetected.includes('ILoveYou')) {
      if (handleGesture('ILoveYou')) {
        setChartType('bar');
        setAiResponse('🤟 Switched to Bar Chart!');
      }
    }
    else if (gestureDetected.includes('Closed_Fist')) {
      if (handleGesture('Closed_Fist')) {
        setChartType('pie');
        setAiResponse('✊ Switched to Pie Chart!');
      }
    }
    else if (gestureDetected.includes('Peace_Sign')) {
      if (handleGesture('Peace_Sign')) {
        setScale(Math.max(0.5, scale - 0.2));
        setAiResponse('🤞 Zooming out...');
      }
    }
    else if (gestureDetected.includes('Raised_Back_Hand')) {
      if (handleGesture('Raised_Back_Hand')) {
        setScale(Math.max(0.5, scale - 0.2));
        setAiResponse('🤚 Zooming out...');
      }
    }
  }, [gestureDetected, datasets, currentDataset, scale]);

  const addToGestureHistory = (gesture) => {
    setGestureHistory(prev => [gesture, ...prev.slice(0, 4)]);
  };

  const analyzeDataset = async () => {
    if (!geminiServiceRef.current) {
      setAiResponse('❌ Gemini AI not initialized. Check your API key.');
      return;
    }

    setLoading(true);
    try {
      const result = await geminiServiceRef.current.describeCurrentGraph(chartType, currentDataset);
      setAiResponse(result.response);
      setFollowUpQuestions(result.followUpQuestions);
      setChatHistory(prev => [...prev, { 
        role: 'assistant', 
        content: result.response 
      }]);
    } catch (error) {
      const errorMsg = `❌ Error: ${error.message}`;
      console.error('Graph analysis error:', error);
      setAiResponse(errorMsg);
      setChatHistory(prev => [...prev, { role: 'assistant', content: errorMsg }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!userMessage.trim()) return;
    if (!geminiServiceRef.current) {
      setAiResponse('❌ Gemini AI not initialized.');
      return;
    }

    setChatHistory(prev => [...prev, { role: 'user', content: userMessage }]);
    
    setLoading(true);
    try {
      const result = await geminiServiceRef.current.answerDataQuestion(userMessage);
      setChatHistory(prev => [...prev, { role: 'assistant', content: result.response }]);
      setAiResponse(result.response);
      setFollowUpQuestions(result.followUpQuestions);
    } catch (error) {
      const errorMsg = `❌ Error: ${error.message}`;
      setChatHistory(prev => [...prev, { role: 'assistant', content: errorMsg }]);
      setAiResponse(errorMsg);
    } finally {
      setLoading(false);
      setUserMessage('');
    }
  };

  const handleFollowUpQuestion = async (question) => {
    setChatHistory(prev => [...prev, { role: 'user', content: question }]);
    setLoading(true);
    
    try {
      const result = await geminiServiceRef.current.answerDataQuestion(question);
      setChatHistory(prev => [...prev, { role: 'assistant', content: result.response }]);
      setAiResponse(result.response);
      setFollowUpQuestions(result.followUpQuestions);
    } catch (error) {
      const errorMsg = `❌ Error: ${error.message}`;
      setChatHistory(prev => [...prev, { role: 'assistant', content: errorMsg }]);
      setAiResponse(errorMsg);
    } finally {
      setLoading(false);
      setUserMessage('');
    }
  };

  const renderChart = () => {
    const data = datasets[currentDataset];
    if (!data || data.length === 0) {
      return <div className="w-full h-full flex items-center justify-center text-gray-400">No data to display</div>;
    }

    const { data: traces, layout, config } = getChart(chartType, data, currentDataset);
    
    const scaledLayout = {
      ...layout,
      autosize: true,
      font: {
        ...layout.font,
        size: Math.max(10, Math.min(16, 12 * scale))
      },
      margin: {
        l: Math.max(40, 50 * scale),
        r: Math.max(40, 50 * scale),
        t: Math.max(40, 50 * scale),
        b: Math.max(40, 50 * scale)
      }
    };

    return (
      <Plot
        data={traces}
        layout={scaledLayout}
        config={{ ...config, responsive: true, maintainAspectRatio: false }}
        style={{ width: '100%', height: '100%' }}
        useResizeHandler={true}
      />
    );
  };

  return (
    <div className="w-screen min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-x-hidden flex flex-col">
      {/* Header */}
      <div className="w-full bg-slate-800 border-b border-slate-700 shadow-lg">
        <div className="w-full px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={logo} alt="FLUX Logo" className="w-8 h-8 sm:w-10 sm:h-10 mr-2" />
            <h1 className="text-2xl font-bold">FLUX</h1>
            <span className="ml-3 px-3 py-1 bg-blue-600 rounded-full text-xs font-semibold">Advanced Mode</span>
            {isPinching && (
              <span className="px-2 py-1 bg-orange-600 rounded-full text-xs font-semibold animate-pulse">
                🤏 Pinching
              </span>
            )}
            {isClicking && (
              <span className="px-2 py-1 bg-red-600 rounded-full text-xs font-semibold animate-pulse">
                🖱️ Clicking
              </span>
            )}
          </div>
          <button
            onClick={onLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 w-full px-6 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6 overflow-hidden">
        
        {/* LEFT SIDEBAR - Chat */}
        <div className="lg:col-span-1 flex flex-col gap-4 overflow-hidden">
          {/* Chat Panel */}
          <div className="bg-slate-800 rounded-lg border border-slate-700 shadow-lg flex flex-col h-96">
            <div className="bg-slate-700 p-3 border-b border-slate-600">
              <h2 className="flex items-center font-semibold text-sm">
                <img src={logo} alt="FLUX Logo" className="w-4 h-4 mr-2" />
                AI Chat
              </h2>
            </div>
            
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`text-xs ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block max-w-xs px-3 py-2 rounded-lg ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-slate-700 text-gray-200'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              
              {/* Follow-up Questions */}
              {followUpQuestions.length > 0 && !loading && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs text-gray-400 font-semibold">Suggested:</p>
                  {followUpQuestions.map((question, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleFollowUpQuestion(question)}
                      className="w-full text-xs text-left px-3 py-2 bg-slate-600 hover:bg-slate-500 text-gray-300 hover:text-white rounded transition clickable"
                    >
                      📌 {question}
                    </button>
                  ))}
                </div>
              )}
              
              {loading && (
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Loader className="w-3 h-3 animate-spin" />
                  Analyzing...
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="border-t border-slate-600 p-3 flex gap-2">
              <input
                type="text"
                value={userMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask AI..."
                className="flex-1 px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleSendMessage}
                disabled={loading}
                className="px-2 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded text-xs clickable"
              >
                <Send className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Video Panel */}
          {showVideo && (
            <div className="bg-slate-800 rounded-lg overflow-hidden border border-slate-700 shadow-lg">
              <div className="bg-slate-700 p-3 border-b border-slate-600 flex items-center justify-between">
                <h2 className="flex items-center font-semibold text-sm">
                  <Hand className="w-4 h-4 mr-2 text-blue-400" />
                  Advanced Gesture
                </h2>
                <button
                  onClick={() => setShowVideo(false)}
                  className="text-gray-400 hover:text-white transition clickable"
                >
                  <EyeOff className="w-4 h-4" />
                </button>
              </div>

              <div className="relative w-full bg-black" style={{ paddingBottom: '100%' }}>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="absolute top-0 left-0 w-full h-full"
                  style={{ objectFit: 'cover' }}
                />
                <canvas
                  ref={canvasRef}
                  className="absolute top-0 left-0 w-full h-full"
                  style={{ objectFit: 'cover' }}
                />
              </div>

              <div className="p-2 border-t border-slate-700 bg-slate-750">
                <p className="text-xs text-gray-400">Detected:</p>
                <div className="flex items-center gap-2 mt-1">
                  {gestureLoading && <Loader className="w-3 h-3 animate-spin text-blue-400" />}
                  <p className="text-xs font-bold text-blue-300">{gestureDetected}</p>
                </div>
                
                {/* Cursor Position */}
                {cursorPos && (
                  <div className="mt-2 p-2 bg-blue-500/10 rounded border border-blue-500/30">
                    <div className="flex items-center gap-2">
                      <Target className="w-3 h-3 text-blue-400" />
                      <span className="text-xs text-blue-400">
                        Cursor: ({cursorPos.x}, {cursorPos.y})
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {!showVideo && (
            <button
              onClick={() => setShowVideo(true)}
              className="w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded text-xs font-semibold transition flex items-center justify-center gap-2 clickable"
            >
              <Eye className="w-3 h-3" />
              Show Gesture
            </button>
          )}
        </div>

        {/* CENTER - Graph */}
        <div className="lg:col-span-2 flex flex-col gap-4 overflow-hidden">
          <div className="flex-1 bg-slate-800 rounded-lg p-4 border border-slate-700 shadow-lg overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Data Visualization</h2>
              <div className="flex gap-2 items-center">
                <span className="text-xs text-gray-400">Zoom: {(scale * 100).toFixed(0)}%</span>
                <button onClick={() => setScale(Math.max(0.5, scale - 0.1))} className="px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs clickable">-</button>
                <button onClick={() => setScale(1)} className="px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs clickable">Reset</button>
                <button onClick={() => setScale(Math.min(2, scale + 0.1))} className="px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs clickable">+</button>
              </div>
            </div>
            <div ref={chartContainerRef} className="w-full h-full overflow-hidden relative">
              {renderChart()}
              
              {/* Hover Tooltip */}
              <ChartHoverTooltip
                cursorPos={cursorPos}
                chartData={datasets[currentDataset]}
                chartRef={chartContainerRef}
                isOverChart={isOverChart}
              />
            </div>
          </div>

          {/* Controls Below Graph */}
          <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 shadow-lg">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Dataset</label>
                <select
                  value={currentDataset}
                  onChange={(e) => setCurrentDataset(e.target.value)}
                  className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs text-white focus:outline-none focus:border-blue-500 clickable"
                >
                  {Object.keys(datasets).map(key => (
                    <option key={key} value={key}>{key}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Chart Type</label>
                <select
                  value={chartType}
                  onChange={(e) => setChartType(e.target.value)}
                  className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs text-white focus:outline-none focus:border-blue-500 clickable"
                >
                  {CHART_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="col-span-1 px-2 py-2 bg-green-600 hover:bg-green-700 rounded text-xs font-semibold transition flex items-center justify-center gap-1 clickable"
              >
                <Upload className="w-3 h-3" />
                Upload CSV
              </button>

              <button
                onClick={analyzeDataset}
                disabled={loading}
                className="col-span-1 px-2 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded text-xs font-semibold transition flex items-center justify-center gap-1 clickable"
              >
                <Zap className="w-3 h-3" />
                {loading ? 'Analyzing...' : 'Analyze'}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </div>
          </div>
        </div>

        {/* RIGHT - Gesture History & Guide */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          {gestureHistory.length > 0 && (
            <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
              <p className="text-xs text-gray-400 mb-2 font-semibold">Recent Gestures:</p>
              <div className="space-y-1">
                {gestureHistory.map((gesture, i) => (
                  <div key={i} className="text-xs text-gray-300 bg-slate-700 px-2 py-1 rounded">
                    {gesture}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
            <p className="text-xs text-gray-400 mb-2 font-semibold">Advanced Gestures:</p>
            <div className="space-y-1 text-xs">
              <div className="p-2 bg-blue-500/10 rounded border border-blue-500/30">
                <strong className="text-blue-400">👆 Point</strong> → Move Cursor (MIRRORED)
              </div>
              <div className="p-2 bg-orange-500/10 rounded border border-orange-500/30">
                <strong className="text-orange-400">🤏 Pinch</strong> → Zoom In
              </div>
              <div className="p-2 bg-red-500/10 rounded border border-red-500/30">
                <strong className="text-red-400">👆➡️ Bend</strong> → Click Elements
              </div>
              <hr className="border-slate-600 my-2" />
              <div>✌️ Victory → Dataset</div>
              <div>✋ Open → Reset</div>
              <div>👍 ThumbUp → Analyze</div>
              <div>🤟 ILoveYou → Bar Chart</div>
              <div>✊ Fist → Pie</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPageAdvanced;




/*


354

<Zap className="w-4 h-4 mr-2 text-blue-400" />
*/

