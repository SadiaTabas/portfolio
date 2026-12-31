/**
 * Soft user-controlled background music & meadow breeze audio engine.
 * - Off by default (respects browser autoplay policies & prefers-reduced-motion).
 * - Tries `/audio/meadow-breeze.mp3` first with smooth volume fade (0.0 -> 0.28).
 * - Automatically falls back to a gentle Web Audio API ambient pad + wind chimes
 *   if the MP3 file is not present yet, so the toggle always works cleanly.
 */
export interface AmbientAudioController {
  play: () => Promise<void>;
  pause: () => void;
  isPlaying: () => boolean;
  dispose: () => void;
}

const TARGET_VOLUME = 0.18;
const FADE_MS = 650;

export function createAmbientAudio(src = "/audio/meadow-breeze.mp3"): AmbientAudioController {
  let playing = false;
  let audioEl: HTMLAudioElement | null = null;
  let fadeTimer: number | null = null;

  // Web Audio API soft ambient fallback
  let audioCtx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let oscNodes: OscillatorNode[] = [];
  let chimeTimer: number | null = null;
  let usingFallback = false;

  const clearFade = () => {
    if (fadeTimer !== null) {
      window.clearInterval(fadeTimer);
      fadeTimer = null;
    }
  };

  const stopChimes = () => {
    if (chimeTimer !== null) {
      window.clearInterval(chimeTimer);
      chimeTimer = null;
    }
  };

  const startWebAudioFallback = async () => {
    usingFallback = true;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.0;
      masterGain.connect(audioCtx.destination);

      // Warm Ghibli-inspired Fmaj7 soft drifting pad
      const padFreqs = [174.61, 220.0, 261.63, 329.63];
      padFreqs.forEach((freq, i) => {
        const osc = audioCtx!.createOscillator();
        const filter = audioCtx!.createBiquadFilter();
        const g = audioCtx!.createGain();
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        filter.type = "lowpass";
        filter.frequency.value = 620;
        g.gain.value = 0.04;
        osc.connect(filter);
        filter.connect(g);
        g.connect(masterGain!);
        osc.start();
        oscNodes.push(osc);
      });
    }

    if (audioCtx.state === "suspended") {
      await audioCtx.resume().catch(() => {});
    }

    if (masterGain && audioCtx) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(TARGET_VOLUME, now + FADE_MS / 1000);
    }

    // Occasional soft pentatonic wind chimes
    if (chimeTimer === null) {
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
      chimeTimer = window.setInterval(() => {
        if (!playing || !audioCtx || !masterGain) return;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
        const now = audioCtx.currentTime;
        g.gain.setValueAtTime(0.0, now);
        g.gain.linearRampToValueAtTime(0.045, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 2.5);
      }, 2800);
    }
  };

  const fadeHtmlAudio = (target: number, onDone?: () => void) => {
    if (!audioEl) return;
    clearFade();
    const steps = 16;
    const stepMs = FADE_MS / steps;
    const start = audioEl.volume;
    let currentStep = 0;
    fadeTimer = window.setInterval(() => {
      if (!audioEl) {
        clearFade();
        return;
      }
      currentStep += 1;
      const t = Math.min(1, currentStep / steps);
      audioEl.volume = Math.max(0, Math.min(1, start + (target - start) * t));
      if (t >= 1) {
        clearFade();
        if (onDone) onDone();
      }
    }, stepMs);
  };

  return {
    async play() {
      playing = true;
      if (usingFallback) {
        await startWebAudioFallback();
        return;
      }
      try {
        if (!audioEl) {
          audioEl = new Audio(src);
          audioEl.loop = true;
          audioEl.volume = 0;
          audioEl.preload = "none";
          audioEl.addEventListener("error", () => {
            if (playing) void startWebAudioFallback();
          });
        }
        await audioEl.play();
        fadeHtmlAudio(TARGET_VOLUME);
      } catch {
        // File missing or blocked — switch smoothly to Web Audio soft ambient pad
        await startWebAudioFallback();
      }
    },
    pause() {
      playing = false;
      stopChimes();
      clearFade();
      if (usingFallback && masterGain && audioCtx) {
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        masterGain.gain.linearRampToValueAtTime(0.0, now + 0.35);
      } else if (audioEl) {
        fadeHtmlAudio(0, () => {
          audioEl?.pause();
        });
      }
    },
    isPlaying() {
      return playing;
    },
    dispose() {
      playing = false;
      stopChimes();
      clearFade();
      if (audioEl) {
        audioEl.pause();
        audioEl.src = "";
        audioEl = null;
      }
      oscNodes.forEach((o) => {
        try { o.stop(); } catch {}
      });
      oscNodes = [];
      if (audioCtx) {
        void audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      masterGain = null;
    },
  };
}
