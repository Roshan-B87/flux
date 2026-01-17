import React from 'react';
import { Layers, Target, BarChart3 } from 'lucide-react';
import { INTERACTION_MODES, GESTURE_DESCRIPTIONS } from '../utils/gestureMapping';

const ModeIndicator = ({ currentMode, availableGestures }) => {
  const getModeInfo = () => {
    switch (currentMode) {
      case INTERACTION_MODES.DASHBOARD:
        return {
          icon: Layers,
          label: 'Dashboard Mode',
          color: 'blue',
          description: 'Navigate and control dashboard'
        };
      case INTERACTION_MODES.CHART_FOCUS:
        return {
          icon: BarChart3,
          label: 'Chart Mode',
          color: 'purple',
          description: 'Control chart visualization'
        };
      default:
        return {
          icon: Target,
          label: 'Ready',
          color: 'gray',
          description: 'Point at chart to activate'
        };
    }
  };

  const modeInfo = getModeInfo();
  const Icon = modeInfo.icon;
  const gestures = GESTURE_DESCRIPTIONS[currentMode] || {};

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 p-4 shadow-lg">
      {/* Mode Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-lg bg-${modeInfo.color}-500/20`}>
          <Icon className={`w-5 h-5 text-${modeInfo.color}-400`} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">{modeInfo.label}</h3>
          <p className="text-xs text-gray-400">{modeInfo.description}</p>
        </div>
      </div>

      {/* Available Gestures */}
      <div className="space-y-1">
        <p className="text-xs text-gray-400 font-semibold mb-2">Available Gestures:</p>
        {Object.entries(gestures).map(([key, description]) => (
          <div
            key={key}
            className="text-xs text-gray-300 bg-slate-700/50 px-2 py-1.5 rounded flex items-center gap-2"
          >
            <span className="text-base">{description.split(' ')[0]}</span>
            <span className="text-gray-400">→</span>
            <span>{description.split(' ').slice(1).join(' ')}</span>
          </div>
        ))}
      </div>

      {/* Mode Badge */}
      <div className="mt-3 pt-3 border-t border-slate-700">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">Current Mode:</span>
          <span className={`px-2 py-1 rounded text-xs font-semibold bg-${modeInfo.color}-500/20 text-${modeInfo.color}-400 border border-${modeInfo.color}-500/30`}>
            {modeInfo.label}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ModeIndicator;
