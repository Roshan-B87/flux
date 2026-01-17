// Plotly Service - Handles all chart creation and management including 3D charts

export const createLineChart = (data, title = "Line Chart") => {
  const keys = data.length > 0 ? Object.keys(data[0]) : [];
  const xKey = keys[0];
  const yKeys = keys.slice(1);

  const traces = yKeys.map((key, index) => ({
    x: data.map(d => d[xKey]),
    y: data.map(d => d[key]),
    name: key,
    type: 'scatter',
    mode: 'lines+markers',
    line: {
      width: 2,
      dash: 'solid'
    },
    marker: {
      size: 6
    }
  }));

  const layout = {
    title: {
      text: title,
      font: { size: 18, color: '#ffffff' }
    },
    xaxis: {
      gridcolor: '#444444',
      zerolinecolor: '#444444',
      font: { color: '#888888' }
    },
    yaxis: {
      gridcolor: '#444444',
      zerolinecolor: '#444444',
      font: { color: '#888888' }
    },
    plot_bgcolor: '#1e293b',
    paper_bgcolor: '#0f172a',
    font: { family: 'Arial, sans-serif', color: '#ffffff' },
    hovermode: 'x unified',
    margin: { l: 50, r: 50, t: 50, b: 50 }
  };

  const config = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d']
  };

  return { data: traces, layout, config };
};

export const createBarChart = (data, title = "Bar Chart") => {
  const keys = data.length > 0 ? Object.keys(data[0]) : [];
  const xKey = keys[0];
  const yKeys = keys.slice(1);

  const traces = yKeys.map((key, index) => ({
    x: data.map(d => d[xKey]),
    y: data.map(d => d[key]),
    name: key,
    type: 'bar'
  }));

  const layout = {
    title: {
      text: title,
      font: { size: 18, color: '#ffffff' }
    },
    xaxis: {
      gridcolor: '#444444',
      font: { color: '#888888' }
    },
    yaxis: {
      gridcolor: '#444444',
      zerolinecolor: '#444444',
      font: { color: '#888888' }
    },
    plot_bgcolor: '#1e293b',
    paper_bgcolor: '#0f172a',
    font: { family: 'Arial, sans-serif', color: '#ffffff' },
    barmode: 'group',
    hovermode: 'x unified',
    margin: { l: 50, r: 50, t: 50, b: 50 }
  };

  const config = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d']
  };

  return { data: traces, layout, config };
};

export const createPieChart = (data, title = "Pie Chart") => {
  const keys = data.length > 0 ? Object.keys(data[0]) : [];
  const xKey = keys[0];
  const yKey = keys[1];

  const trace = {
    labels: data.map(d => d[xKey]),
    values: data.map(d => d[yKey]),
    type: 'pie',
    textposition: 'inside',
    textinfo: 'label+percent',
    hoverinfo: 'label+value+percent'
  };

  const layout = {
    title: {
      text: title,
      font: { size: 18, color: '#ffffff' }
    },
    plot_bgcolor: '#1e293b',
    paper_bgcolor: '#0f172a',
    font: { family: 'Arial, sans-serif', color: '#ffffff' },
    margin: { l: 0, r: 0, t: 50, b: 0 }
  };

  const config = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d']
  };

  return { data: [trace], layout, config };
};

export const createScatterChart = (data, title = "Scatter Plot") => {
  const keys = data.length > 0 ? Object.keys(data[0]) : [];
  const xKey = keys[0];
  const yKey = keys[1];
  const sizeKey = keys[2] || null;

  const trace = {
    x: data.map(d => d[xKey]),
    y: data.map(d => d[yKey]),
    mode: 'markers',
    type: 'scatter',
    marker: {
      size: sizeKey ? data.map(d => d[sizeKey] / Math.max(...data.map(x => x[sizeKey])) * 20) : 8,
      color: data.map((_, i) => i),
      colorscale: 'Viridis',
      showscale: true,
      opacity: 0.7
    },
    text: data.map(d => `${xKey}: ${d[xKey]}<br>${yKey}: ${d[yKey]}`),
    hoverinfo: 'text'
  };

  const layout = {
    title: {
      text: title,
      font: { size: 18, color: '#ffffff' }
    },
    xaxis: {
      gridcolor: '#444444',
      font: { color: '#888888' }
    },
    yaxis: {
      gridcolor: '#444444',
      zerolinecolor: '#444444',
      font: { color: '#888888' }
    },
    plot_bgcolor: '#1e293b',
    paper_bgcolor: '#0f172a',
    font: { family: 'Arial, sans-serif', color: '#ffffff' },
    hovermode: 'closest',
    margin: { l: 50, r: 50, t: 50, b: 50 }
  };

  const config = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d']
  };

  return { data: [trace], layout, config };
};

export const createHeatmap = (data, title = "Heatmap") => {
  const keys = data.length > 0 ? Object.keys(data[0]) : [];
  
  if (keys.length < 3) {
    return createBarChart(data, title);
  }

  const xKey = keys[0];
  const yKey = keys[1];
  const zKey = keys[2];

  const trace = {
    x: [...new Set(data.map(d => d[xKey]))],
    y: [...new Set(data.map(d => d[yKey]))],
    z: data.map(d => d[zKey]),
    type: 'heatmap',
    colorscale: 'Viridis',
    hovertemplate: `${xKey}: %{x}<br>${yKey}: %{y}<br>${zKey}: %{z}<extra></extra>`
  };

  const layout = {
    title: {
      text: title,
      font: { size: 18, color: '#ffffff' }
    },
    xaxis: {
      gridcolor: '#444444',
      font: { color: '#888888' }
    },
    yaxis: {
      gridcolor: '#444444',
      font: { color: '#888888' }
    },
    plot_bgcolor: '#1e293b',
    paper_bgcolor: '#0f172a',
    font: { family: 'Arial, sans-serif', color: '#ffffff' },
    margin: { l: 50, r: 50, t: 50, b: 50 }
  };

  const config = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d']
  };

  return { data: [trace], layout, config };
};

// ⭐ NEW: 3D Scatter Chart
export const create3DScatter = (data, title = "3D Scatter Plot") => {
  const keys = data.length > 0 ? Object.keys(data[0]) : [];
  
  if (keys.length < 3) {
    return createScatterChart(data, title);
  }

  const xKey = keys[0];
  const yKey = keys[1];
  const zKey = keys[2];

  const trace = {
    x: data.map(d => d[xKey]),
    y: data.map(d => d[yKey]),
    z: data.map(d => d[zKey]),
    mode: 'markers',
    type: 'scatter3d',
    marker: {
      size: 5,
      color: data.map((_, i) => i),
      colorscale: 'Viridis',
      showscale: true,
      opacity: 0.8
    },
    text: data.map(d => `${xKey}: ${d[xKey]}<br>${yKey}: ${d[yKey]}<br>${zKey}: ${d[zKey]}`),
    hoverinfo: 'text'
  };

  const layout = {
    title: {
      text: title,
      font: { size: 18, color: '#ffffff' }
    },
    scene: {
      xaxis: {
        title: xKey,
        gridcolor: '#444444',
        backgroundcolor: '#1e293b',
        color: '#888888'
      },
      yaxis: {
        title: yKey,
        gridcolor: '#444444',
        backgroundcolor: '#1e293b',
        color: '#888888'
      },
      zaxis: {
        title: zKey,
        gridcolor: '#444444',
        backgroundcolor: '#1e293b',
        color: '#888888'
      },
      bgcolor: '#0f172a'
    },
    paper_bgcolor: '#0f172a',
    font: { family: 'Arial, sans-serif', color: '#ffffff' },
    margin: { l: 0, r: 0, t: 50, b: 0 }
  };

  const config = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: []
  };

  return { data: [trace], layout, config };
};

// ⭐ NEW: 3D Surface Chart
export const create3DSurface = (data, title = "3D Surface Plot") => {
  const keys = data.length > 0 ? Object.keys(data[0]) : [];
  
  if (keys.length < 3) {
    return createHeatmap(data, title);
  }

  const xKey = keys[0];
  const yKey = keys[1];
  const zKey = keys[2];

  // Create grid data for surface
  const xValues = [...new Set(data.map(d => d[xKey]))];
  const yValues = [...new Set(data.map(d => d[yKey]))];
  
  const zGrid = yValues.map(y => 
    xValues.map(x => {
      const point = data.find(d => d[xKey] === x && d[yKey] === y);
      return point ? point[zKey] : 0;
    })
  );

  const trace = {
    x: xValues,
    y: yValues,
    z: zGrid,
    type: 'surface',
    colorscale: 'Viridis',
    hovertemplate: `${xKey}: %{x}<br>${yKey}: %{y}<br>${zKey}: %{z}<extra></extra>`
  };

  const layout = {
    title: {
      text: title,
      font: { size: 18, color: '#ffffff' }
    },
    scene: {
      xaxis: {
        title: xKey,
        gridcolor: '#444444',
        backgroundcolor: '#1e293b',
        color: '#888888'
      },
      yaxis: {
        title: yKey,
        gridcolor: '#444444',
        backgroundcolor: '#1e293b',
        color: '#888888'
      },
      zaxis: {
        title: zKey,
        gridcolor: '#444444',
        backgroundcolor: '#1e293b',
        color: '#888888'
      },
      bgcolor: '#0f172a'
    },
    paper_bgcolor: '#0f172a',
    font: { family: 'Arial, sans-serif', color: '#ffffff' },
    margin: { l: 0, r: 0, t: 50, b: 0 }
  };

  const config = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: []
  };

  return { data: [trace], layout, config };
};

// Get chart based on type
export const getChart = (chartType, data, datasetName) => {
  const title = `${datasetName} - ${chartType.charAt(0).toUpperCase() + chartType.slice(1)}`;
  
  switch (chartType) {
    case 'line':
      return createLineChart(data, title);
    case 'bar':
      return createBarChart(data, title);
    case 'pie':
      return createPieChart(data, title);
    case 'scatter':
      return createScatterChart(data, title);
    case 'heatmap':
      return createHeatmap(data, title);
    case '3d-scatter':
      return create3DScatter(data, title);
    case '3d-surface':
      return create3DSurface(data, title);
    default:
      return createLineChart(data, title);
  }
};

// Suggest best chart type based on data
export const suggestChartType = (data) => {
  if (!data || data.length === 0) return 'line';

  const keys = Object.keys(data[0]);
  const numColumns = keys.length;

  // If 3+ numeric columns, 3D is possible
  if (numColumns >= 3) return '3d-scatter';

  // If only 2 columns (category + value), pie is good
  if (numColumns === 2) return 'pie';

  // Default
  return 'line';
};