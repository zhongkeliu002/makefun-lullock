// The sound of the garden, made as it plays — no audio files, no network.
// A soft pad of two detuned sines through a low filter, and a slow breath
// of filtered noise like wind in leaves. It starts only after the player's
// first click or drag, and it quiets as the puzzle settles: `setQuiet(0)`
// is the garden at its brightest, `setQuiet(1)` is almost silent.
export function createLullabySound() {
  let context = null;
  let master = null;
  let padFilter = null;
  let started = false;
  let muted = false;
  let quiet = 0;

  function buildNoiseBuffer(ctx) {
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      // Brown-ish noise: each sample leans on the last, so it sighs, not hisses.
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    return buffer;
  }

  function start() {
    if (started) {
      if (context && context.state === 'suspended') context.resume();
      return;
    }
    started = true;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);

    // The pad: a low fifth, two voices slightly apart, through a soft filter.
    padFilter = context.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 620;
    padFilter.connect(master);
    const padGain = context.createGain();
    padGain.gain.value = 0.5;
    padGain.connect(padFilter);
    for (const [frequency, detune] of [[196.0, -4], [196.0, 5], [294.66, 0]]) {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      voice.detune.value = detune;
      voice.connect(padGain);
      voice.start();
    }
    // The filter breathes, very slowly, so the pad never sits still.
    const lfo = context.createOscillator();
    lfo.frequency.value = 0.05;
    const lfoGain = context.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfo.start();

    // The wind: looped noise through a low band, swelling and fading slowly.
    const noise = context.createBufferSource();
    noise.buffer = buildNoiseBuffer(context);
    noise.loop = true;
    const windFilter = context.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 420;
    windFilter.Q.value = 0.6;
    const windGain = context.createGain();
    windGain.gain.value = 0.16;
    const windLfo = context.createOscillator();
    windLfo.frequency.value = 0.07;
    const windLfoGain = context.createGain();
    windLfoGain.gain.value = 0.09;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windGain.gain);
    windLfo.start();
    noise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    noise.start();

    applyGain();
  }

  function applyGain() {
    if (!context || !master) return;
    const level = muted ? 0 : 0.11 * (1 - quiet * 0.85);
    master.gain.setTargetAtTime(level, context.currentTime, 1.5);
  }

  /** How quiet the garden has become: 0 is brightest, 1 is almost silent. */
  function setQuiet(value) {
    quiet = Math.max(0, Math.min(1, value));
    applyGain();
  }

  /** One soft chime when the crescent settles into the stars. */
  function chime() {
    if (!context || !master || muted) return;
    const now = context.currentTime;
    const voice = context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = 523.25;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
    voice.connect(gain);
    gain.connect(master);
    voice.start(now);
    voice.stop(now + 3.6);
  }

  function toggleMute() {
    muted = !muted;
    applyGain();
    return muted;
  }

  return { start, setQuiet, chime, toggleMute, isMuted: () => muted, isStarted: () => started };
}
