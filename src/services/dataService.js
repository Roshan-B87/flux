// Data Service - Handles data parsing, analysis, and utilities

export const parseCSV = (csvText) => {
  try {
    const lines = csvText.split('\n').filter(line => line.trim());
    if (lines.length < 2) throw new Error('CSV must have header and at least one data row');

    const headers = lines[0].split(',').map(h => h.trim());
    
    const data = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      const obj = {};
      
      headers.forEach((header, index) => {
        const value = values[index];
        // Try to parse as number
        obj[header] = isNaN(value) || value === '' ? value : parseFloat(value);
      });
      
      return obj;
    }).filter(obj => Object.values(obj).some(val => val !== ''));

    if (data.length === 0) throw new Error('No valid data rows found');

    return data;
  } catch (error) {
    throw new Error(`CSV Parse Error: ${error.message}`);
  }
};

export const getDataStatistics = (data, column) => {
  if (!data || data.length === 0) return null;

  const values = data.map(d => d[column]).filter(v => typeof v === 'number');
  
  if (values.length === 0) return null;

  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const avg = sum / values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const median = sorted[Math.floor(sorted.length / 2)];

  return {
    min,
    max,
    avg: parseFloat(avg.toFixed(2)),
    median,
    sum: parseFloat(sum.toFixed(2)),
    count: values.length
  };
};

export const detectAnomalies = (data, column) => {
  if (!data || data.length === 0) return [];

  const values = data.map(d => d[column]).filter(v => typeof v === 'number');
  const stats = getDataStatistics(data, column);

  if (!stats) return [];

  // Detect values outside 2 standard deviations
  const variance = values.reduce((sum, val) => sum + Math.pow(val - stats.avg, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const threshold = 2;

  const anomalies = data
    .map((d, i) => ({
      index: i,
      row: d,
      value: d[column],
      zscore: Math.abs((d[column] - stats.avg) / stdDev)
    }))
    .filter(a => a.zscore > threshold);

  return anomalies;
};

export const getDataInsight = (data, datasetName) => {
  if (!data || data.length === 0) return 'No data available';

  const keys = Object.keys(data[0]);
  const numRows = data.length;
  const numColumns = keys.length;

  let insight = `Dataset: ${datasetName} | Rows: ${numRows} | Columns: ${numColumns}\n\n`;

  // Get numeric columns
  const numericColumns = keys.filter(key => 
    typeof data[0][key] === 'number' || !isNaN(data[0][key])
  );

  if (numericColumns.length > 0) {
    const firstNumColumn = numericColumns[0];
    const stats = getDataStatistics(data, firstNumColumn);
    
    if (stats) {
      insight += `Column: ${firstNumColumn}\n`;
      insight += `Range: ${stats.min} - ${stats.max}\n`;
      insight += `Average: ${stats.avg}\n`;
      insight += `Median: ${stats.median}`;
    }
  }

  return insight;
};

export const validateData = (data) => {
  if (!Array.isArray(data)) return { valid: false, error: 'Data must be an array' };
  if (data.length === 0) return { valid: false, error: 'Data is empty' };
  if (typeof data[0] !== 'object') return { valid: false, error: 'Data rows must be objects' };

  return { valid: true };
};

export const filterData = (data, column, value) => {
  return data.filter(d => d[column] === value);
};

export const sortData = (data, column, ascending = true) => {
  return [...data].sort((a, b) => {
    if (ascending) return a[column] > b[column] ? 1 : -1;
    return a[column] < b[column] ? 1 : -1;
  });
};

export const aggregateData = (data, groupBy, aggregate) => {
  const grouped = {};

  data.forEach(row => {
    const key = row[groupBy];
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(row);
  });

  return Object.entries(grouped).map(([key, group]) => ({
    [groupBy]: key,
    count: group.length,
    total: group.reduce((sum, row) => sum + (row[aggregate] || 0), 0)
  }));
};