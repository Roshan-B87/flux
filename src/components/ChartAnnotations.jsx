import React from 'react';
import { AlertCircle, Info, TrendingUp, X } from 'lucide-react';

const ChartAnnotations = ({ annotations, onDismiss, onClear }) => {
  if (!annotations || annotations.length === 0) return null;

  const getImportanceIcon = (importance) => {
    switch (importance) {
      case 'high':
        return AlertCircle;
      case 'medium':
        return TrendingUp;
      default:
        return Info;
    }
  };

  const getImportanceStyles = (importance) => {
    switch (importance) {
      case 'high':
        return 'bg-red-500/10 border-red-500/30 text-red-400';
      case 'medium':
        return 'bg-orange-500/10 border-orange-500/30 text-orange-400';
      default:
        return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
    }
  };

  return (
    <div className="absolute top-4 right-4 w-80 max-h-96 overflow-y-auto bg-slate-800/95 backdrop-blur-lg rounded-lg border border-slate-700 shadow-2xl z-50">
      {/* Header */}
      <div className="sticky top-0 bg-slate-800 border-b border-slate-700 p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-purple-400" />
          <h3 className="text-sm font-semibold text-white">AI Insights</h3>
          <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded-full">
            {annotations.length}
          </span>
        </div>
        <button
          onClick={onClear}
          className="p-1 hover:bg-slate-700 rounded transition"
          title="Clear all annotations"
        >
          <X className="w-4 h-4 text-gray-400 hover:text-white" />
        </button>
      </div>

      {/* Annotations List */}
      <div className="p-3 space-y-2">
        {annotations.map((annotation, index) => {
          const Icon = getImportanceIcon(annotation.importance);
          const styles = getImportanceStyles(annotation.importance);

          return (
            <div
              key={index}
              className={`p-3 rounded-lg border ${styles} relative group`}
            >
              {/* Importance Badge */}
              <div className="flex items-start gap-2">
                <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-white font-medium mb-1">
                    {annotation.text}
                  </p>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-400">
                      Point {annotation.dataIndex}
                    </span>
                    {annotation.dataPoint && (
                      <span className="text-gray-500">
                        • {Object.keys(annotation.dataPoint)[0]}: {Object.values(annotation.dataPoint)[0]}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => onDismiss(index)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-700/50 rounded transition"
                  title="Dismiss"
                >
                  <X className="w-3 h-3 text-gray-400" />
                </button>
              </div>

              {/* Importance Indicator */}
              <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg"
                   style={{ backgroundColor: annotation.color }}>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Tip */}
      <div className="sticky bottom-0 bg-slate-800 border-t border-slate-700 p-2">
        <p className="text-xs text-gray-400 text-center">
          👍 Thumbs Up for new insights • 👎 Thumbs Down to hide
        </p>
      </div>
    </div>
  );
};

export default ChartAnnotations;
