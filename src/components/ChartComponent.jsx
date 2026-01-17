import React, { useEffect, useRef } from 'react';
import Plot from 'react-plotly.js';
import { getChart } from '../services/plotlyService';

const ChartComponent = ({ data, chartType, datasetName, scale = 1 }) => {
  const chartRef = useRef(null);
  const plotRef = useRef(null);

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-700 rounded-lg">
        <p className="text-gray-400">No data to display</p>
      </div>
    );
  }

  const { data: traces, layout, config } = getChart(chartType, data, datasetName);

  // Proper zoom handling - adjust margins and font sizes
  const scaledLayout = {
    ...layout,
    width: undefined, // Let Plotly handle width
    height: undefined, // Let Plotly handle height
    autosize: true,
    font: {
      ...layout.font,
      size: Math.max(10, Math.min(16, 12 * scale)) // Keep font within bounds
    },
    margin: {
      l: Math.max(40, 50 * scale),
      r: Math.max(40, 50 * scale),
      t: Math.max(40, 50 * scale),
      b: Math.max(40, 50 * scale)
    },
    // Prevent overflow
    xaxis: {
      ...layout.xaxis,
      automargin: true
    },
    yaxis: {
      ...layout.yaxis,
      automargin: true
    }
  };

  const scaledConfig = {
    ...config,
    responsive: true,
    maintainAspectRatio: false
  };

  return (
    <div 
      ref={chartRef} 
      className="w-full h-full overflow-hidden rounded-lg"
      style={{ 
        position: 'relative',
        width: '100%',
        height: '100%'
      }}
    >
      <Plot
        ref={plotRef}
        data={traces}
        layout={scaledLayout}
        config={scaledConfig}
        style={{ 
          width: '100%', 
          height: '100%',
          display: 'block'
        }}
        useResizeHandler={true}
      />
    </div>
  );
};

export default ChartComponent;