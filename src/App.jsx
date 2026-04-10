import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import WebcamView from './components/WebcamView';
import OutputPanel from './components/OutputPanel';
import ConversationHistory from './components/ConversationHistory';
import { gestureBuffer } from './utils/gestureBuffer';
import { sentenceBuilder } from './utils/sentenceBuilder';
import { speechService } from './utils/speechService';

export default function App() {
  const [cameraActive, setCameraActive] = useState(false);
  const [handDetected, setHandDetected] = useState(false);
  const [currentGesture, setCurrentGesture] = useState(null);
  const [confidence, setConfidence] = useState(0);
  const [tokens, setTokens] = useState([]);
  const [currentSentence, setCurrentSentence] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [history, setHistory] = useState([]);

  // Connect gesture buffer → sentence builder
  useEffect(() => {
    const unsubToken = gestureBuffer.onToken((gesture, conf) => {
      sentenceBuilder.addToken(gesture);
    });

    const unsubTokensUpdate = sentenceBuilder.on('tokensUpdate', (newTokens) => {
      setTokens(newTokens);
    });

    const unsubSentence = sentenceBuilder.on('sentence', (data) => {
      setCurrentSentence(data.sentence);
      setHistory(prev => [...prev, data]);

      // Auto-speak
      if (ttsEnabled) {
        speechService.speak(data.sentence);
      }
    });

    const unsubProcessing = sentenceBuilder.on('processing', (processing) => {
      setIsProcessing(processing);
    });

    return () => {
      unsubToken();
      unsubTokensUpdate();
      unsubSentence();
      unsubProcessing();
    };
  }, [ttsEnabled]);

  const handleGestureDetected = useCallback((gesture, conf) => {
    setCurrentGesture(gesture);
    setConfidence(conf);
  }, []);

  const handleHandStatus = useCallback((detected) => {
    setHandDetected(detected);
    if (!detected) {
      setCurrentGesture(null);
      setConfidence(0);
    }
  }, []);

  const handleCameraStatus = useCallback((active) => {
    setCameraActive(active);
  }, []);

  const handleToggleTTS = useCallback(() => {
    const newState = speechService.toggle();
    setTtsEnabled(newState);
  }, []);

  const handleClearTokens = useCallback(() => {
    sentenceBuilder.clear();
    gestureBuffer.clear();
    setTokens([]);
    setCurrentSentence('');
  }, []);

  return (
    <>
      <Header 
        cameraActive={cameraActive}
        handDetected={handDetected}
        isProcessing={isProcessing}
      />
      <main className="app-layout" id="app-layout">
        <div className="webcam-panel">
          <WebcamView
            onGestureDetected={handleGestureDetected}
            onHandStatus={handleHandStatus}
            onCameraStatus={handleCameraStatus}
          />
          {/* Gesture reference guide */}
          <div className="glass-panel" style={{ padding: '12px 20px' }}>
            <div style={{ 
              fontSize: '0.7rem', 
              textTransform: 'uppercase', 
              letterSpacing: '0.08em', 
              color: 'var(--text-muted)', 
              marginBottom: 8 
            }}>
              Supported Gestures
            </div>
            <div style={{ 
              display: 'flex', 
              flexWrap: 'wrap', 
              gap: 8 
            }}>
              {[
                { name: 'HELLO', emoji: '👋', hint: 'Open hand' },
                { name: 'YES', emoji: '👍', hint: 'Thumbs up' },
                { name: 'NO', emoji: '👎', hint: 'Thumbs down' },
                { name: 'THANK YOU', emoji: '✌️', hint: 'Peace sign' },
                { name: 'PLEASE', emoji: '☝️', hint: 'Point up' },
                { name: 'SORRY', emoji: '✊', hint: 'Fist' },
                { name: 'I LOVE YOU', emoji: '🤟', hint: 'ILY sign' },
                { name: 'HELP', emoji: '🤚', hint: 'Flat hand right' },
              ].map(g => (
                <div key={g.name} style={{
                  padding: '4px 10px',
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.75rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  cursor: 'default',
                }} title={g.hint}>
                  <span>{g.emoji}</span>
                  <span>{g.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', overflow: 'hidden' }}>
          <OutputPanel
            currentGesture={currentGesture}
            confidence={confidence}
            tokens={tokens}
            currentSentence={currentSentence}
            isProcessing={isProcessing}
            ttsEnabled={ttsEnabled}
            onToggleTTS={handleToggleTTS}
            onClearTokens={handleClearTokens}
            handDetected={handDetected}
          />
          <div className="glass-panel" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <ConversationHistory history={history} />
          </div>
        </div>
      </main>
    </>
  );
}
