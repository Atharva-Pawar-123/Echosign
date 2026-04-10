import React from 'react';
import { gestureEmojis, gestureColors } from './GestureClassifier';
import { speechService } from '../utils/speechService';

export default function OutputPanel({
  currentGesture,
  confidence,
  tokens,
  currentSentence,
  isProcessing,
  ttsEnabled,
  onToggleTTS,
  onClearTokens,
  handDetected,
}) {
  const confidencePercent = Math.round((confidence / 10) * 100);
  const confidenceLevel = confidencePercent >= 80 ? 'high' : confidencePercent >= 50 ? 'medium' : 'low';

  return (
    <div className="output-panel" id="output-panel">
      {/* Current Gesture */}
      <div className="gesture-card glass-panel" id="gesture-card">
        <div className="gesture-card__label-group">
          <div className="gesture-card__current-label">Detected Gesture</div>
          {currentGesture && handDetected ? (
            <div className="gesture-card__gesture-name gesture-card__gesture-name--detected"
                 style={{ color: gestureColors[currentGesture] || 'var(--text-primary)' }}>
              {gestureEmojis[currentGesture] || '✋'} {currentGesture}
            </div>
          ) : (
            <div className="gesture-card__gesture-name gesture-card__gesture-name--none">
              {handDetected ? 'Analyzing...' : '✋ Show your hand to begin'}
            </div>
          )}
        </div>
        {currentGesture && handDetected && (
          <div className="gesture-card__confidence">
            <span className={`confidence-value confidence-value--${confidenceLevel}`}>
              {confidencePercent}%
            </span>
            <div className="confidence-bar">
              <div
                className={`confidence-bar__fill confidence-bar__fill--${confidenceLevel}`}
                style={{ width: `${confidencePercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Token Buffer */}
      <div className="token-buffer glass-panel" id="token-buffer">
        <div className="token-buffer__label">Gesture Sequence</div>
        <div className="token-buffer__tokens">
          {tokens.length > 0 ? (
            tokens.map((token, i) => (
              <span key={`${token}-${i}`} className="token-chip">{token}</span>
            ))
          ) : (
            <span className="token-buffer__placeholder">
              Recognized gestures will appear here...
            </span>
          )}
        </div>
      </div>

      {/* Live Sentence Output */}
      <div className="output-section glass-panel" id="sentence-output">
        <div className="output-section__label">
          {isProcessing && <span className="loading-spinner"></span>}
          <span>✨ AI Translation</span>
        </div>
        <div className={`output-section__sentence ${
          isProcessing ? 'output-section__sentence--loading' : 
          !currentSentence ? 'output-section__sentence--empty' : ''
        }`}>
          {isProcessing 
            ? 'Translating gesture sequence...' 
            : currentSentence || 'Perform gestures to generate sentences...'}
        </div>
        <div className="tts-controls">
          <button 
            className={`tts-btn ${ttsEnabled ? 'tts-btn--active' : ''}`}
            onClick={onToggleTTS}
            id="tts-toggle-btn"
          >
            {ttsEnabled ? '🔊' : '🔇'} {ttsEnabled ? 'TTS On' : 'TTS Off'}
          </button>
          {currentSentence && (
            <button 
              className="tts-btn"
              onClick={() => speechService.speak(currentSentence)}
              id="speak-btn"
            >
              ▶ Speak
            </button>
          )}
          <button className="clear-btn" onClick={onClearTokens} id="clear-btn">
            🗑 Clear
          </button>
        </div>
      </div>
    </div>
  );
}
