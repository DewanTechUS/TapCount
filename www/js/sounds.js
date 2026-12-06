/**
 * sounds.js — 50 tap sounds, generated live with the Web Audio API.
 *
 * There are NO audio files: each sound is a small "recipe" of layers that
 * the browser synthesizes instantly. This keeps the app tiny and makes
 * sounds play with almost zero delay.
 *
 * A layer is either:
 *   tone  — an oscillator (a pure musical note, optionally sliding in pitch)
 *   noise — a burst of filtered white noise (clicks, ticks, snaps, hi-hats)
 */
const SoundLibrary = (() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Recipe helpers — make the sound list below short and readable.      */
  /* ------------------------------------------------------------------ */

  /**
   * A musical tone.
   * @param {number} freq   start pitch in Hz
   * @param {number} dur    length in seconds
   * @param {number} vol    loudness 0–1
   * @param {object} extra  optional: wave ('sine'|'square'|'triangle'|'sawtooth'),
   *                        to (end pitch for a slide), delay (s), attack (s)
   */
  const tone = (freq, dur, vol, extra = {}) => ({ kind: 'tone', freq, dur, vol, ...extra });

  /**
   * A burst of filtered noise.
   * @param {number} freq   filter frequency in Hz
   * @param {number} dur    length in seconds
   * @param {number} vol    loudness 0–1
   * @param {object} extra  optional: filter ('bandpass'|'highpass'|'lowpass'), q, delay
   */
  const noise = (freq, dur, vol, extra = {}) => ({ kind: 'noise', freq, dur, vol, ...extra });

  /** A bell: several tones at (inharmonic) ratios, higher partials fade faster. */
  const bell = (base, ratios, dur, vol) =>
    ratios.map((ratio, i) => tone(base * ratio, dur / (i + 1), vol / (i + 1.5)));

  /** Repeats a set of layers after a delay (e.g. "double tap"). */
  const repeatAfter = (layers, delay) => layers.map((layer) => ({ ...layer, delay: (layer.delay || 0) + delay }));

  /* ------------------------------------------------------------------ */
  /* The sound list: 10 groups × 5 sounds = 50 sounds.                   */
  /* ------------------------------------------------------------------ */

  const fingerTap = [noise(1200, 0.04, 0.9, { filter: 'lowpass' }), tone(180, 0.05, 0.5, { to: 90 })];

  const SOUND_GROUPS = [
    {
      name: 'Ticks',
      sounds: [
        { id: 'tick-classic',   name: 'Classic',   layers: [noise(3000, 0.03, 0.8, { filter: 'highpass' }), tone(1800, 0.02, 0.3)] },
        { id: 'tick-clock',     name: 'Clock',     layers: [tone(2500, 0.015, 0.4, { wave: 'triangle' }), noise(4000, 0.025, 0.6, { q: 3 })] },
        { id: 'tick-soft',      name: 'Soft',      layers: [noise(2000, 0.02, 0.5)] },
        { id: 'tick-sharp',     name: 'Sharp',     layers: [tone(4000, 0.01, 0.25, { wave: 'square' }), noise(6000, 0.015, 0.6, { filter: 'highpass' })] },
        { id: 'tick-metronome', name: 'Metronome', layers: [tone(1500, 0.05, 0.6), noise(3000, 0.01, 0.4, { filter: 'highpass' })] },
      ],
    },
    {
      name: 'Taps',
      sounds: [
        { id: 'tap-finger', name: 'Finger', layers: fingerTap },
        { id: 'tap-glass',  name: 'Glass',  layers: [tone(2200, 0.35, 0.4), tone(5300, 0.2, 0.15), noise(5000, 0.01, 0.4, { filter: 'highpass' })] },
        { id: 'tap-desk',   name: 'Desk',   layers: [tone(140, 0.08, 0.8, { to: 70 }), noise(800, 0.03, 0.7, { filter: 'lowpass' })] },
        { id: 'tap-soft',   name: 'Soft',   layers: [noise(600, 0.05, 0.8, { filter: 'lowpass' })] },
        { id: 'tap-double', name: 'Double', layers: [...fingerTap, ...repeatAfter(fingerTap, 0.07)] },
      ],
    },
    {
      name: 'Clicks',
      sounds: [
        { id: 'click-mouse',      name: 'Mouse',      layers: [noise(3500, 0.012, 0.9, { q: 2 }), noise(2500, 0.01, 0.6, { q: 2, delay: 0.045 })] },
        { id: 'click-pen',        name: 'Pen',        layers: [noise(4500, 0.01, 0.7, { filter: 'highpass' }), tone(3200, 0.008, 0.2, { wave: 'square', delay: 0.03 })] },
        { id: 'click-switch',     name: 'Switch',     layers: [tone(600, 0.015, 0.3, { wave: 'square' }), noise(1500, 0.03, 0.7)] },
        { id: 'click-typewriter', name: 'Typewriter', layers: [noise(2000, 0.04, 1, { q: 0.8 }), tone(120, 0.04, 0.5)] },
        { id: 'click-shutter',    name: 'Shutter',    layers: [noise(3000, 0.03, 0.8), noise(2000, 0.05, 0.7, { delay: 0.06 })] },
      ],
    },
    {
      name: 'Pops',
      sounds: [
        { id: 'pop-bubble',  name: 'Bubble',     layers: [tone(400, 0.06, 0.7, { to: 1200 })] },
        { id: 'pop-cork',    name: 'Cork',       layers: [noise(900, 0.06, 0.8, { q: 4 }), tone(600, 0.05, 0.4, { to: 200 })] },
        { id: 'pop-drop',    name: 'Water drop', layers: [tone(600, 0.09, 0.6, { to: 1800 })] },
        { id: 'pop-balloon', name: 'Balloon',    layers: [noise(2500, 0.08, 1, { filter: 'lowpass' }), tone(90, 0.1, 0.5)] },
        { id: 'pop-pluck',   name: 'Pluck',      layers: [tone(660, 0.25, 0.5, { wave: 'triangle' })] },
      ],
    },
    {
      name: 'Beeps',
      sounds: [
        { id: 'beep-classic', name: 'Classic', layers: [tone(1000, 0.1, 0.2, { wave: 'square', attack: 0.005 })] },
        { id: 'beep-short',   name: 'Short',   layers: [tone(1200, 0.05, 0.5)] },
        { id: 'beep-low',     name: 'Low',     layers: [tone(400, 0.12, 0.2, { wave: 'square', attack: 0.005 })] },
        { id: 'beep-double',  name: 'Double',  layers: [tone(1000, 0.06, 0.5), tone(1000, 0.06, 0.5, { delay: 0.09 })] },
        { id: 'beep-scanner', name: 'Scanner', layers: [tone(2700, 0.08, 0.15, { wave: 'square', attack: 0.004 })] },
      ],
    },
    {
      name: 'Wood',
      sounds: [
        { id: 'wood-block',    name: 'Woodblock', layers: [tone(900, 0.08, 0.8), tone(1800, 0.03, 0.2)] },
        { id: 'wood-clave',    name: 'Clave',     layers: [tone(2500, 0.06, 0.6)] },
        { id: 'wood-knock',    name: 'Knock',     layers: [tone(220, 0.1, 0.9, { to: 160 }), noise(1000, 0.03, 0.6, { filter: 'lowpass' })] },
        { id: 'wood-bamboo',   name: 'Bamboo',    layers: [tone(500, 0.12, 0.5, { wave: 'triangle' }), tone(1200, 0.05, 0.3)] },
        { id: 'wood-castanet', name: 'Castanet',  layers: [noise(2500, 0.03, 0.8, { q: 5 }), tone(1800, 0.02, 0.3)] },
      ],
    },
    {
      name: 'Bells',
      sounds: [
        { id: 'bell-classic',  name: 'Bell',     layers: bell(880, [1, 2.76, 5.4], 1.0, 0.6) },
        { id: 'bell-chime',    name: 'Chime',    layers: bell(1320, [1, 2, 3], 1.2, 0.5) },
        { id: 'bell-triangle', name: 'Triangle', layers: [tone(4200, 1.2, 0.25), tone(6300, 0.8, 0.12)] },
        { id: 'bell-cowbell',  name: 'Cowbell',  layers: [tone(545, 0.25, 0.15, { wave: 'square' }), tone(800, 0.25, 0.15, { wave: 'square' })] },
        { id: 'bell-ding',     name: 'Ding',     layers: [tone(1760, 0.6, 0.5), tone(3520, 0.3, 0.15)] },
      ],
    },
    {
      name: 'Drums',
      sounds: [
        { id: 'drum-kick',  name: 'Kick',     layers: [tone(150, 0.25, 1, { to: 45 })] },
        { id: 'drum-snare', name: 'Snare',    layers: [noise(1500, 0.15, 0.7, { filter: 'highpass' }), tone(200, 0.08, 0.5, { wave: 'triangle' })] },
        { id: 'drum-hihat', name: 'Hi-hat',   layers: [noise(7000, 0.05, 0.6, { filter: 'highpass' })] },
        { id: 'drum-tom',   name: 'Tom',      layers: [tone(220, 0.25, 0.9, { to: 110 })] },
        { id: 'drum-rim',   name: 'Rim shot', layers: [noise(1700, 0.04, 0.9, { q: 8 }), tone(1700, 0.02, 0.4, { wave: 'triangle' })] },
      ],
    },
    {
      name: 'Digital',
      sounds: [
        { id: 'digital-blip',    name: 'Blip',     layers: [tone(880, 0.04, 0.2, { wave: 'square' })] },
        { id: 'digital-laser',   name: 'Laser',    layers: [tone(1600, 0.15, 0.15, { wave: 'sawtooth', to: 200 })] },
        { id: 'digital-coin',    name: 'Coin',     layers: [tone(988, 0.07, 0.15, { wave: 'square' }), tone(1319, 0.2, 0.15, { wave: 'square', delay: 0.07 })] },
        { id: 'digital-arcade',  name: 'Arcade',   layers: [tone(300, 0.08, 0.2, { wave: 'square', to: 600 })] },
        { id: 'digital-powerup', name: 'Power up', layers: [tone(400, 0.18, 0.3, { wave: 'triangle', to: 1600 })] },
      ],
    },
    {
      name: 'Musical',
      sounds: [
        { id: 'music-piano',     name: 'Piano',     layers: [tone(523, 0.6, 0.4, { wave: 'triangle' }), tone(1046, 0.4, 0.15)] },
        { id: 'music-marimba',   name: 'Marimba',   layers: [tone(698, 0.35, 0.6), tone(2793, 0.05, 0.2)] },
        { id: 'music-harp',      name: 'Harp',      layers: [tone(784, 0.8, 0.35, { wave: 'triangle' })] },
        { id: 'music-kalimba',   name: 'Kalimba',   layers: [tone(1046, 0.5, 0.5), tone(2900, 0.03, 0.2)] },
        { id: 'music-xylophone', name: 'Xylophone', layers: [tone(1568, 0.25, 0.5), tone(6272, 0.03, 0.15)] },
      ],
    },
  ];

  /** Flat lookup table: sound id → sound. */
  const SOUNDS_BY_ID = new Map(
    SOUND_GROUPS.flatMap((group) => group.sounds).map((sound) => [sound.id, sound]),
  );

  /* ------------------------------------------------------------------ */
  /* Audio engine                                                        */
  /* ------------------------------------------------------------------ */

  let audioContext = null; // created lazily on the first tap (browsers require a user gesture)
  let masterGain = null;   // global volume knob all sounds go through
  let noiseBuffer = null;  // 1 second of white noise, reused by every noise layer
  let volume = 0.7;

  /** Creates (once) and wakes up the audio system. Returns null if unsupported. */
  function getAudioContext() {
    if (!audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioContext = new AudioContextClass({ latencyHint: 'interactive' });
      masterGain = audioContext.createGain();
      masterGain.gain.value = volume;
      masterGain.connect(audioContext.destination);
    }
    if (audioContext.state !== 'running') audioContext.resume().catch(() => {});
    return audioContext;
  }

  /** Builds the shared white-noise buffer the first time it's needed. */
  function getNoiseBuffer(context) {
    if (!noiseBuffer) {
      const length = context.sampleRate; // 1 second
      noiseBuffer = context.createBuffer(1, length, context.sampleRate);
      const samples = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) samples[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }

  /** Shapes loudness over time: quick fade-in (attack), then a natural fade-out. */
  function createEnvelope(context, startTime, peak, attack, duration) {
    const gainNode = context.createGain();
    const safePeak = Math.max(peak, 0.0002); // exponential ramps can't use 0
    gainNode.gain.setValueAtTime(0.0001, startTime);
    gainNode.gain.exponentialRampToValueAtTime(safePeak, startTime + attack);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    gainNode.connect(masterGain);
    return gainNode;
  }

  /** Plays one "tone" layer. */
  function playToneLayer(context, layer, startTime) {
    const oscillator = context.createOscillator();
    oscillator.type = layer.wave || 'sine';
    oscillator.frequency.setValueAtTime(layer.freq, startTime);
    if (layer.to) oscillator.frequency.exponentialRampToValueAtTime(layer.to, startTime + layer.dur);

    const attack = Math.min(layer.attack ?? 0.002, layer.dur / 2);
    oscillator.connect(createEnvelope(context, startTime, layer.vol, attack, layer.dur));
    oscillator.start(startTime);
    oscillator.stop(startTime + layer.dur + 0.05);
  }

  /** Plays one "noise" layer. */
  function playNoiseLayer(context, layer, startTime) {
    const source = context.createBufferSource();
    source.buffer = getNoiseBuffer(context);

    const filter = context.createBiquadFilter();
    filter.type = layer.filter || 'bandpass';
    filter.frequency.value = layer.freq;
    filter.Q.value = layer.q ?? 1;

    const attack = Math.min(0.001, layer.dur / 2);
    source.connect(filter);
    filter.connect(createEnvelope(context, startTime, layer.vol, attack, layer.dur));

    // Start at a random point in the noise so repeated taps don't sound identical.
    source.start(startTime, Math.random() * 0.5, layer.dur + 0.05);
  }

  /** Plays a sound by id. Safe to call rapidly — every call is independent. */
  function play(soundId) {
    const sound = SOUNDS_BY_ID.get(soundId);
    const context = getAudioContext();
    if (!sound || !context) return;

    const now = context.currentTime + 0.005;
    for (const layer of sound.layers) {
      const startTime = now + (layer.delay || 0);
      if (layer.kind === 'tone') playToneLayer(context, layer, startTime);
      else playNoiseLayer(context, layer, startTime);
    }
  }

  /**
   * Phones (especially iPhone) only allow audio after a real touch.
   * Call this from a touch/click handler to "unlock" sound early.
   */
  function unlock() {
    const context = getAudioContext();
    if (!context) return;
    const silent = context.createBuffer(1, 1, context.sampleRate);
    const source = context.createBufferSource();
    source.buffer = silent;
    source.connect(context.destination);
    source.start(0);
  }

  /** Sets master volume. @param {number} percent 0–100 */
  function setVolume(percent) {
    volume = Math.max(0, Math.min(100, percent)) / 100;
    if (masterGain) masterGain.gain.value = volume;
  }

  function getSound(soundId) {
    return SOUNDS_BY_ID.get(soundId) || null;
  }

  return { SOUND_GROUPS, play, unlock, setVolume, getSound };
})();
