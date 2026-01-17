import React, { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import DashboardPageAdvanced from './pages/DashboardPageAdvanced';
import SimpleChatPage from './pages/SimpleChatPage';
import { AlertCircle, Play, Zap, MessageCircle } from 'lucide-react';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [error, setError] = useState('');
  const [useAdvancedMode, setUseAdvancedMode] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Check if user already has API key stored
  useEffect(() => {
    const storedKey = localStorage.getItem('fluxApiKey');
    const storedMode = localStorage.getItem('fluxAdvancedMode') === 'true';
    const storedDemoMode = localStorage.getItem('fluxDemoMode') === 'true';
    if (storedKey) {
      setApiKey(storedKey);
      setUseAdvancedMode(storedMode);
      setIsDemoMode(storedDemoMode);
      setCurrentPage('dashboard');
    }
  }, []);

  const handleGetStarted = () => {
    setShowApiModal(true);
  };

  // ⭐ NEW: Handle Demo Mode
  const handleDemoMode = () => {
    const demoKey = import.meta.env.VITE_DEMO_API_KEY;
    setApiKey(demoKey);
    setIsDemoMode(true);
    localStorage.setItem('fluxApiKey', demoKey);
    localStorage.setItem('fluxDemoMode', 'true');
    localStorage.setItem('fluxAdvancedMode', useAdvancedMode);
    setCurrentPage('dashboard');
  };

  const handleApiKeySubmit = (e) => {
    if (apiKey.trim().length < 20) {
      setError('API key seems too short. Please check and try again.');
      return;
    }
    
    localStorage.setItem('fluxApiKey', apiKey);
    localStorage.setItem('fluxAdvancedMode', useAdvancedMode);
    setError('');
    setShowApiModal(false);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('fluxApiKey');
    localStorage.removeItem('fluxAdvancedMode');
    localStorage.removeItem('fluxDemoMode');
    setApiKey('');
    setUseAdvancedMode(false);
    setIsDemoMode(false);
    setShowChat(false);
    setCurrentPage('landing');
  };

  const toggleAdvancedMode = () => {
    const newMode = !useAdvancedMode;
    setUseAdvancedMode(newMode);
    localStorage.setItem('fluxAdvancedMode', newMode);
  };

  return (
    <>
      {/* Main Page Content */}
      {currentPage === 'landing' && (
        <LandingPage onGetStarted={handleGetStarted} onDemoMode={handleDemoMode} />
      )}

      {currentPage === 'dashboard' && (
        <>
          {/* Show Chat or Dashboard */}
          {showChat ? (
            <SimpleChatPage />
          ) : (
            <>
              {/* ⭐ Demo Mode Banner */}
              {isDemoMode && (
                <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-40 bg-gradient-to-r from-yellow-600 to-orange-600 text-white px-6 py-2 rounded-full shadow-2xl animate-pulse">
                  <span className="font-bold">⚡ DEMO MODE</span> - No API key required!
                </div>
              )}
              {useAdvancedMode ? (
                <DashboardPageAdvanced onLogout={handleLogout} />
              ) : (
                <DashboardPage onLogout={handleLogout} />
              )}
            </>
          )}

          {/* Floating Buttons */}
          <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
            {/* Chat Toggle */}
            <button
              onClick={() => setShowChat(!showChat)}
              className={`px-4 py-3 rounded-lg font-semibold shadow-lg transition-all duration-300 flex items-center gap-2 ${
                showChat
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white'
                  : 'bg-slate-700 hover:bg-slate-600 text-gray-300'
              }`}
            >
              <MessageCircle className={`w-4 h-4 ${showChat ? 'animate-pulse' : ''}`} />
              {showChat ? 'Back to Dashboard' : 'AI Chat'}
            </button>

            {/* Advanced Mode Toggle (only show when not in chat) */}
            {!showChat && (
              <button
                onClick={toggleAdvancedMode}
                className={`px-4 py-3 rounded-lg font-semibold shadow-lg transition-all duration-300 flex items-center gap-2 ${
                  useAdvancedMode 
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white' 
                    : 'bg-slate-700 hover:bg-slate-600 text-gray-300'
                }`}
              >
                <Zap className={`w-4 h-4 ${useAdvancedMode ? 'animate-pulse' : ''}`} />
                {useAdvancedMode ? 'Advanced' : 'Standard'}
              </button>
            )}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold shadow-lg transition text-white text-sm"
            >
              Logout
            </button>
          </div>
        </>
      )}

      {/* API Key Modal */}
      {showApiModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-lg p-8 max-w-md w-full border border-slate-700 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-2">Get Your API Key</h2>
            <p className="text-gray-400 mb-6">
              FLUX requires a Gemini API key to provide AI insights.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Gemini API Key
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setError('');
                  }}
                  placeholder="Paste your API key here"
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Advanced Mode Toggle */}
              <div className="p-4 bg-slate-700 rounded-lg border border-slate-600">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white mb-1">Advanced Mode</h3>
                    <p className="text-xs text-gray-400">
                      Enable gesture controls & cursor tracking
                    </p>
                  </div>
                  <button
                    onClick={() => setUseAdvancedMode(!useAdvancedMode)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      useAdvancedMode ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        useAdvancedMode ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 bg-red-900/30 border border-red-500/50 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              )}

              <div className="p-3 bg-blue-900/30 border border-blue-500/50 rounded-lg">
                <p className="text-xs text-blue-300">
                  Get a free API key at{' '}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold hover:text-blue-200 underline"
                  >
                    aistudio.google.com
                  </a>
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowApiModal(false);
                  setError('');
                }}
                className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-semibold transition"
              >
                Cancel
              </button>
              <button
                onClick={handleApiKeySubmit}
                className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Launch FLUX
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
