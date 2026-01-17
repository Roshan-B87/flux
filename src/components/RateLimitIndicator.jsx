import React from 'react';
import { Clock, AlertCircle, CheckCircle } from 'lucide-react';

const RateLimitIndicator = ({ geminiService }) => {
  const [status, setStatus] = React.useState(null);

  React.useEffect(() => {
    if (!geminiService) return;

    const interval = setInterval(() => {
      const rateLimitStatus = geminiService.getRateLimitStatus();
      setStatus(rateLimitStatus);
    }, 500);

    return () => clearInterval(interval);
  }, [geminiService]);

  if (!status) return null;

  const { canMakeRequest, waitTime } = status;

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs ${
      canMakeRequest 
        ? 'bg-green-500/10 border-green-500/30 text-green-400'
        : 'bg-orange-500/10 border-orange-500/30 text-orange-400'
    }`}>
      {canMakeRequest ? (
        <>
          <CheckCircle className="w-3 h-3" />
          <span>Ready</span>
        </>
      ) : (
        <>
          <Clock className="w-3 h-3 animate-spin" />
          <span>Wait {Math.ceil(waitTime / 1000)}s</span>
        </>
      )}
    </div>
  );
};

export default RateLimitIndicator;
