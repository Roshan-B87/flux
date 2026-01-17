import React from 'react';
import { Zap, Hand, BarChart3, Sparkles } from 'lucide-react';

const Hero = ({ onGetStarted, onDemoMode }) => {
  return (
    <section className="w-full from-slate-900 via-slate-800 to-slate-900 min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-4000"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-6xl mx-auto text-center px-4 sm:px-6">
        {/* Badge */}
        <div className="inline-block mb-4 sm:mb-6">
          <span className="px-4 py-2 bg-blue-900/30 border border-blue-500/50 rounded-full text-blue-300 text-xs sm:text-sm font-semibold">
            🚀 The Future of Data Interaction
          </span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4 sm:mb-6 leading-tight">
          Control Data with Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-blue-500 to-purple-500">Hands</span>
        </h1>

        {/* Description */}
        <p className="text-base sm:text-lg md:text-xl text-gray-300 mb-6 sm:mb-8 max-w-2xl mx-auto leading-relaxed">
          FLUX is a gesture-controlled AI data dashboard. Interact with real-time visualizations using hand gestures while Gemini 3 AI provides intelligent insights.
        </p>

        
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-8 sm:mb-12">
          
          <button
            onClick={onDemoMode}
            className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold rounded-lg transition duration-200 shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 flex items-center justify-center gap-2 animate-pulse"
          >
            <Sparkles className="w-5 h-5" />
            Try Demo (No Setup!)
          </button>
          
          
          <button
            onClick={onGetStarted}
            className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center gap-2"
          >
            <Zap className="w-5 h-5" />
            Launch with API Key
          </button>
        </div>

        {/* Demo Mode Info */}
        <p className="text-sm text-gray-400 mb-8 max-w-xl mx-auto">
          <span className="text-yellow-400 font-semibold">⚡ Demo Mode:</span> Try all features instantly without entering an API key. Perfect quick testing!
        </p>

        {/* Feature Icons */}
        <div className="grid grid-cols-3 gap-4 sm:gap-6 mt-8 sm:mt-16 pt-8 sm:pt-12 border-t border-slate-700 w-full">
          <div className="flex flex-col items-center gap-2 sm:gap-3">
            <div className="p-2 sm:p-3 bg-blue-900/30 rounded-lg">
              <Hand className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
            </div>
            <span className="text-gray-300 text-xs sm:text-sm font-semibold">Gesture Control</span>
          </div>
          <div className="flex flex-col items-center gap-2 sm:gap-3">
            <div className="p-2 sm:p-3 bg-blue-900/30 rounded-lg">
              <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
            </div>
            <span className="text-gray-300 text-xs sm:text-sm font-semibold">Live Viz + 3D</span>
          </div>
          <div className="flex flex-col items-center gap-2 sm:gap-3">
            <div className="p-2 sm:p-3 bg-blue-900/30 rounded-lg">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
            </div>
            <span className="text-gray-300 text-xs sm:text-sm font-semibold">AI Insights</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;