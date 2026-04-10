/**
 * Sentence Builder — Accumulates gesture tokens and calls Gemini API
 * 
 * Collects tokens from the gesture buffer and triggers translation
 * after a configurable pause.
 */

const PAUSE_DURATION = 2500; // 2.5s of no new tokens triggers translation

class SentenceBuilder {
  constructor() {
    this.tokens = [];
    this.pauseTimer = null;
    this.isProcessing = false;
    this.listeners = {
      sentence: [],
      tokensUpdate: [],
      processing: [],
      error: [],
    };
  }

  /**
   * Add a gesture token
   */
  addToken(token) {
    this.tokens.push(token);
    this._notifyTokensUpdate([...this.tokens]);

    // Reset pause timer
    if (this.pauseTimer) clearTimeout(this.pauseTimer);
    this.pauseTimer = setTimeout(() => this._translate(), PAUSE_DURATION);
  }

  /**
   * Get current tokens
   */
  getTokens() {
    return [...this.tokens];
  }

  /**
   * Manually trigger translation
   */
  async forceTranslate() {
    if (this.pauseTimer) clearTimeout(this.pauseTimer);
    await this._translate();
  }

  /**
   * Call the translate API
   */
  async _translate() {
    if (this.tokens.length === 0 || this.isProcessing) return;

    const tokensToTranslate = [...this.tokens];
    this.tokens = [];
    this._notifyTokensUpdate([]);
    this.isProcessing = true;
    this._notify('processing', true);

    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokens: tokensToTranslate }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      
      this._notify('sentence', {
        sentence: data.sentence,
        tokens: tokensToTranslate,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Translation error:', error);
      // Fallback: just join tokens
      const fallback = tokensToTranslate.join(' ').toLowerCase();
      const capitalized = fallback.charAt(0).toUpperCase() + fallback.slice(1) + '.';
      
      this._notify('sentence', {
        sentence: capitalized,
        tokens: tokensToTranslate,
        timestamp: new Date().toISOString(),
        fallback: true,
      });
      
      this._notify('error', error.message);
    } finally {
      this.isProcessing = false;
      this._notify('processing', false);
    }
  }

  /**
   * Register event listeners
   */
  on(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event].push(callback);
    }
    return () => {
      this.listeners[event] = this.listeners[event].filter(l => l !== callback);
    };
  }

  _notify(event, data) {
    if (this.listeners[event]) {
      for (const listener of this.listeners[event]) {
        listener(data);
      }
    }
  }

  _notifyTokensUpdate(tokens) {
    this._notify('tokensUpdate', tokens);
  }

  /**
   * Clear all tokens and cancel pending translation
   */
  clear() {
    this.tokens = [];
    if (this.pauseTimer) clearTimeout(this.pauseTimer);
    this._notifyTokensUpdate([]);
  }
}

export const sentenceBuilder = new SentenceBuilder();
export default SentenceBuilder;
