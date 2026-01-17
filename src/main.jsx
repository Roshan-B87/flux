import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Load MediaPipe hand connections
const loadHandConnections = async () => {
  try {
    const module = await import('@mediapipe/hands');
    window.HAND_CONNECTIONS = module.HAND_CONNECTIONS;
  } catch (error) {
    console.error('Error loading hand connections:', error);
  }
};

loadHandConnections();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)