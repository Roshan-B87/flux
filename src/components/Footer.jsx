import React from 'react';
import { Zap, Github, Twitter, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="w-full bg-slate-900 border-t border-slate-800 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-6xl mx-auto">
        {/* Top Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-6 sm:mb-8 pb-6 sm:pb-8 border-b border-slate-800">
          {/* Brand */}
          <div className="text-center sm:text-left">
            <div className="flex items-center mb-4 justify-center sm:justify-start">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 mr-2" />
              <span className="text-lg sm:text-xl font-bold text-white">FLUX</span>
            </div>
            <p className="text-gray-400 text-xs sm:text-sm">
              Gesture-controlled AI data dashboard for the future.
            </p>
          </div>

          {/* Links */}
          <div className="text-center sm:text-left">
            <h4 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Product</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-white transition text-xs sm:text-sm">Features</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition text-xs sm:text-sm">Pricing</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition text-xs sm:text-sm">Documentation</a></li>
            </ul>
          </div>

          {/* Company */}
          <div className="text-center sm:text-left">
            <h4 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Company</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-white transition text-xs sm:text-sm">About</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition text-xs sm:text-sm">Blog</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition text-xs sm:text-sm">Contact</a></li>
            </ul>
          </div>

          {/* Social */}
          <div className="text-center sm:text-left">
            <h4 className="font-semibold text-white mb-3 sm:mb-4 text-sm sm:text-base">Follow</h4>
            <div className="flex gap-4 justify-center sm:justify-start">
              <a href="#" className="text-gray-400 hover:text-blue-400 transition">
                <Github className="w-4 h-4 sm:w-5 sm:h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition">
                <Twitter className="w-4 h-4 sm:w-5 sm:h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition">
                <Linkedin className="w-4 h-4 sm:w-5 sm:h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-4 text-center sm:text-left">
          <p className="text-gray-500 text-xs sm:text-sm">
            © 2025 FLUX. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-3 sm:gap-6 justify-center text-xs sm:text-sm">
            <a href="#" className="text-gray-500 hover:text-white transition">Privacy Policy</a>
            <a href="#" className="text-gray-500 hover:text-white transition">Terms of Service</a>
            <a href="#" className="text-gray-500 hover:text-white transition">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;