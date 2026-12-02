// Synthesize lightweight retro study-arcade tones using Web Audio API without external assets.
let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SoundCue = 'correct' | 'wrong' | 'gameStart' | 'victory' | 'tick';

export function playCue(cue: SoundCue, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playTone = (freq: number, start: number, duration: number, type: OscillatorType, gainVal = 0.08) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  };

  if (cue === 'correct') {
    playTone(523.25, now, 0.11, 'triangle', 0.09);
    playTone(659.25, now + 0.08, 0.16, 'triangle', 0.09);
  } else if (cue === 'wrong') {
    playTone(240, now, 0.13, 'sawtooth', 0.06);
    playTone(185, now + 0.1, 0.18, 'sawtooth', 0.05);
  } else if (cue === 'gameStart') {
    playTone(440, now, 0.09, 'square', 0.05);
    playTone(554.37, now + 0.08, 0.09, 'square', 0.05);
    playTone(659.25, now + 0.16, 0.16, 'square', 0.06);
  } else if (cue === 'victory') {
    playTone(523.25, now, 0.1, 'triangle', 0.08);
    playTone(659.25, now + 0.09, 0.1, 'triangle', 0.08);
    playTone(783.99, now + 0.18, 0.12, 'triangle', 0.08);
    playTone(1046.5, now + 0.28, 0.24, 'triangle', 0.09);
  } else if (cue === 'tick') {
    playTone(720, now, 0.04, 'sine', 0.03);
  }
}
