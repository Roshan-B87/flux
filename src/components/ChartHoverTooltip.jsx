import React, { useState, useEffect } from 'react';
import { Target } from 'lucide-react';

const ChartHoverTooltip = ({ cursorPos, chartData, chartRef, isOverChart }) => {
  const [hoverData, setHoverData] = useState(null);

  useEffect(() => {
    if (!cursorPos || !chartData || !chartData.length || !isOverChart) {
      setHoverData(null);
      return;
    }

    // Find closest data point based on cursor X position
    const chartRect = chartRef?.current?.getBoundingClientRect();
    if (!chartRect) {
      setHoverData(null);
      return;
    }

    // Calculate which data point based on X position
    const relativeX = (cursorPos.x - chartRect.left) / chartRect.width;
    const dataIndex = Math.round(relativeX * (chartData.length - 1));
    const clampedIndex = Math.max(0, Math.min(chartData.length - 1, dataIndex));

    // Check if we're close enough to show tooltip
    const dataPointX = chartRect.left + (clampedIndex / (chartData.length - 1)) * chartRect.width;
    const distance = Math.abs(cursorPos.x - dataPointX);

    // Show tooltip if within 80px of a data point
    if (distance < 80) {
      setHoverData({
        index: clampedIndex,
        data: chartData[clampedIndex],
        distance: distance
      });
    } else {
      setHoverData(null);
    }

  }, [cursorPos, chartData, chartRef, isOverChart]);

  if (!hoverData || !cursorPos) return null;

  const formatValue = (value) => {
    if (typeof value === 'number') {
      return value.toLocaleString(undefined, { 
        maximumFractionDigits: 2,
        minimumFractionDigits: 0
      });
    }
    return String(value);
  };

  // Position tooltip to avoid covering cursor
  const tooltipX = cursorPos.x + 25;
  const tooltipY = cursorPos.y - 70;

  return (
    <div
      className="fixed pointer-events-none z-[9999]"
      style={{
        left: `${tooltipX}px`,
        top: `${tooltipY}px`,
      }}
    >
      <div className="bg-slate-900/98 backdrop-blur-xl border-2 border-cyan-500/70 rounded-lg shadow-2xl p-3 min-w-[180px] animate-in fade-in duration-150">
        {/* Header */}
        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-cyan-500/30">
          <Target className="w-3 h-3 text-cyan-400" />
          <span className="text-xs font-bold text-cyan-400">
            Point #{hoverData.index}
          </span>
        </div>

        {/* Data */}
        <div className="space-y-1.5">
          {Object.entries(hoverData.data).map(([key, value], idx) => (
            <div key={idx} className="flex justify-between items-center gap-3">
              <span className="text-xs text-gray-400 capitalize">
                {key}:
              </span>
              <span className="text-sm font-semibold text-white">
                {formatValue(value)}
              </span>
            </div>
          ))}
        </div>

        {/* Arrow */}
        <div 
          className="absolute left-6 -bottom-1.5"
          style={{
            width: 0,
            height: 0,
            borderLeft: '6px solid transparent',
            borderRight: '6px solid transparent',
            borderTop: '6px solid rgba(15, 23, 42, 0.98)',
          }}
        />

        {/* Glow */}
        <div className="absolute inset-0 rounded-lg bg-cyan-500/10 blur-sm -z-10" />
      </div>
    </div>
  );
};

export default ChartHoverTooltip;
