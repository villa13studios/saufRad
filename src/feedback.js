// The sound setting also covers the vibration.
const SOUND_STORAGE_KEY = 'saufRad.sound';

const TICK_VIBRATION = 15;
// Pulse, pause, pulse: the rhythm of the fanfare.
const RESULT_VIBRATION = [70, 40, 400];
// Faster ticks would blur into one long buzz.
const MIN_VIBRATION_GAP = 100;

const TICK_VOLUME = 0.75;
const TICK_SECONDS = 0.12;
// Playback speed. Lower values make the whole tick deeper.
const TICK_PITCH = 1;
// No two pegs of a real wheel sound exactly the same.
const TICK_PITCH_VARIATION = 0.08;

// The hard hit of the peg.
const CLICK = { level: 1.4, decay: 0.002 };
// The wood resonating behind it. Deep tones last longer than high ones.
const WOOD_TONES = [
  { frequency: 1800, level: 0.3, decay: 0.004 },
  { frequency: 1150, level: 0.25, decay: 0.008 },
  { frequency: 720, level: 0.35, decay: 0.014 },
  { frequency: 430, level: 0.35, decay: 0.022 },
];

const FANFARE_VOLUME = 0.3;
// Times in seconds. The release is the fade-out at the end of a note. The
// volume is relative to FANFARE_VOLUME.
const FANFARE = [
  // C5, "duh"
  { frequency: 523.25, volume: 0.6, start: 0, duration: 0.1, release: 0.03 },
  // F5, "dah"
  { frequency: 698.46, volume: 1, start: 0.11, duration: 0.65, release: 0.4 },
];
// Two slightly detuned voices, in cents, sound fuller than one.
const FANFARE_VOICES = [-6, 6];

let audioContext = null;
let tickSound = null;
let isSoundOn = false;
let lastTickAt = 0;

export function loadSoundOn() {
  return localStorage.getItem(SOUND_STORAGE_KEY) !== 'false';
}

export function saveSoundOn(soundOn) {
  localStorage.setItem(SOUND_STORAGE_KEY, String(soundOn));
}

// Has to be called while handling a tap, otherwise browsers block the sound.
export function prepareFeedback() {
  // The first tick has no predecessor, so it never counts as slow.
  lastTickAt = Infinity;
  isSoundOn = loadSoundOn();
  if (!isSoundOn) return;
  audioContext ??= new AudioContext();
  tickSound ??= createTickSound();
  audioContext.resume();
}

// Everything starts at once and fades quickly, otherwise it sounds soft.
function createTickSound() {
  const { sampleRate } = audioContext;
  const length = Math.ceil(TICK_SECONDS * sampleRate);
  const buffer = audioContext.createBuffer(1, length, sampleRate);
  const samples = buffer.getChannelData(0);
  let noise = 0;
  let peak = 0;

  for (let i = 0; i < length; i++) {
    const time = i / sampleRate;
    // Averaging with the previous value takes the hiss out of the noise.
    noise = (noise + Math.random() * 2 - 1) / 2;
    samples[i] = CLICK.level * noise * Math.exp(-time / CLICK.decay);
    for (const { frequency, level, decay } of WOOD_TONES) {
      samples[i] +=
        level *
        Math.cos(2 * Math.PI * frequency * time) *
        Math.exp(-time / decay);
    }
    peak = Math.max(peak, Math.abs(samples[i]));
  }

  for (let i = 0; i < length; i++) samples[i] *= TICK_VOLUME / peak;
  return buffer;
}

function playTick() {
  const source = audioContext.createBufferSource();
  source.buffer = tickSound;
  source.playbackRate.value =
    TICK_PITCH * (1 + (Math.random() - 0.5) * TICK_PITCH_VARIATION);
  source.connect(audioContext.destination);
  source.start();
}

// Brass gets brighter while a note is being blown, so the filter opens quickly
// at the start of each note and then closes a bit.
function playNote({ frequency, volume, start, duration, release }) {
  const from = audioContext.currentTime + start;
  const to = from + duration;

  const filter = audioContext.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(frequency, from);
  filter.frequency.linearRampToValueAtTime(frequency * 7, from + 0.05);
  filter.frequency.linearRampToValueAtTime(frequency * 3, to);

  const level = FANFARE_VOLUME * volume;
  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(0, from);
  gain.gain.linearRampToValueAtTime(level, from + 0.02);
  gain.gain.setValueAtTime(level, to - release);
  gain.gain.linearRampToValueAtTime(0, to);
  filter.connect(gain).connect(audioContext.destination);

  for (const detune of FANFARE_VOICES) {
    const oscillator = audioContext.createOscillator();
    oscillator.type = 'sawtooth';
    oscillator.frequency.value = frequency;
    oscillator.detune.value = detune;
    oscillator.connect(filter);
    oscillator.start(from);
    oscillator.stop(to);
  }
}

// Vibration is missing on iPhones, hence the optional calls.
export function tick() {
  if (!isSoundOn) return;
  const now = performance.now();
  if (now - lastTickAt >= MIN_VIBRATION_GAP) {
    navigator.vibrate?.(TICK_VIBRATION);
  }
  lastTickAt = now;
  playTick();
}

export function announceResult() {
  if (!isSoundOn) return;
  navigator.vibrate?.(RESULT_VIBRATION);
  FANFARE.forEach(playNote);
}
