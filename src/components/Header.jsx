import React from 'react';

export default function Header({ cameraActive, handDetected, isProcessing }) {
  return (
    <header className="header" id="header">
      <div className="header__brand">
        <div className="header__logo" id="header-logo">
          🤟
        </div>
        <div>
          <h1 className="header__title gradient-text">EchoSign</h1>
          <p className="header__subtitle">AI Sign Language Interpreter</p>
        </div>
      </div>
      <div className="header__status">
        <div className={`status-pill ${cameraActive ? 'status-pill--active' : 'status-pill--error'}`} id="status-camera">
          <span className="status-dot"></span>
          <span>{cameraActive ? 'Camera Active' : 'Camera Off'}</span>
        </div>
        <div className={`status-pill ${handDetected ? 'status-pill--active' : 'status-pill--warning'}`} id="status-hand">
          <span className="status-dot"></span>
          <span>{handDetected ? 'Hand Detected' : 'No Hand'}</span>
        </div>
        {isProcessing && (
          <div className="status-pill status-pill--active" id="status-ai">
            <span className="loading-spinner"></span>
            <span>AI Processing</span>
          </div>
        )}
      </div>
    </header>
  );
}
