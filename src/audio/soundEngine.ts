/**
 * 사운드 엔진 추상화 레이어 (무에셋 Web Audio API 신디사이저 기본 구현)
 *
 * 추후 실제 화투 타격음 / 성우 고·스톱 음성(.mp3/.ogg)으로 교체할 때
 * SoundEngine 인터페이스를 구현한 AudioFileSoundEngine으로 교체하기만 하면 됩니다.
 */

export type SoundEffectType =
  | 'slap'
  | 'flip'
  | 'jjok'
  | 'ppeok'
  | 'ttadak'
  | 'bomb'
  | 'shake'
  | 'pansseuri'
  | 'bonus'
  | 'go'
  | 'stop'
  | 'win'
  | 'lose';

export interface SoundEngine {
  setEnabled(enabled: boolean): void;
  isEnabled(): boolean;
  play(effect: SoundEffectType): void;
}

class WebAudioSynthEngine implements SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playNoiseBurst(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    filterFreq: number,
    gainPeak: number
  ) {
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(1.2, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
  }

  private playTone(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    startFreq: number,
    endFreq: number,
    type: OscillatorType,
    gainPeak: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        startTime + duration
      );
    }
    gain.gain.setValueAtTime(gainPeak, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  play(effect: SoundEffectType): void {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    switch (effect) {
      case 'slap': {
        // 화투패 찰싹 타격음: 중저역 펀치 + 고역 스냅 노이즈
        this.playNoiseBurst(ctx, now, 0.065, 1650, 0.38);
        this.playTone(ctx, now, 0.08, 175, 52, 'triangle', 0.42);
        break;
      }
      case 'flip': {
        this.playNoiseBurst(ctx, now, 0.04, 2400, 0.22);
        this.playTone(ctx, now, 0.05, 420, 260, 'sine', 0.16);
        break;
      }
      case 'jjok':
      case 'ttadak':
      case 'pansseuri': {
        this.playNoiseBurst(ctx, now, 0.08, 1800, 0.4);
        this.playTone(ctx, now, 0.11, 523, 659, 'triangle', 0.28);
        this.playTone(ctx, now + 0.08, 0.16, 659, 880, 'triangle', 0.3);
        break;
      }
      case 'ppeok': {
        // 묵직한 뻑 효과음
        this.playNoiseBurst(ctx, now, 0.12, 600, 0.32);
        this.playTone(ctx, now, 0.22, 160, 58, 'sawtooth', 0.25);
        break;
      }
      case 'bomb': {
        this.playNoiseBurst(ctx, now, 0.26, 520, 0.52);
        this.playTone(ctx, now, 0.3, 190, 38, 'sawtooth', 0.42);
        this.playTone(ctx, now + 0.1, 0.18, 440, 880, 'triangle', 0.22);
        break;
      }
      case 'shake': {
        this.playTone(ctx, now, 0.1, 392, 523, 'triangle', 0.26);
        this.playTone(ctx, now + 0.09, 0.14, 523, 784, 'triangle', 0.28);
        break;
      }
      case 'bonus': {
        this.playTone(ctx, now, 0.1, 659, 659, 'sine', 0.22);
        this.playTone(ctx, now + 0.07, 0.14, 987, 1046, 'sine', 0.25);
        break;
      }
      case 'go': {
        this.playTone(ctx, now, 0.11, 440, 554, 'triangle', 0.28);
        this.playTone(ctx, now + 0.09, 0.18, 554, 880, 'triangle', 0.32);
        break;
      }
      case 'stop': {
        this.playTone(ctx, now, 0.12, 523, 523, 'triangle', 0.28);
        this.playTone(ctx, now + 0.09, 0.12, 659, 659, 'triangle', 0.28);
        this.playTone(ctx, now + 0.18, 0.22, 784, 1046, 'triangle', 0.34);
        break;
      }
      case 'win': {
        const notes = [523, 659, 784, 1046];
        notes.forEach((freq, i) => {
          this.playTone(ctx, now + i * 0.08, 0.2, freq, freq, 'triangle', 0.26);
        });
        break;
      }
      case 'lose': {
        const notes = [392, 349, 311, 261];
        notes.forEach((freq, i) => {
          this.playTone(ctx, now + i * 0.1, 0.2, freq, freq * 0.96, 'sine', 0.22);
        });
        break;
      }
    }
  }
}

export const soundEngine: SoundEngine = new WebAudioSynthEngine();
