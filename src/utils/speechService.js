/**
 * Speech Service — Web Speech API wrapper for text-to-speech
 */

class SpeechService {
  constructor() {
    this.synth = window.speechSynthesis;
    this.queue = [];
    this.isSpeaking = false;
    this.enabled = true;
    this.voice = null;
    this.rate = 1.0;
    this.pitch = 1.0;
    this._loadVoices();
  }

  _loadVoices() {
    const setVoice = () => {
      const voices = this.synth.getVoices();
      // Prefer a natural English voice
      this.voice = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en')) ||
                   voices.find(v => v.lang.startsWith('en-US')) ||
                   voices.find(v => v.lang.startsWith('en')) ||
                   voices[0];
    };

    setVoice();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = setVoice;
    }
  }

  /**
   * Speak a sentence
   */
  speak(text) {
    if (!this.enabled || !text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = this.voice;
    utterance.rate = this.rate;
    utterance.pitch = this.pitch;
    utterance.volume = 1.0;

    utterance.onstart = () => { this.isSpeaking = true; };
    utterance.onend = () => {
      this.isSpeaking = false;
      this._processQueue();
    };
    utterance.onerror = () => {
      this.isSpeaking = false;
      this._processQueue();
    };

    if (this.isSpeaking) {
      this.queue.push(text);
    } else {
      this.synth.speak(utterance);
    }
  }

  _processQueue() {
    if (this.queue.length > 0) {
      const next = this.queue.shift();
      this.speak(next);
    }
  }

  /**
   * Stop speaking and clear queue
   */
  stop() {
    this.synth.cancel();
    this.queue = [];
    this.isSpeaking = false;
  }

  /**
   * Toggle TTS enabled
   */
  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stop();
    return this.enabled;
  }

  /**
   * Check if TTS is available
   */
  isAvailable() {
    return 'speechSynthesis' in window;
  }
}

export const speechService = new SpeechService();
export default SpeechService;
