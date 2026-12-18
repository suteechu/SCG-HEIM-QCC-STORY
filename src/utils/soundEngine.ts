export type SoundEffectType =
  | 'score'
  | 'bonus'
  | 'leadChange'
  | 'streak'
  | 'whistle'
  | 'foul'
  | 'buzzer'
  | 'horn'
  | 'drumroll'
  | 'cheer'
  | 'defense'
  | 'bell'
  | 'click'
  | 'finalTick'
  | 'timeout';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playArenaSound(type: SoundEffectType, enabled = true): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const oscNote = (
      freq: number,
      wave: OscillatorType,
      start: number,
      dur: number,
      vol: number,
      endFreq?: number
    ) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = wave;
      o.frequency.setValueAtTime(freq, start);
      if (endFreq) {
        o.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
      }
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(vol, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(start);
      o.stop(start + dur + 0.02);
    };

    const noiseBurst = (
      start: number,
      dur: number,
      vol: number,
      filterFreq = 1200,
      filterType: BiquadFilterType = 'bandpass'
    ) => {
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, start);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(vol, start + Math.min(0.08, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
      noise.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      noise.start(start);
      noise.stop(start + dur + 0.02);
    };

    switch (type) {
      case 'score':
        oscNote(523.25, 'triangle', now, 0.22, 0.16);
        oscNote(659.25, 'triangle', now + 0.055, 0.24, 0.16);
        oscNote(783.99, 'sine', now + 0.11, 0.36, 0.18);
        break;
      case 'bonus':
        oscNote(523.25, 'sawtooth', now, 0.18, 0.1);
        oscNote(659.25, 'sawtooth', now + 0.07, 0.18, 0.1);
        oscNote(783.99, 'triangle', now + 0.14, 0.22, 0.15);
        oscNote(1046.5, 'triangle', now + 0.22, 0.55, 0.2);
        oscNote(130.81, 'sine', now, 0.45, 0.18);
        break;
      case 'leadChange':
        oscNote(392.0, 'triangle', now, 0.15, 0.14);
        oscNote(523.25, 'triangle', now + 0.1, 0.15, 0.15);
        oscNote(587.33, 'triangle', now + 0.2, 0.15, 0.16);
        oscNote(783.99, 'sawtooth', now + 0.3, 0.55, 0.14);
        break;
      case 'streak':
        oscNote(330, 'sawtooth', now, 0.45, 0.12, 990);
        oscNote(660, 'triangle', now + 0.15, 0.4, 0.14, 1320);
        break;
      case 'foul':
      case 'whistle':
        for (let i = 0; i < 6; i++) {
          oscNote(2750 + (i % 2) * 180, 'sine', now + i * 0.045, 0.05, 0.16);
        }
        break;
      case 'bell':
        oscNote(1567.98, 'sine', now, 0.9, 0.2);
        oscNote(3135.96, 'sine', now, 0.55, 0.09);
        oscNote(2349.32, 'sine', now + 0.16, 1.1, 0.18);
        break;
      case 'buzzer':
        [110, 115.5, 165, 221].forEach((f) => oscNote(f, 'sawtooth', now, 1.65, 0.13));
        break;
      case 'horn':
        [233.08, 293.66, 352.0].forEach((f) => oscNote(f, 'sawtooth', now, 0.95, 0.13));
        break;
      case 'drumroll':
        for (let i = 0; i < 24; i++) {
          const t = now + i * 0.075;
          const v = 0.04 + (i / 24) * 0.19;
          noiseBurst(t, 0.06, v, 900 + i * 40, 'bandpass');
          oscNote(110 + (i % 2) * 15, 'triangle', t, 0.05, v * 0.6);
        }
        noiseBurst(now + 1.82, 0.65, 0.24, 2400, 'highpass');
        break;
      case 'cheer':
        noiseBurst(now, 1.4, 0.16, 1100, 'bandpass');
        oscNote(523.25, 'triangle', now + 0.05, 0.8, 0.08);
        oscNote(659.25, 'triangle', now + 0.12, 0.8, 0.08);
        oscNote(783.99, 'triangle', now + 0.2, 0.9, 0.1);
        break;
      case 'defense':
        oscNote(95, 'sine', now, 0.22, 0.32, 42);
        oscNote(95, 'sine', now + 0.32, 0.22, 0.32, 42);
        noiseBurst(now + 0.66, 0.16, 0.24, 1800, 'bandpass');
        break;
      case 'click':
        oscNote(1050, 'sine', now, 0.045, 0.05);
        break;
      case 'finalTick':
        oscNote(1480, 'sine', now, 0.08, 0.11);
        break;
      case 'timeout':
        oscNote(587.33, 'sine', now, 0.12, 0.14);
        oscNote(880.0, 'sine', now + 0.12, 0.12, 0.14);
        oscNote(587.33, 'sine', now + 0.24, 0.22, 0.14);
        break;
    }
  } catch {
    // Ignore audio context block prior to first click
  }
}

export function speakAnnouncement(text: string, enabled = false): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const thVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('th'));
    if (thVoice) utter.voice = thVoice;
    utter.lang = 'th-TH';
    utter.rate = 1.04;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);
  } catch {
    // SpeechSynthesis unavailable
  }
}
