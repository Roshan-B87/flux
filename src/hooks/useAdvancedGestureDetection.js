import { useEffect, useRef, useState } from 'react';
import {
  GestureRecognizer,
  FilesetResolver,
  DrawingUtils
} from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3';

const useAdvancedGestureDetection = (videoRef, canvasRef) => {
  const [gestureDetected, setGestureDetected] = useState('Loading...');
  const [isLoading, setIsLoading] = useState(true);
  const [isPinching, setIsPinching] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [cursorPos, setCursorPos] = useState(null);

  
  const gestureRecognizerRef = useRef(null);
  const webcamRunningRef = useRef(false);
  const lastVideoTimeRef = useRef(-1);
  
  // Advanced gesture tracking refs (no re-render)
  const prevPinchDist = useRef(0);
  const prevIndexAngle = useRef(180);
  const smoothedCursor = useRef({ x: 0, y: 0 });
  const cursorElementRef = useRef(null);
  const lastClickTime = useRef(0);
  const hoveredElementRef = useRef(null);


  // Helper: Calculate distance between two landmarks
  const distance = (p1, p2) => {
    return Math.hypot(p1.x - p2.x, p1.y - p2.y);
  };

  // Helper: Calculate angle at index finger joint (for click detection)
  const getIndexFingerAngle = (landmarks) => {
    if (!landmarks || landmarks.length < 9) return 180;
    
    const mcp = landmarks[5];  // Base of index
    const pip = landmarks[6];  // Middle joint
    const tip = landmarks[8];  // Fingertip

    const v1 = { x: mcp.x - pip.x, y: mcp.y - pip.y };
    const v2 = { x: tip.x - pip.x, y: tip.y - pip.y };

    const dot = v1.x * v2.x + v1.y * v2.y;
    const mag = Math.sqrt(v1.x ** 2 + v1.y ** 2) * Math.sqrt(v2.x ** 2 + v2.y ** 2);
    
    if (mag === 0) return 180;
    
    return Math.acos(Math.max(-1, Math.min(1, dot / mag))) * (180 / Math.PI);
  };

  // Helper: Simulate click at cursor position
  const simulateClick = (x, y) => {
    const now = Date.now();
    // Debounce clicks (prevent multiple rapid clicks)
    if (now - lastClickTime.current < 500) return;
    lastClickTime.current = now;

    // Get element at cursor position
    const elementAtPoint = document.elementFromPoint(x, y);
    
    if (elementAtPoint) {
      console.log('🖱️ Clicking element:', elementAtPoint);
      
      // Check if it's a button or clickable element
      if (elementAtPoint.tagName === 'BUTTON' || 
          elementAtPoint.tagName === 'A' ||
          elementAtPoint.onclick ||
          elementAtPoint.classList.contains('clickable')) {
        
        // Trigger click event
        elementAtPoint.click();
        
        // Visual feedback
        elementAtPoint.style.transform = 'scale(0.95)';
        setTimeout(() => {
          elementAtPoint.style.transform = '';
        }, 150);
      } else {
        // Try to click parent if it's clickable
        let parent = elementAtPoint.parentElement;
        let depth = 0;
        while (parent && depth < 5) {
          if (parent.tagName === 'BUTTON' || 
              parent.tagName === 'A' ||
              parent.onclick ||
              parent.classList.contains('clickable')) {
            parent.click();
            parent.style.transform = 'scale(0.95)';
            setTimeout(() => {
              parent.style.transform = '';
            }, 150);
            break;
          }
          parent = parent.parentElement;
          depth++;
        }
      }
    }
  };

    /*
    
    //hover logic
  const  getTheValueOfHover = (x,y) => {
    const el = document.elementFromPoint(x, y);
    if(!el) return null;

    if(el instanceof HTMLElement) {
      return el;
    }

  };
  */

  // Create cursor element dynamically
  useEffect(() => {
    const cursor = document.createElement('div');
    cursor.id = 'flux-cursor';
    cursor.style.cssText = `
      position: fixed;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 3px solid white;
      pointer-events: none;
      z-index: 9999;
      transform: translate(-50%, -50%);
      transition: background-color 0.2s, box-shadow 0.2s, transform 0.1s;
      display: none;
      box-shadow: 0 0 20px rgba(0, 255, 255, 0.8);
      background-color: rgba(6, 182, 212, 0.5);
    `;
    document.body.appendChild(cursor);
    cursorElementRef.current = cursor;

    return () => {
      if (cursorElementRef.current && document.body.contains(cursorElementRef.current)) {
        document.body.removeChild(cursorElementRef.current);
      }
    };
  }, []);

  // Initialize GestureRecognizer
  useEffect(() => {
    const initializeGestureRecognizer = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm'
        );

        const recognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
            delegate: 'GPU'
          },
          runningMode: 'VIDEO',
          numHands: 1
        });

        gestureRecognizerRef.current = recognizer;
        setIsLoading(false);

        // Start webcam
        startWebcam();
      } catch (error) {
        console.error('Error initializing GestureRecognizer:', error);
        setGestureDetected('Error: Failed to load gesture recognizer');
        setIsLoading(false);
      }
    };

    initializeGestureRecognizer();

    return () => {
      if (webcamRunningRef.current && videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startWebcam = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setGestureDetected('Webcam not supported');
      return;
    }

    try {
      const constraints = { 
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        webcamRunningRef.current = true;

        videoRef.current.addEventListener('loadeddata', () => {
          predictWebcam();
        });

        setTimeout(() => {
          predictWebcam();
        }, 500);
      }
    } catch (error) {
      console.error('Error accessing webcam:', error);
      setGestureDetected('Webcam permission denied');
    }
  };

  const predictWebcam = () => {
    if (!gestureRecognizerRef.current || !webcamRunningRef.current) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;

    const canvasCtx = canvas.getContext('2d');
    const recognizer = gestureRecognizerRef.current;

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    let nowInMs = Date.now();

    // Only process if video time has changed
    if (video.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = video.currentTime;

      try {
        // Recognize gestures
        const results = recognizer.recognizeForVideo(video, nowInMs);

        // Clear and redraw canvas
        canvasCtx.save();
        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

        const drawingUtils = new DrawingUtils(canvasCtx);

        // Process landmarks for advanced gestures
        if (results.landmarks && results.landmarks[0]) {
          const landmarks = results.landmarks[0];

          // Draw hand landmarks
          drawingUtils.drawConnectors(
            landmarks,
            GestureRecognizer.HAND_CONNECTIONS,
            {
              color: '#3b82f6',
              lineWidth: 2
            }
          );
          drawingUtils.drawLandmarks(landmarks, {
            color: '#ef4444',
            lineWidth: 1,
            radius: 3
          });

          // === ADVANCED GESTURE DETECTION ===
          
          // 1. SMOOTH CURSOR TRACKING (MIRRORED - LEFT GOES LEFT, RIGHT GOES RIGHT)
          const indexTip = landmarks[8];
          const thumbTip = landmarks[4];

          // FLIP HORIZONTALLY (mirror the webcam)
          // Original: 0 = left, 1 = right
          // Flipped: 1 = left, 0 = right
          const screenX = (1 - indexTip.x) * window.innerWidth;  // MIRRORED!
          const screenY = indexTip.y * window.innerHeight;

          // Exponential smoothing for fluid motion
          smoothedCursor.current.x = smoothedCursor.current.x * 0.7 + screenX * 0.3;
          smoothedCursor.current.y = smoothedCursor.current.y * 0.7 + screenY * 0.3;

          const finalX = Math.round(smoothedCursor.current.x);
          const finalY = Math.round(smoothedCursor.current.y);

          setCursorPos({ x: finalX, y: finalY });



          // Update cursor element
          if (cursorElementRef.current) {
            cursorElementRef.current.style.display = 'block';
            cursorElementRef.current.style.left = `${finalX}px`;
            cursorElementRef.current.style.top = `${finalY}px`;
          }
          

         /* // Hover detection

          const hoveredElement = getTheValueOfHover(finalX, finalY);
          if(hoveredElement && hoveredElement !== hoveredElementRef.current) {
            // New element hovered
            if(hoveredElementRef.current) {
              // Reset previous
              hoveredElementRef.current.style.outline = '';
            }
            hoveredElement.style.outline = '2px solid #3b82f6';
            hoveredElementRef.current = hoveredElement;
          } else if(!hoveredElement) {
            // No element hovered
            if(hoveredElementRef.current) {
              hoveredElementRef.current.style.outline = '';
              hoveredElementRef.current = null;
            }
          }
            */
          // 2. PINCH TO ZOOM DETECTION
          const pinchDist = distance(indexTip, thumbTip);
          const PINCH_THRESHOLD = 0.06;

          if (pinchDist < PINCH_THRESHOLD && prevPinchDist.current >= PINCH_THRESHOLD) {
            // Pinch started
            setIsPinching(true);
            if (cursorElementRef.current) {
              cursorElementRef.current.style.backgroundColor = 'rgba(245, 158, 11, 0.7)'; // Orange
              cursorElementRef.current.style.transform = 'translate(-50%, -50%) scale(1.3)';
            }
          } else if (pinchDist >= PINCH_THRESHOLD && prevPinchDist.current < PINCH_THRESHOLD) {
            // Pinch released
            setIsPinching(false);
            if (cursorElementRef.current) {
              cursorElementRef.current.style.backgroundColor = 'rgba(6, 182, 212, 0.5)'; // Cyan
              cursorElementRef.current.style.transform = 'translate(-50%, -50%) scale(1)';
            }
          }
          prevPinchDist.current = pinchDist;

          // 3. CLICK DETECTION (Bend Index Finger) - NOW ACTUALLY CLICKS!
          const currentAngle = getIndexFingerAngle(landmarks);
          const BEND_THRESHOLD = 120;

          if (currentAngle < BEND_THRESHOLD && prevIndexAngle.current >= BEND_THRESHOLD) {
            // Finger just bent → CLICK!
            setIsClicking(true);
            
            // Visual feedback
            if (cursorElementRef.current) {
              cursorElementRef.current.style.backgroundColor = 'rgba(239, 68, 68, 0.8)'; // Red
              cursorElementRef.current.style.transform = 'translate(-50%, -50%) scale(0.8)';
            }
            
            // SIMULATE ACTUAL CLICK AT CURSOR POSITION
            simulateClick(finalX, finalY);
            
            setTimeout(() => {
              setIsClicking(false);
              if (cursorElementRef.current) {
                cursorElementRef.current.style.backgroundColor = 'rgba(6, 182, 212, 0.5)'; // Cyan
                cursorElementRef.current.style.transform = 'translate(-50%, -50%) scale(1)';
              }
            }, 300);
          }
          prevIndexAngle.current = currentAngle;

        } else {
          // No hand detected
          if (cursorElementRef.current) {
            cursorElementRef.current.style.display = 'none';
          }
          setCursorPos(null);
          setIsPinching(false);
        }

        canvasCtx.restore();

        // Display detected gesture from MediaPipe
        if (results.gestures && results.gestures.length > 0) {
          const gesture = results.gestures[0][0];
          const categoryName = gesture.categoryName;
          const categoryScore = parseFloat(gesture.score * 100).toFixed(2);
          const handedness = results.handednesses[0][0].displayName;

          // Enhance gesture name with advanced detection
          let enhancedGesture = `${categoryName} (${categoryScore}%) - ${handedness}`;
          
          if (isPinching) {
            enhancedGesture = `🤏 Pinching - ${enhancedGesture}`;
          }
          if (isClicking) {
            enhancedGesture = `🖱️ Clicking - ${enhancedGesture}`;
          }

          setGestureDetected(enhancedGesture);
        } else {
          setGestureDetected('No gesture detected');
        }

      } catch (error) {
        console.error('Prediction error:', error);
      }
    }

    // Continue prediction loop
    if (webcamRunningRef.current) {
      window.requestAnimationFrame(predictWebcam);
    }
  };

  return {
    gestureDetected,
    isLoading,
    isPinching,
    isClicking,
    cursorPos
  };
};

export default useAdvancedGestureDetection;
