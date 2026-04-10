import React, { useRef, useEffect, useState, useCallback } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { GestureEstimator } from 'fingerpose';
import { gestures, gestureEmojis } from './GestureClassifier';
import { gestureBuffer } from '../utils/gestureBuffer';

// Hand connections for drawing skeleton
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [0, 13], [13, 14], [14, 15], [15, 16],// Ring
  [0, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [5, 9], [9, 13], [13, 17],            // Palm
];

/**
 * Find the best laptop camera from the list of video input devices.
 * Prioritizes built-in/integrated cameras over external/phone cameras.
 */
function findLaptopCamera(devices) {
  const videoDevices = devices.filter(d => d.kind === 'videoinput');
  if (videoDevices.length === 0) return null;

  // Priority keywords for built-in laptop cameras (case-insensitive)
  const laptopKeywords = ['integrated', 'built-in', 'internal', 'laptop', 'webcam', 'hd camera', 'facetime', 'front camera', 'usb'];
  // Keywords that indicate a phone/external camera to AVOID
  const phoneKeywords = ['iphone', 'android', 'continuity', 'virtual', 'obs', 'snap', 'droidcam', 'iriun', 'camo'];

  // First: find a device matching laptop keywords
  for (const keyword of laptopKeywords) {
    const match = videoDevices.find(d => 
      d.label.toLowerCase().includes(keyword)
    );
    if (match) return match;
  }

  // Second: exclude phone cameras and pick first remaining
  const nonPhoneDevices = videoDevices.filter(d =>
    !phoneKeywords.some(k => d.label.toLowerCase().includes(k))
  );
  if (nonPhoneDevices.length > 0) return nonPhoneDevices[0];

  // Fallback: just return the first video device
  return videoDevices[0];
}

export default function WebcamView({ onGestureDetected, onHandStatus, onCameraStatus }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const handLandmarkerRef = useRef(null);
  const gestureEstimatorRef = useRef(null);
  const animFrameRef = useRef(null);
  const lastFrameTimeRef = useRef(0);
  const streamRef = useRef(null);
  
  const [cameraError, setCameraError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Loading hand detection model...');
  const [currentGesture, setCurrentGesture] = useState(null);
  const [confidence, setConfidence] = useState(0);
  const [videoDevices, setVideoDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [modelReady, setModelReady] = useState(false);

  // Initialize MediaPipe + Fingerpose models (only once)
  useEffect(() => {
    let cancelled = false;

    async function initModels() {
      try {
        setLoadingMessage('Loading gesture recognition...');
        gestureEstimatorRef.current = new GestureEstimator(gestures);

        setLoadingMessage('Loading hand detection AI model...');
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );

        if (cancelled) return;

        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
        });

        if (cancelled) return;
        handLandmarkerRef.current = handLandmarker;
        setModelReady(true);
        setLoadingMessage('Requesting camera access...');
      } catch (err) {
        console.error('Model initialization error:', err);
        setCameraError(`Failed to load AI model: ${err.message}`);
        setIsLoading(false);
      }
    }

    initModels();

    return () => {
      cancelled = true;
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
      }
    };
  }, []);

  // Start camera once models are ready
  useEffect(() => {
    if (!modelReady) return;
    startCamera();
  }, [modelReady]);

  /**
   * Start the camera, optionally with a specific device ID
   */
  const startCamera = useCallback(async (deviceId = null) => {
    try {
      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }

      setCameraError(null);
      setIsLoading(true);
      setLoadingMessage('Requesting camera access...');

      // Step 1: Get initial permission with a simple request
      // This triggers the browser permission dialog
      let stream;
      if (deviceId) {
        // User explicitly selected a device
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            deviceId: { exact: deviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } else {
        // First attempt: try to get the default camera
        // Using just { video: true } first to get permission, then enumerate
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        
        // Now we have permission — enumerate all devices to find the best one
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = allDevices.filter(d => d.kind === 'videoinput');
        setVideoDevices(videoInputs);

        console.log('Available cameras:', videoInputs.map(d => `${d.label} (${d.deviceId.slice(0,8)}...)`));

        // Check if the current stream is from the laptop camera
        const bestDevice = findLaptopCamera(videoInputs);
        
        if (bestDevice && videoInputs.length > 1) {
          const currentTrack = stream.getVideoTracks()[0];
          const currentDeviceId = currentTrack.getSettings().deviceId;
          
          if (currentDeviceId !== bestDevice.deviceId) {
            console.log(`Switching from "${currentTrack.label}" to laptop camera "${bestDevice.label}"`);
            // Stop the wrong camera, start the right one
            stream.getTracks().forEach(t => t.stop());
            
            stream = await navigator.mediaDevices.getUserMedia({
              video: {
                deviceId: { exact: bestDevice.deviceId },
                width: { ideal: 1280 },
                height: { ideal: 720 },
              },
              audio: false,
            });
          }
        }

        // Set the selected device ID for the dropdown
        const activeTrack = stream.getVideoTracks()[0];
        const activeDeviceId = activeTrack.getSettings().deviceId;
        setSelectedDeviceId(activeDeviceId);
        
        console.log(`✅ Using camera: "${activeTrack.label}"`);
      }

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      onCameraStatus(true);
      setIsLoading(false);
      
      // Update selected device for dropdown
      const track = stream.getVideoTracks()[0];
      if (track) {
        const settings = track.getSettings();
        setSelectedDeviceId(settings.deviceId || '');
        
        // Re-enumerate in case labels are now available
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        setVideoDevices(allDevices.filter(d => d.kind === 'videoinput'));
      }

      // Start detection loop
      detectFrame();

    } catch (err) {
      console.error('Camera initialization error:', err);
      
      let errorMessage;
      switch (err.name) {
        case 'NotAllowedError':
          errorMessage = 'Camera access was denied. Please click the camera icon in your browser\'s address bar, allow access for this site, and click "Try Again".';
          break;
        case 'NotFoundError':
          errorMessage = 'No camera found on this device. Please connect a webcam and try again.';
          break;
        case 'NotReadableError':
          errorMessage = 'Camera is already in use by another application. Please close other apps using the camera and try again.';
          break;
        case 'OverconstrainedError':
          errorMessage = 'The selected camera does not support the required settings. Trying with default settings...';
          // Retry with minimal constraints
          try {
            const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            streamRef.current = fallbackStream;
            if (videoRef.current) {
              videoRef.current.srcObject = fallbackStream;
              await videoRef.current.play();
            }
            onCameraStatus(true);
            setIsLoading(false);
            detectFrame();
            return;
          } catch (e2) {
            errorMessage = `Camera error: ${e2.message}`;
          }
          break;
        default:
          errorMessage = `Camera error: ${err.message}`;
      }
      
      setCameraError(errorMessage);
      setIsLoading(false);
      onCameraStatus(false);
    }
  }, [modelReady]);

  /**
   * Switch to a different camera
   */
  const handleCameraSwitch = useCallback((e) => {
    const newDeviceId = e.target.value;
    setSelectedDeviceId(newDeviceId);
    startCamera(newDeviceId);
  }, [startCamera]);

  const detectFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const handLandmarker = handLandmarkerRef.current;

    if (!video || !canvas || !handLandmarker || video.readyState < 2) {
      animFrameRef.current = requestAnimationFrame(detectFrame);
      return;
    }

    const now = performance.now();
    // Throttle to ~30fps
    if (now - lastFrameTimeRef.current < 33) {
      animFrameRef.current = requestAnimationFrame(detectFrame);
      return;
    }
    lastFrameTimeRef.current = now;

    // Resize canvas to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Detect hands
    let results;
    try {
      results = handLandmarker.detectForVideo(video, now);
    } catch (e) {
      animFrameRef.current = requestAnimationFrame(detectFrame);
      return;
    }

    if (results.landmarks && results.landmarks.length > 0) {
      onHandStatus(true);

      for (const landmarks of results.landmarks) {
        drawLandmarks(ctx, landmarks, canvas.width, canvas.height);
        
        // Convert MediaPipe landmarks to fingerpose format (array of [x, y, z])
        const fpLandmarks = landmarks.map(l => [
          l.x * canvas.width,
          l.y * canvas.height,
          l.z * canvas.width, // z is relative to width
        ]);

        try {
          const estimation = gestureEstimatorRef.current.estimate(fpLandmarks, 7.5);
          
          if (estimation.gestures && estimation.gestures.length > 0) {
            // Find highest confidence gesture
            const best = estimation.gestures.reduce((a, b) => 
              a.score > b.score ? a : b
            );
            
            setCurrentGesture(best.name);
            setConfidence(best.score);
            gestureBuffer.push(best.name, best.score);
            onGestureDetected(best.name, best.score);
          } else {
            setCurrentGesture(null);
            setConfidence(0);
            gestureBuffer.push(null, 0);
          }
        } catch (e) {
          // Fingerpose estimation can fail on edge cases
          gestureBuffer.push(null, 0);
        }
      }
    } else {
      onHandStatus(false);
      setCurrentGesture(null);
      setConfidence(0);
      gestureBuffer.push(null, 0);
      
      // Draw faded grid pattern when no hand
      drawIdlePattern(ctx, canvas.width, canvas.height);
    }

    animFrameRef.current = requestAnimationFrame(detectFrame);
  }, [onGestureDetected, onHandStatus]);

  function drawLandmarks(ctx, landmarks, w, h) {
    // Draw connections
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.6)';
    ctx.lineWidth = 2;
    
    for (const [start, end] of HAND_CONNECTIONS) {
      const s = landmarks[start];
      const e = landmarks[end];
      ctx.beginPath();
      ctx.moveTo(s.x * w, s.y * h);
      ctx.lineTo(e.x * w, e.y * h);
      ctx.stroke();
    }

    // Draw landmark dots
    for (let i = 0; i < landmarks.length; i++) {
      const lm = landmarks[i];
      const x = lm.x * w;
      const y = lm.y * h;

      // Outer glow
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(6, 182, 212, 0.2)';
      ctx.fill();

      // Inner dot
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, 2 * Math.PI);
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 3);
      gradient.addColorStop(0, '#06b6d4');
      gradient.addColorStop(1, '#6366f1');
      ctx.fillStyle = gradient;
      ctx.fill();
    }
  }

  function drawIdlePattern(ctx, w, h) {
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.05)';
    ctx.lineWidth = 1;
    const spacing = 40;
    for (let x = 0; x < w; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  const retryCamera = () => {
    setCameraError(null);
    setIsLoading(true);
    startCamera();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  if (cameraError) {
    return (
      <div className="webcam-container glass-panel" id="webcam-container">
        <div className="camera-denied">
          <div className="camera-denied__icon">📷</div>
          <h3 className="camera-denied__title">Camera Access Required</h3>
          <p className="camera-denied__text">{cameraError}</p>
          
          {/* Camera selector — if we have detected devices */}
          {videoDevices.length > 0 && (
            <div style={{ marginTop: 16, width: '100%', maxWidth: 300 }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                Select Camera:
              </label>
              <select
                value={selectedDeviceId}
                onChange={handleCameraSwitch}
                id="camera-select-error"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-glass)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                {videoDevices.map((d, i) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Camera ${i + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button className="camera-denied__btn" onClick={retryCamera} id="retry-camera-btn">
            🔄 Try Again
          </button>
          
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 12, maxWidth: 320, textAlign: 'center', lineHeight: 1.5 }}>
            💡 Tip: Click the 🔒 or 📷 icon in your browser's address bar → Allow camera access → Then click Try Again
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="webcam-container" id="webcam-container">
      <video ref={videoRef} playsInline muted style={{ display: isLoading ? 'none' : 'block' }} />
      <canvas ref={canvasRef} />
      
      {isLoading && (
        <div className="camera-denied">
          <div className="loading-spinner" style={{ width: 40, height: 40, borderWidth: 3 }}></div>
          <h3 className="camera-denied__title" style={{ marginTop: 16 }}>Initializing AI...</h3>
          <p className="camera-denied__text">{loadingMessage}</p>
        </div>
      )}

      {!isLoading && (
        <div className="webcam-overlay">
          <div className="webcam-overlay__top">
            <div className="webcam-badge webcam-badge--live" id="live-badge">
              <span className="status-dot"></span>
              LIVE
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {currentGesture && (
                <div className="webcam-badge" id="gesture-badge">
                  {gestureEmojis[currentGesture] || '✋'} {currentGesture}
                </div>
              )}
              {/* Camera switcher */}
              {videoDevices.length > 1 && (
                <select
                  value={selectedDeviceId}
                  onChange={handleCameraSwitch}
                  id="camera-select"
                  title="Switch camera"
                  style={{
                    padding: '5px 8px',
                    background: 'rgba(0,0,0,0.6)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: 'var(--radius-full)',
                    color: '#fff',
                    fontSize: '0.7rem',
                    cursor: 'pointer',
                    outline: 'none',
                    pointerEvents: 'auto',
                    maxWidth: 180,
                  }}
                >
                  {videoDevices.map((d, i) => (
                    <option key={d.deviceId} value={d.deviceId} style={{ background: '#1a1a2e' }}>
                      {d.label || `Camera ${i + 1}`}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
