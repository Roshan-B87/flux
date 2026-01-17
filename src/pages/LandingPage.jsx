import React from 'react';
import Header from '../components/Header';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Footer from '../components/Footer';

const LandingPage = ({ onGetStarted, onDemoMode }) => {
  return (
    <div className="w-screen min-h-screen bg-slate-900">
      <Header onGetStarted={onGetStarted} onDemoMode={onDemoMode} />
      <Hero onGetStarted={onGetStarted} onDemoMode={onDemoMode} />
      <Features />
      <Footer />
    </div>
  );
};

export default LandingPage;