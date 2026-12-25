import { OmSoundMode } from '../types';

export class OmSoundEngine {
  private audioCtx: AudioContext | null = null;
  public isPlaying = false;
  public currentMode: OmSoundMode = 'drone';
  public volume = 0.65;
  private nodes: (OscillatorNode | GainNode | BiquadFilterNode)[] = [];
  private masterGain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private onStateChange?: (isPlaying: boolean, mode: OmSoundMode) => void;

  constructor(onStateChange?: (isPlaying: boolean, mode: OmSoundMode) => void) {
    this.onStateChange = onStateChange;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  public setListener(cb: (isPlaying: boolean, mode: OmSoundMode) => void): void {
    this.onStateChange = cb;
  }

  public start(mode?: OmSoundMode): void {
    if (mode) this.currentMode = mode;
    if (this.isPlaying) return;

    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      this.nodes = [];

      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.001, now);
      this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.01, this.volume * 0.8), now + 1.8);
      this.masterGain.connect(ctx.destination);
      this.nodes.push(this.masterGain);

      const formantFilter = ctx.createBiquadFilter();
      formantFilter.type = 'bandpass';
      formantFilter.frequency.setValueAtTime(432, now);
      formantFilter.Q.setValueAtTime(2.2, now);

      const lowpassFilter = ctx.createBiquadFilter();
      lowpassFilter.type = 'lowpass';
      lowpassFilter.frequency.setValueAtTime(950, now);
      formantFilter.connect(lowpassFilter);
      lowpassFilter.connect(this.masterGain);
      this.nodes.push(formantFilter, lowpassFilter);

      const baseFreq = 136.1;

      const harmonicProfile: { freqRatio: number; gainVal: number; type: OscillatorType }[] = [
        { freqRatio: 0.5, gainVal: 0.45, type: 'sine' },
        { freqRatio: 1.0, gainVal: 0.50, type: 'sine' },
        { freqRatio: 2.0, gainVal: 0.22, type: 'sine' },
        { freqRatio: 3.0, gainVal: 0.12, type: 'triangle' },
        { freqRatio: 4.0, gainVal: 0.05, type: 'sine' }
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
        this.nodes.push(osc, gain);
      });

      this.lfo = ctx.createOscillator();
      this.lfoGain = ctx.createGain();

      if (this.currentMode === 'pulse') {
        this.lfo.frequency.setValueAtTime(0.125, now);
        this.lfoGain.gain.setValueAtTime(0.35, now);
      } else if (this.currentMode === 'bowl') {
        this.lfo.frequency.setValueAtTime(0.25, now);
        this.lfoGain.gain.setValueAtTime(0.25, now);
      } else {
        this.lfo.frequency.setValueAtTime(0.08, now);
        this.lfoGain.gain.setValueAtTime(0.15, now);
      }

      this.lfo.connect(this.lfoGain);
      this.lfoGain.connect(this.masterGain.gain);
      this.lfo.start(now);
      this.nodes.push(this.lfo, this.lfoGain);

      this.isPlaying = true;
      if (this.onStateChange) this.onStateChange(true, this.currentMode);
    } catch (e) {
      console.warn('Om Sound engine initialization error:', e);
    }
  }

  public stop(): void {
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
              if ('stop' in node) (node as OscillatorNode).stop();
              node.disconnect();
            } catch {
              // Ignore
            }
          });
          this.nodes = [];
          this.isPlaying = false;
          if (this.onStateChange) this.onStateChange(false, this.currentMode);
        }, 1450);
      } else {
        this.isPlaying = false;
        if (this.onStateChange) this.onStateChange(false, this.currentMode);
      }
    } catch {
      this.isPlaying = false;
      if (this.onStateChange) this.onStateChange(false, this.currentMode);
    }
  }

  public toggle(mode?: OmSoundMode): void {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start(mode);
    }
  }

  public setVolume(val: number): void {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.audioCtx && this.isPlaying) {
      const now = this.audioCtx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(Math.max(0.001, this.volume * 0.8), now + 0.1);
    }
  }

  public setMode(mode: OmSoundMode): void {
    this.currentMode = mode;
    if (this.isPlaying) {
      this.stop();
      setTimeout(() => this.start(mode), 1500);
    }
  }
}

export class SoundEffects {
  private static audioCtx: AudioContext | null = null;
  public static omEngine: OmSoundEngine = new OmSoundEngine();

  private static getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  public static playBell(type: 'focus-complete' | 'break-complete' = 'focus-complete'): void {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const baseFreq = type === 'focus-complete' ? 528 : 660;
      const harmonics = [1, 2, 2.76, 5.4];
      const gains = [0.5, 0.25, 0.12, 0.05];

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.6, now);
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

  public static playClick(): void {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.05);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // Ignore
    }
  }
}
