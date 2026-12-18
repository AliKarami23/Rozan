import type { AlarmSoundId } from '../types';

export const ALARM_SOUND_IDS: AlarmSoundId[] = [
  'dawn',
  'chime',
  'ney',
  'pulse',
  'classic',
];

let audioCtx: AudioContext | null = null;
let alarmLoopTimer: number | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

/** Call on first user pointer/click event so iOS Safari unlocks Web Audio playback */
export function unlockAudioEngine(): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore locked contexts
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  start: number,
  duration: number,
  peak: number,
  type: OscillatorType = 'sine'
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

export function playAlarmSoundOnce(sound: AlarmSoundId): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  switch (sound) {
    case 'dawn':
      // Warm ascending harmonic bell
      playTone(ctx, 392.0, now, 0.75, 0.1, 'sine');
      playTone(ctx, 493.88, now + 0.22, 0.75, 0.1, 'sine');
      playTone(ctx, 587.33, now + 0.44, 0.9, 0.11, 'sine');
      playTone(ctx, 783.99, now + 0.66, 1.15, 0.09, 'sine');
      break;
    case 'chime':
      // Sparkling crystal wind-chime
      playTone(ctx, 1046.5, now, 0.45, 0.08, 'triangle');
      playTone(ctx, 1318.5, now + 0.14, 0.5, 0.08, 'sine');
      playTone(ctx, 1567.98, now + 0.28, 0.6, 0.07, 'triangle');
      playTone(ctx, 2093.0, now + 0.45, 0.75, 0.05, 'sine');
      break;
    case 'ney':
      // Calm serene flute-like spiritual chord
      playTone(ctx, 293.66, now, 1.25, 0.07, 'sine');
      playTone(ctx, 440.0, now + 0.12, 1.2, 0.06, 'sine');
      playTone(ctx, 587.33, now + 0.35, 1.1, 0.05, 'triangle');
      break;
    case 'pulse':
      // Gentle modern marimba melody
      playTone(ctx, 523.25, now, 0.24, 0.11, 'triangle');
      playTone(ctx, 659.25, now + 0.18, 0.24, 0.11, 'triangle');
      playTone(ctx, 783.99, now + 0.36, 0.3, 0.11, 'triangle');
      playTone(ctx, 659.25, now + 0.58, 0.28, 0.09, 'triangle');
      playTone(ctx, 1046.5, now + 0.78, 0.55, 0.09, 'sine');
      break;
    case 'classic':
    default:
      // Clear soft double-bell alarm
      playTone(ctx, 880, now, 0.18, 0.12, 'triangle');
      playTone(ctx, 880, now + 0.24, 0.18, 0.12, 'triangle');
      playTone(ctx, 1174.66, now + 0.54, 0.22, 0.1, 'triangle');
      playTone(ctx, 1174.66, now + 0.8, 0.25, 0.1, 'triangle');
      break;
  }
}

export function startAlarmLoop(sound: AlarmSoundId, vibrate = true): void {
  stopAlarmLoop();
  playAlarmSoundOnce(sound);
  if (vibrate && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([220, 120, 220]);
    } catch {
      // Ignore unsupported
    }
  }
  alarmLoopTimer = window.setInterval(() => {
    playAlarmSoundOnce(sound);
    if (vibrate && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([180, 100, 180]);
      } catch {
        // Ignore unsupported
      }
    }
  }, 2600);
}

export function stopAlarmLoop(): void {
  if (alarmLoopTimer !== null) {
    window.clearInterval(alarmLoopTimer);
    alarmLoopTimer = null;
  }
}

export function playSoftChime(kind: 'check' | 'celebrate' | 'bell' = 'check'): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (kind === 'check') {
    playTone(ctx, 587.33, now, 0.22, 0.07);
    playTone(ctx, 880, now + 0.06, 0.28, 0.05);
  } else if (kind === 'celebrate') {
    playTone(ctx, 523.25, now, 0.35, 0.07);
    playTone(ctx, 659.25, now + 0.08, 0.38, 0.07);
    playTone(ctx, 783.99, now + 0.16, 0.45, 0.07);
    playTone(ctx, 1046.5, now + 0.26, 0.7, 0.06);
  } else {
    playTone(ctx, 432, now, 1.4, 0.08);
    playTone(ctx, 864, now + 0.02, 0.9, 0.03);
  }
}

export function triggerHaptic(enabled: boolean): void {
  if (!enabled || typeof navigator === 'undefined') return;
  if (typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(14);
    } catch {
      // Ignore unsupported vibrate calls
    }
  }
}

/**
 * Triggers a native-style browser / PWA notification when supported & permitted.
 * Works on Android Chrome & iOS 16.4+ installed PWAs via ServiceWorkerRegistration.
 */
export async function showSystemNotification(
  title: string,
  body: string,
  tag: string
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          tag,
          icon: './pwa-192x192.png',
          badge: './pwa-192x192.png',
          requireInteraction: true,
        });
        return true;
      }
    }
    new Notification(title, { body, tag, icon: './pwa-192x192.png' });
    return true;
  } catch {
    return false;
  }
}
