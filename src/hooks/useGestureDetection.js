import { useEffect, useRef, useState } from 'react';
import {
  GestureRecognizer,
  FilesetResolver,
  DrawingUtils
} from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3';

const useGestureDetection = (videoRef, canvasRef) => {
  const [gestureDetected, setGestureDetected] = useState('Loading...');
  const [isLoading, setIsLoading] = useState(true);
  const gestureRecognizerRef = useRef(null);
  const webcamRunningRef = useRef(false);
  const lastVideoTimeRef = useRef(-1);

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
          runningMode: 'VIDEO'
        });

        gestureRecognizerRef.current = recognizer;
        setIsLoading(false);

        // Start webcam
        startWebcam();
      } catch (error) {
        console.error('Error initializing GestureRecognizer:', error);
        setGestureDetected('Error: Failed to load gesture recognizer');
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
      const constraints = { video: true };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        webcamRunningRef.current = true;

        videoRef.current.addEventListener('loadeddata', () => {
          predictWebcam();
        });

        // Start prediction immediately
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

      // Recognize gestures
      const results = recognizer.recognizeForVideo(video, nowInMs);

      // Clear and redraw canvas
      canvasCtx.save();
      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

      const drawingUtils = new DrawingUtils(canvasCtx);

      // Draw hand landmarks
      if (results.landmarks) {
        for (const landmarks of results.landmarks) {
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
            radius: 2
          });
        }
      }

      canvasCtx.restore();

      // Display detected gesture
      if (results.gestures && results.gestures.length > 0) {
        const gesture = results.gestures[0][0];
        const categoryName = gesture.categoryName;
        const categoryScore = parseFloat(gesture.score * 100).toFixed(2);
        const handedness = results.handednesses[0][0].displayName;

        setGestureDetected(`${categoryName} (${categoryScore}%) - ${handedness}`);
      } else {
        setGestureDetected('No gesture detected');
      }
    }

    // Continue prediction loop
    if (webcamRunningRef.current) {
      window.requestAnimationFrame(predictWebcam);
    }
  };

  return {
    gestureDetected,
    isLoading
  };
};

export default useGestureDetection;