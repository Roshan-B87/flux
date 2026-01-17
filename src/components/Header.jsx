import React, { useState } from 'react';
import { Zap, Menu, X, Sparkles } from 'lucide-react';
import logo from '../assets/logo.png';

const Header = ({ onGetStarted, onDemoMode }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="w-full bg-slate-900 border-b border-slate-800 shadow-lg sticky top-0 z-50">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center cursor-pointer group">
          <img src={logo} alt="FLUX Logo" className="w-8 h-8 sm:w-10 sm:h-10 mr-2" />
          <span className="text-xl sm:text-2xl font-bold text-white">FLUX</span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
          <a href="#features" className="text-gray-300 hover:text-white transition duration-200 text-sm lg:text-base">
            Features
          </a>
          <a href="#how-it-works" className="text-gray-300 hover:text-white transition duration-200 text-sm lg:text-base">
            How it Works
          </a>
          <a href="#about" className="text-gray-300 hover:text-white transition duration-200 text-sm lg:text-base">
            About
          </a>
        </nav>

        {/* ⭐ NEW: Desktop CTA Buttons with Demo */}
        <div className="hidden sm:flex items-center gap-3">
          <button
            onClick={onDemoMode}
            className="px-4 sm:px-5 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold rounded-lg transition duration-200 shadow-lg hover:shadow-xl text-sm flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Try Demo
          </button>
          <button
            onClick={onGetStarted}
            className="px-4 sm:px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition duration-200 shadow-lg hover:shadow-xl text-sm"
          >
            Get Started
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-white"
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-800 border-t border-slate-700 px-4 py-4">
          <nav className="flex flex-col space-y-3">
            <a href="#features" className="text-gray-300 hover:text-white transition duration-200">
              Features
            </a>
            <a href="#how-it-works" className="text-gray-300 hover:text-white transition duration-200">
              How it Works
            </a>
            <a href="#about" className="text-gray-300 hover:text-white transition duration-200">
              About
            </a>
            <button
              onClick={() => {
                onDemoMode();
                setMobileMenuOpen(false);
              }}
              className="w-full px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-lg transition duration-200 mt-2 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Try Demo
            </button>
            <button
              onClick={() => {
                onGetStarted();
                setMobileMenuOpen(false);
              }}
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition duration-200"
            >
              Get Started
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;