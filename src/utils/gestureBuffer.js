/**
 * Gesture Buffer — Sliding window smoothing for stable gesture detection
 * 
 * Uses majority voting over a configurable window of frames.
 * Debounces rapid changes and only emits when gesture is stable.
 */

const BUFFER_SIZE = 12;           // ~0.4s at 30fps
const STABLE_THRESHOLD = 6;       // Need 6/12 frames to confirm
const DEBOUNCE_MS = 800;          // Min time between new token emissions
const HOLD_DURATION_MS = 1200;    // Hold gesture for 1.2s to repeat token

class GestureBuffer {
  constructor() {
    this.buffer = [];
    this.lastEmittedGesture = null;
    this.lastEmitTime = 0;
    this.holdStartTime = 0;
    this.listeners = [];
  }

  /**
   * Add a detected gesture to the buffer
   * @param {string|null} gesture - gesture name or null if no gesture
   * @param {number} confidence - confidence score 0-10
   */
  push(gesture, confidence) {
    this.buffer.push({ gesture, confidence, time: Date.now() });
    
    // Keep only last BUFFER_SIZE entries
    if (this.buffer.length > BUFFER_SIZE) {
      this.buffer.shift();
    }

    this._evaluate();
  }

  /**
   * Evaluate the buffer and determine stable gesture
   */
  _evaluate() {
    if (this.buffer.length < 3) return;

    // Count gesture occurrences
    const counts = {};
    let maxGesture = null;
    let maxCount = 0;
    let totalConfidence = 0;

    for (const entry of this.buffer) {
      if (entry.gesture) {
        counts[entry.gesture] = (counts[entry.gesture] || 0) + 1;
        if (counts[entry.gesture] > maxCount) {
          maxCount = counts[entry.gesture];
          maxGesture = entry.gesture;
        }
        if (entry.gesture === maxGesture) {
          totalConfidence += entry.confidence;
        }
      }
    }

    // Check if dominant gesture meets threshold
    if (maxCount >= STABLE_THRESHOLD && maxGesture) {
      const avgConfidence = totalConfidence / maxCount;
      const now = Date.now();

      // New gesture detected
      if (maxGesture !== this.lastEmittedGesture) {
        if (now - this.lastEmitTime >= DEBOUNCE_MS) {
          this.lastEmittedGesture = maxGesture;
          this.lastEmitTime = now;
          this.holdStartTime = now;
          this._notify(maxGesture, avgConfidence);
        }
      } else {
        // Same gesture being held — allow repeat after hold duration
        if (now - this.lastEmitTime >= HOLD_DURATION_MS) {
          this.lastEmitTime = now;
          this._notify(maxGesture, avgConfidence);
        }
      }

      return { gesture: maxGesture, confidence: avgConfidence, stable: true };
    }

    return { gesture: maxGesture, confidence: 0, stable: false };
  }

  /**
   * Get current stable gesture without emitting
   */
  getCurrentGesture() {
    if (this.buffer.length < 3) return { gesture: null, confidence: 0 };

    const counts = {};
    let maxGesture = null;
    let maxCount = 0;
    let totalConfidence = 0;

    for (const entry of this.buffer) {
      if (entry.gesture) {
        counts[entry.gesture] = (counts[entry.gesture] || 0) + 1;
        if (counts[entry.gesture] > maxCount) {
          maxCount = counts[entry.gesture];
          maxGesture = entry.gesture;
          totalConfidence += entry.confidence;
        }
      }
    }

    return {
      gesture: maxGesture,
      confidence: maxCount > 0 ? totalConfidence / maxCount : 0,
      stable: maxCount >= STABLE_THRESHOLD,
    };
  }

  /**
   * Register a callback for when a stable gesture is emitted as a token
   */
  onToken(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  _notify(gesture, confidence) {
    for (const listener of this.listeners) {
      listener(gesture, confidence);
    }
  }

  /**
   * Clear the buffer
   */
  clear() {
    this.buffer = [];
    this.lastEmittedGesture = null;
    this.lastEmitTime = 0;
  }
}

// Singleton instance
export const gestureBuffer = new GestureBuffer();
export default GestureBuffer;
