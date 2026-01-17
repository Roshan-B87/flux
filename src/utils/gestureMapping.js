// Context-Aware Gesture System
// Gestures change meaning based on what user is doing

export const INTERACTION_MODES = {
  DASHBOARD: 'dashboard',
  CHART_FOCUS: 'chart_focus',
  CHART_EXPLORE: 'chart_explore'
};

export const GESTURE_ACTIONS = {
  // Universal gestures (work in all modes)
  CURSOR_MOVE: 'cursor_move',
  CLICK: 'click',
  PINCH_ZOOM: 'pinch_zoom',
  
  // Dashboard mode gestures
  SWITCH_DATASET: 'switch_dataset',
  RESET_VIEW: 'reset_view',
  AI_ANALYZE: 'ai_analyze',
  NEGATIVE_FEEDBACK: 'negative_feedback',
  
  // Chart mode gestures  
  CHART_2D_LINE: 'chart_2d_line',
  CHART_3D_SCATTER: 'chart_3d_scatter',
  CHART_HISTOGRAM: 'chart_histogram',
  CHART_BAR: 'chart_bar',
  CHART_PIE: 'chart_pie',
  AI_ANNOTATE: 'ai_annotate',
  HIDE_ANNOTATIONS: 'hide_annotations',
  NEXT_COLUMN: 'next_column',
  PREV_COLUMN: 'prev_column',
  CYCLE_Y_AXIS: 'cycle_y_axis'
};

// Map gestures to actions based on mode
export const GESTURE_MAP = {
  [INTERACTION_MODES.DASHBOARD]: {
    'Victory': GESTURE_ACTIONS.SWITCH_DATASET,
    'Open_Palm': GESTURE_ACTIONS.RESET_VIEW,
    'Thumbs_Up': GESTURE_ACTIONS.AI_ANALYZE,
    'Thumbs_Down': GESTURE_ACTIONS.NEGATIVE_FEEDBACK,
    'Closed_Fist': GESTURE_ACTIONS.CHART_PIE,
    'ILoveYou': GESTURE_ACTIONS.CHART_BAR,
  },
  
  [INTERACTION_MODES.CHART_FOCUS]: {
    'Closed_Fist': GESTURE_ACTIONS.CHART_2D_LINE,
    'Victory': GESTURE_ACTIONS.CHART_3D_SCATTER,
    'ILoveYou': GESTURE_ACTIONS.CHART_HISTOGRAM,
    'Thumbs_Up': GESTURE_ACTIONS.AI_ANNOTATE,
    'Thumbs_Down': GESTURE_ACTIONS.HIDE_ANNOTATIONS,
    'Open_Palm': GESTURE_ACTIONS.NEXT_COLUMN,
    'Peace_Sign': GESTURE_ACTIONS.CYCLE_Y_AXIS,
  }
};

// Gesture descriptions for UI display
export const GESTURE_DESCRIPTIONS = {
  [INTERACTION_MODES.DASHBOARD]: {
    'Victory': '✌️ Switch Dataset',
    'Open_Palm': '✋ Reset View',
    'Thumbs_Up': '👍 AI Analyze',
    'Thumbs_Down': '👎 Negative',
    'Closed_Fist': '✊ Pie Chart',
    'ILoveYou': '🤟 Bar Chart',
  },
  
  [INTERACTION_MODES.CHART_FOCUS]: {
    'Closed_Fist': '✊ 2D Line Chart',
    'Victory': '✌️ 3D Scatter',
    'ILoveYou': '🤟 Histogram',
    'Thumbs_Up': '👍 AI Insights',
    'Thumbs_Down': '👎 Hide Insights',
    'Open_Palm': '✋ Next Column',
    'Peace_Sign': '🤞 Cycle Y-Axis',
  }
};

// Detect which mode user is in
export function detectInteractionMode(cursorPos, chartElement) {
  if (!cursorPos || !chartElement) return INTERACTION_MODES.DASHBOARD;
  
  const chartRect = chartElement.getBoundingClientRect();
  const isOverChart = (
    cursorPos.x >= chartRect.left &&
    cursorPos.x <= chartRect.right &&
    cursorPos.y >= chartRect.top &&
    cursorPos.y <= chartRect.bottom
  );
  
  return isOverChart ? INTERACTION_MODES.CHART_FOCUS : INTERACTION_MODES.DASHBOARD;
}

// Get action for current gesture and mode
export function getGestureAction(gestureName, mode) {
  const modeMap = GESTURE_MAP[mode];
  if (!modeMap) return null;
  
  // Find gesture in current mode's map
  for (const [gestureKey, action] of Object.entries(modeMap)) {
    if (gestureName.includes(gestureKey)) {
      return action;
    }
  }
  
  return null;
}

// Get friendly description for gesture in current mode
export function getGestureDescription(gestureName, mode) {
  const descriptions = GESTURE_DESCRIPTIONS[mode];
  if (!descriptions) return null;
  
  for (const [gestureKey, description] of Object.entries(descriptions)) {
    if (gestureName.includes(gestureKey)) {
      return description;
    }
  }
  
  return null;
}
