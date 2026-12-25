/**
 * EKAGRA SADHANA — Synthesized Audio Feedback & Sacred Om Sound Engine
 * Uses the Web Audio API to produce rich harmonic chime/bell sounds and a continuous 136.1 Hz ॐ Om drone.
 */

class OmSoundEngine {
  constructor() {
    this.audioCtx = null;
    this.isPlaying = false;
    this.currentMode = 'drone'; // 'drone' | 'pulse' | 'bowl'
    this.volume = 0.65;
    this.nodes = [];
    this.masterGain = null;
    this.lfo = null;
    this.lfoGain = null;
  }

  getContext() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /**
   * Starts the sacred 136.1 Hz ॐ Om acoustic synthesizer
   */
  start(mode = null) {
    if (mode) this.currentMode = mode;
    if (this.isPlaying) return;

    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      this.nodes = [];

      // Master output gain with smooth exponential ramp
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.001, now);
      this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.01, this.volume * 0.8), now + 1.8);
      this.masterGain.connect(ctx.destination);

      // Warm Vocal Formant Filter (A-U-M resonant throat acoustics)
      const formantFilter = ctx.createBiquadFilter();
      formantFilter.type = 'bandpass';
      formantFilter.frequency.setValueAtTime(432, now); // 432 Hz warm resonant frequency
      formantFilter.Q.setValueAtTime(2.2, now);

      const lowpassFilter = ctx.createBiquadFilter();
      lowpassFilter.type = 'lowpass';
      lowpassFilter.frequency.setValueAtTime(950, now); // Softens high harmonics for a soothing deep chant
      formantFilter.connect(lowpassFilter);
      lowpassFilter.connect(this.masterGain);

      // Base Frequency: 136.1 Hz (Cosmic frequency of OM / Sadja root in Vedic tuning)
      const baseFreq = 136.1;

      // Harmonic structure: Fundamental + Warm sub-bass + Gentle overtones
      const harmonicProfile = [
        { freqRatio: 0.5, gainVal: 0.45, type: 'sine' },    // 68.05 Hz Sub-bass grounding drone
        { freqRatio: 1.0, gainVal: 0.50, type: 'sine' },    // 136.1 Hz Fundamental Cosmic Root
        { freqRatio: 2.0, gainVal: 0.22, type: 'sine' },    // 272.2 Hz Octave overtone
        { freqRatio: 3.0, gainVal: 0.12, type: 'triangle' },// 408.3 Hz Fifth harmonic
        { freqRatio: 4.0, gainVal: 0.05, type: 'sine' }     // 544.4 Hz Subtle singing bowl shimmer
      ];

      harmonicProfile.forEach(h => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = h.type;
        osc.frequency.setValueAtTime(baseFreq * h.freqRatio, now);

        gain.gain.setValueAtTime(h.gainVal, now);

        osc.connect(gain);
        gain.connect(formantFilter);

        osc.start(now);
        this.nodes.push(osc);
      });

      // LFO (Low-Frequency Oscillator) for meditative breathing swells
      this.lfo = ctx.createOscillator();
      this.lfoGain = ctx.createGain();

      // Modulation speed based on mode
      if (this.currentMode === 'pulse') {
        // Deep rhythmic 8-second breathing cycles (0.125 Hz)
        this.lfo.frequency.setValueAtTime(0.125, now);
        this.lfoGain.gain.setValueAtTime(0.35, now);
      } else if (this.currentMode === 'bowl') {
        // Shimmering Tibetan singing bowl pulsation (0.25 Hz)
        this.lfo.frequency.setValueAtTime(0.25, now);
        this.lfoGain.gain.setValueAtTime(0.25, now);
      } else {
        // Gentle steady 10 Hz Alpha Wave / 0.08 Hz breath wave
        this.lfo.frequency.setValueAtTime(0.08, now);
        this.lfoGain.gain.setValueAtTime(0.15, now);
      }

      this.lfo.connect(this.lfoGain);
      this.lfoGain.connect(this.masterGain.gain);
      this.lfo.start(now);
      this.nodes.push(this.lfo);

      this.isPlaying = true;
      this.notifyState();
    } catch (e) {
      console.warn('Om Sound engine initialization error:', e);
    }
  }

  /**
   * Gently stops the Om sound with a peaceful fade-out
   */
  stop() {
    if (!this.isPlaying) return;

    try {
      const ctx = this.audioCtx;
      if (ctx && this.masterGain) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

        setTimeout(() => {
          this.nodes.forEach(node => {
            try {
              node.stop();
              node.disconnect();
            } catch (_) {}
          });
          this.nodes = [];
          this.isPlaying = false;
          this.notifyState();
        }, 1450);
      } else {
        this.isPlaying = false;
        this.notifyState();
      }
    } catch (e) {
      console.warn('Om Sound stop error:', e);
      this.isPlaying = false;
      this.notifyState();
    }
  }

  toggle(mode = null) {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start(mode);
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.audioCtx && this.isPlaying) {
      const now = this.audioCtx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(Math.max(0.001, this.volume * 0.8), now + 0.1);
    }
  }

  setMode(mode) {
    this.currentMode = mode;
    if (this.isPlaying) {
      this.stop();
      setTimeout(() => this.start(mode), 1500);
    }
  }

  notifyState() {
    window.dispatchEvent(new CustomEvent('omsound-state-change', {
      detail: {
        isPlaying: this.isPlaying,
        mode: this.currentMode,
        volume: this.volume
      }
    }));
  }
}

class SoundEffects {
  static init() {
    this.audioCtx = null;
    this.omEngine = new OmSoundEngine();
  }

  static getContext() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /**
   * Plays a calming, clear bell tone for session completions
   */
  static playBell(type = 'focus-complete') {
    const settings = window.StorageManager ? window.StorageManager.getSettings() : { soundEnabled: true, soundVolume: 0.7 };
    if (!settings.soundEnabled) return;

    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const baseFreq = type === 'focus-complete' ? 528 : (type === 'break-complete' ? 660 : 440);
      const harmonics = [1, 2, 2.76, 5.4];
      const gains = [0.5, 0.25, 0.12, 0.05];

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(settings.soundVolume || 0.6, now);
      masterGain.connect(ctx.destination);

      harmonics.forEach((h, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * h, now);

        gain.gain.setValueAtTime(gains[index], now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + (type === 'focus-complete' ? 3.5 : 2.0));

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + 3.6);
      });
    } catch (e) {
      console.warn('Audio playback not supported or user gesture needed', e);
    }
  }

  /**
   * Short affirmative click sound for checkbox and button interactions
   */
  static playClick() {
    const settings = window.StorageManager ? window.StorageManager.getSettings() : { soundEnabled: true, soundVolume: 0.7 };
    if (!settings.soundEnabled) return;

    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.05);

      gain.gain.setValueAtTime((settings.soundVolume || 0.6) * 0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // Ignore audio gesture error
    }
  }
}

window.SoundEffects = SoundEffects;
window.OmSoundEngine = OmSoundEngine;
