import React, { useRef, useEffect } from 'react';

export default function ConversationHistory({ history }) {
  const listRef = useRef(null);

  // Auto-scroll to bottom on new entries
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [history]);

  const formatTime = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="conversation-history" ref={listRef} id="conversation-history">
      <div className="conversation-history__label">
        💬 Conversation History ({history.length})
      </div>
      
      {history.length > 0 ? (
        <div className="conversation-list">
          {history.map((item, i) => (
            <div key={i} className="conversation-item" id={`conversation-item-${i}`}>
              <div className="conversation-item__time">{formatTime(item.timestamp)}</div>
              <div className="conversation-item__text">
                {item.sentence}
                {item.fallback && (
                  <span style={{ 
                    fontSize: '0.7rem', 
                    color: 'var(--accent-amber)', 
                    marginLeft: 8 
                  }}>
                    (offline mode)
                  </span>
                )}
              </div>
              <div className="conversation-item__tokens">
                {item.tokens.map((t, j) => (
                  <span key={j} className="conversation-item__token">{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="conversation-empty">
          <div className="conversation-empty__icon">💭</div>
          <p className="conversation-empty__text">
            Your conversation will appear here.<br />
            Start signing to begin!
          </p>
        </div>
      )}
    </div>
  );
}
