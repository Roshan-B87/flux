import React from 'react';
import { Hand, Brain, BarChart3, Zap, Radio, Lock } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: Hand,
      title: 'Gesture Recognition',
      description: '12+ hand gestures detected in real-time using advanced computer vision.'
    },
    {
      icon: BarChart3,
      title: 'Live Visualization',
      description: 'Multiple chart types (Line, Bar, Pie) that respond to your gestures instantly.'
    },
    {
      icon: Brain,
      title: 'AI-Powered Analysis',
      description: 'Gemini 3 API provides intelligent insights and follow-up questions automatically.'
    },
    {
      icon: Radio,
      title: 'Real-Time Updates',
      description: 'See changes instantly as you interact with data visualizations.'
    },
    {
      icon: Zap,
      title: 'High Performance',
      description: '30+ FPS gesture detection with sub-100ms chart updates.'
    },
    {
      icon: Lock,
      title: 'Secure & Private',
      description: 'Your API key stays local. Never shared except with Google\'s Gemini API.'
    }
  ];

  return (
    <section id="features" className="w-full relative py-12 sm:py-16 md:py-20 bg-slate-900 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 right-20 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3 sm:mb-4">
            Powerful Features
          </h2>
          <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto">
            Everything you need to control and analyze data with gestures
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group p-6 sm:p-8 bg-slate-800 border border-slate-700 rounded-xl hover:border-blue-500 transition duration-300 hover:shadow-lg hover:shadow-blue-500/10"
              >
                {/* Icon */}
                <div className="mb-4 inline-block p-3 bg-blue-900/30 rounded-lg group-hover:bg-blue-600/30 transition duration-300">
                  <Icon className="w-6 h-6 text-blue-400 group-hover:text-blue-300 transition" />
                </div>

                {/* Title */}
                <h3 className="text-lg sm:text-xl font-bold text-white mb-3 group-hover:text-blue-300 transition">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-sm sm:text-base text-gray-400 group-hover:text-gray-300 transition">
                  {feature.description}
                </p>

                {/* Decorative line */}
                
                <div className="mt-4 h-1 w-0 bg-gradient-to-r from-blue-400 to-blue-600 group-hover:w-12 transition-all duration-300"></div>
              </div>
            );
          })}
        </div>

        {/* How It Works Section */}
        <div id="how-it-works" className="mt-16 sm:mt-20 pt-12 sm:pt-16 border-t border-slate-700">
          <h3 className="text-2xl sm:text-3xl font-bold text-white text-center mb-8 sm:mb-12">How It Works</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { num: '1', title: 'Setup', desc: 'Add your Gemini 3 API key' },
              { num: '2', title: 'Detect', desc: 'Real-time hand gesture detection' },
              { num: '3', title: 'Control', desc: 'Manipulate visualizations' },
              { num: '4', title: 'Analyze', desc: 'AI provides instant insights' }
            ].map((step, index) => (
              <div key={index} className="relative">
                <div className="flex flex-col items-center text-center">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-600 rounded-full flex items-center justify-center text-lg sm:text-2xl font-bold text-white mb-3 sm:mb-4 relative z-10">
                    {step.num}
                  </div>
                  <h4 className="text-base sm:text-lg font-semibold text-white mb-2">{step.title}</h4>
                  <p className="text-gray-400 text-xs sm:text-sm">{step.desc}</p>
                </div>
                {index < 3 && (
                  <div className="hidden lg:block absolute top-8 -right-3 w-6 h-1 bg-gradient-to-r from-blue-500 to-transparent"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;