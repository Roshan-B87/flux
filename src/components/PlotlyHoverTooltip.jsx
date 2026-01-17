import React, { useState, useEffect } from 'react';
import { Target, TrendingUp } from 'lucide-react';

const PlotlyHoverTooltip = ({ cursorPos, chartRef, plotlyData }) => {
  const [hoverInfo, setHoverInfo] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!cursorPos || !chartRef?.current || !plotlyData) {
      setHoverInfo(null);
      return;
    }

    // Get chart boundaries
    const chartRect = chartRef.current.getBoundingClientRect();
    
    // Check if cursor is over chart area
    const isOverChart = (
      cursorPos.x >= chartRect.left &&
      cursorPos.x <= chartRect.right &&
      cursorPos.y >= chartRect.top &&
      cursorPos.y <= chartRect.bottom
    );

    if (!isOverChart) {
      setHoverInfo(null);
      return;
    }

    // Try to trigger Plotly's hover event programmatically
    const plotDiv = chartRef.current.querySelector('.js-plotly-plot');
    
    if (plotDiv) {
      // Calculate relative position in plot
      const relativeX = cursorPos.x - chartRect.left;
      const relativeY = cursorPos.y - chartRect.top;

      // Simulate hover event on Plotly
      const hoverEvent = new MouseEvent('mousemove', {
        clientX: cursorPos.x,
        clientY: cursorPos.y,
        bubbles: true
      });

      plotDiv.dispatchEvent(hoverEvent);

      // Position tooltip
      setTooltipPos({
        x: cursorPos.x + 20,
        y: cursorPos.y - 80
      });
    }

  }, [cursorPos, chartRef, plotlyData]);

  // Listen for Plotly hover events
  useEffect(() => {
    if (!chartRef?.current) return;

    const plotDiv = chartRef.current.querySelector('.js-plotly-plot');
    if (!plotDiv) return;

    const handlePlotlyHover = (event) => {
      if (event.points && event.points.length > 0) {
        const point = event.points[0];
        setHoverInfo({
          x: point.x,
          y: point.y,
          label: point.data.name,
          pointIndex: point.pointIndex,
          curveNumber: point.curveNumber,
          fullData: point
        });
      }
    };

    const handlePlotlyUnhover = () => {
      // Don't clear immediately - let cursor position handle it
    };

    plotDiv.on('plotly_hover', handlePlotlyHover);
    plotDiv.on('plotly_unhover', handlePlotlyUnhover);

    return () => {
      if (plotDiv.removeAllListeners) {
        plotDiv.removeAllListeners('plotly_hover');
        plotDiv.removeAllListeners('plotly_unhover');
      }
    };
  }, [chartRef]);

  if (!hoverInfo) return null;

  // Format value for display
  const formatValue = (value) => {
    if (typeof value === 'number') {
      return value.toLocaleString(undefined, { 
        maximumFractionDigits: 2,
        minimumFractionDigits: 0
      });
    }
    return value;
  };

  return (
    <div
      className="fixed pointer-events-none z-[9998] transition-all duration-100"
      style={{
        left: `${tooltipPos.x}px`,
        top: `${tooltipPos.y}px`,
      }}
    >
      <div className="bg-gradient-to-br from-slate-800/98 to-slate-900/98 backdrop-blur-xl border-2 border-cyan-500/60 rounded-xl shadow-2xl p-4 min-w-[200px] relative overflow-hidden">
        
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 animate-pulse" />
        
        {/* Content */}
        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-center gap-2 mb-3 pb-2 border-b border-cyan-500/30">
            <Target className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="text-xs font-bold text-cyan-400">
              {hoverInfo.label || 'Data Point'}
            </span>
          </div>

          {/* Data Values */}
          <div className="space-y-2">
            <div className="flex justify-between items-center gap-4">
              <span className="text-xs text-gray-400 font-medium">
                X Value:
              </span>
              <span className="text-sm font-bold text-white">
                {formatValue(hoverInfo.x)}
              </span>
            </div>
            
            <div className="flex justify-between items-center gap-4">
              <span className="text-xs text-gray-400 font-medium">
                Y Value:
              </span>
              <span className="text-sm font-bold text-cyan-400">
                {formatValue(hoverInfo.y)}
              </span>
            </div>

            {hoverInfo.fullData?.z !== undefined && (
              <div className="flex justify-between items-center gap-4">
                <span className="text-xs text-gray-400 font-medium">
                  Z Value:
                </span>
                <span className="text-sm font-bold text-purple-400">
                  {formatValue(hoverInfo.fullData.z)}
                </span>
              </div>
            )}

            <div className="mt-2 pt-2 border-t border-slate-700/50">
              <span className="text-xs text-gray-500">
                Point #{hoverInfo.pointIndex}
              </span>
            </div>
          </div>
        </div>

       
        <div 
          className="absolute -bottom-2 left-4 transform"
          style={{
            width: 0,
            height: 0,
            borderLeft: '8px solid transparent',
            borderRight: '8px solid transparent',
            borderTop: '8px solid rgba(30, 41, 59, 0.98)',
          }}
        >
          <div 
            className="absolute -top-[9px] -left-[9px]"
            style={{
              width: 0,
              height: 0,
              borderLeft: '9px solid transparent',
              borderRight: '9px solid transparent',
              borderTop: '9px solid rgba(6, 182, 212, 0.6)',
            }}
          />
        </div>

        
        <div className="absolute inset-0 rounded-xl bg-cyan-500/5 blur-xl -z-10" />
      </div>
    </div>
  );
};

export default PlotlyHoverTooltip;
