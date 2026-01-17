import React, { useState, useEffect } from 'react';
import { Clock, AlertCircle, CheckCircle, Info } from 'lucide-react';

const RateLimitInfo = ({ geminiService }) => {
  const [status, setStatus] = useState(null);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    if (!geminiService) return;

    const interval = setInterval(() => {
      const rateLimitStatus = geminiService.getRateLimitStatus();
      setStatus(rateLimitStatus);
    }, 500);

    return () => clearInterval(interval);
  }, [geminiService]);

  if (!status) return null;

  const { canMakeRequest, waitTime, requestsPerMinute } = status;

  return (
    <div className="space-y-2">
      {/* Status Indicator */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs ${
        canMakeRequest 
          ? 'bg-green-500/10 border-green-500/30 text-green-400'
          : 'bg-orange-500/10 border-orange-500/30 text-orange-400'
      }`}>
        {canMakeRequest ? (
          <>
            <CheckCircle className="w-3 h-3" />
            <span className="font-semibold">Ready</span>
          </>
        ) : (
          <>
            <Clock className="w-3 h-3 animate-spin" />
            <span className="font-semibold">Wait {Math.ceil(waitTime / 1000)}s</span>
          </>
        )}
        <button
          onClick={() => setShowInfo(!showInfo)}
          className="ml-auto hover:text-white transition"
        >
          <Info className="w-3 h-3" />
        </button>
      </div>

      {/* Info Panel */}
      {showInfo && (
        <div className="p-3 bg-slate-700/50 rounded-lg border border-slate-600 text-xs space-y-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-yellow-400 font-semibold">Rate Limit Protection Active</p>
              <p className="text-gray-300">
                Free tier: 15 requests/minute
              </p>
              <p className="text-gray-300">
                Current: {requestsPerMinute} RPM (5s wait)
              </p>
              <p className="text-gray-400 text-[10px] mt-2">
                This prevents 429 errors. Upgrade at{' '}
                <a 
                  href="https://aistudio.google.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  aistudio.google.com
                </a>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RateLimitInfo;
