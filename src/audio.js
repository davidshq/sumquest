// Short synthesized tones, so the game ships no audio files.
const MELODIES = {
  treasure: [392, 523, 659, 784, 1047, 1319],
  win: [523, 659, 784],
  bad: [294, 247],
  hint: [440, 587],
};
const NOTE_GAP = 0.11; // seconds between notes
const NOTE_LENGTH = 0.25;

let context;

export function play(sound, enabled = true) {
  if (!enabled) return;
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') context.resume().catch(() => {});
    const notes = MELODIES[sound] || [440];
    const volume = sound === 'click' ? 0.025 : 0.08;
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const startAt = context.currentTime + index * NOTE_GAP;
      oscillator.frequency.value = frequency;
      // Quick fade in and out so notes don't click.
      envelope.gain.setValueAtTime(0.0001, startAt);
      envelope.gain.exponentialRampToValueAtTime(volume, startAt + 0.015);
      envelope.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.24);
      oscillator.connect(envelope);
      envelope.connect(context.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + NOTE_LENGTH);
    });
  } catch {}
}

// ---- Victory parade music ----

// Notes are MIDI numbers: 60 is middle C, and each step is a semitone.
const hz = (note) => 440 * 2 ** ((note - 69) / 12);
let noiseBuffer;

/**
 * Play the victory parade's music, timed to `cues` (CUES in finale.js): a
 * march, the dragon's sneeze, a sad trombone for the rain, then a fanfare
 * with fireworks. Returns a function that stops it.
 */
export function playFinale(cues, enabled = true) {
  if (!enabled) return () => {};
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') context.resume().catch(() => {});
    const master = context.createGain();
    master.connect(context.destination);
    const start = context.currentTime + 0.05;

    // A note that fades in and out; `to` slides it to another pitch and
    // `wobble` adds vibrato.
    const tone = (at, note, length, options = {}) => {
      const { type = 'triangle', volume = 0.05, to, wobble } = options;
      const begin = start + at;
      const end = begin + Math.max(length, 0.08);
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(hz(note), begin);
      if (to !== undefined)
        oscillator.frequency.exponentialRampToValueAtTime(hz(to), end);
      if (wobble) {
        const lfo = context.createOscillator();
        const depth = context.createGain();
        lfo.frequency.value = 6;
        depth.gain.value = hz(note) * 0.03;
        lfo.connect(depth);
        depth.connect(oscillator.frequency);
        lfo.start(begin + 0.25);
        lfo.stop(end);
      }
      envelope.gain.setValueAtTime(0.0001, begin);
      envelope.gain.exponentialRampToValueAtTime(volume, begin + 0.02);
      envelope.gain.setValueAtTime(volume, end - 0.06);
      envelope.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.start(begin);
      oscillator.stop(end);
    };

    // Filtered white noise, for the sneeze, rain and fireworks.
    const noise = (at, length, frequency, volume) => {
      if (!noiseBuffer) {
        noiseBuffer = context.createBuffer(
          1,
          context.sampleRate,
          context.sampleRate,
        );
        const samples = noiseBuffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++)
          samples[i] = Math.random() * 2 - 1;
      }
      const begin = start + at;
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const envelope = context.createGain();
      source.buffer = noiseBuffer;
      source.loop = true;
      filter.type = 'bandpass';
      filter.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.0001, begin);
      envelope.gain.exponentialRampToValueAtTime(volume, begin + 0.02);
      envelope.gain.exponentialRampToValueAtTime(0.0001, begin + length);
      source.connect(filter);
      filter.connect(envelope);
      envelope.connect(master);
      source.start(begin);
      source.stop(begin + length);
    };

    // March in: a bouncy tune over an oom-pah bass.
    [67, 72, 76, 72, 77, 76, 74, 67].forEach((note, index) =>
      tone(index * 0.25, note, 0.2, { type: 'square', volume: 0.03 }),
    );
    tone(2, 72, 0.45, { type: 'square', volume: 0.03 });
    [48, 43, 41, 43, 48].forEach((note, index) =>
      tone(index * 0.5, note, 0.35, { volume: 0.07 }),
    );

    // "Ah… ah…" rises, then CHOO: a burst of noise and a thump.
    tone(cues.ah[0], 62, 0.55, { type: 'sine', to: 67 });
    tone(cues.ah[1], 64, 0.7, { type: 'sine', to: 71 });
    noise(cues.choo, 0.4, 1800, 0.25);
    tone(cues.choo, 40, 0.3, { type: 'sine', to: 28, volume: 0.12 });

    // Wah, wah, wah, wahhh, while it rains.
    [67, 66, 65].forEach((note, index) =>
      tone(cues.cloud + index * 0.5, note, 0.42, {
        type: 'sawtooth',
        volume: 0.025,
      }),
    );
    tone(cues.cloud + 1.5, 64, 1.2, {
      type: 'sawtooth',
      volume: 0.025,
      wobble: true,
    });
    noise(cues.rain, cues.shake - cues.rain, 5000, 0.03);

    // Boing as the hero shakes off, and a shimmer for the rainbow.
    tone(cues.shake, 55, 0.35, { type: 'sine', to: 79, volume: 0.06 });
    [84, 88, 91, 96].forEach((note, index) =>
      tone(cues.rainbow + index * 0.07, note, 0.3, {
        type: 'sine',
        volume: 0.03,
      }),
    );

    // Fanfare, ending on a big chord.
    const fanfare = cues.treasures;
    [
      [0, 67, 0.12],
      [0.15, 67, 0.12],
      [0.3, 67, 0.12],
      [0.45, 72, 0.5],
      [1, 76, 0.25],
      [1.25, 79, 0.25],
      [1.5, 76, 0.2],
      [1.75, 79, 0.25],
      [2, 84, 0.9],
    ].forEach(([at, note, length]) =>
      tone(fanfare + at, note, length, { type: 'square', volume: 0.035 }),
    );
    [
      [0.45, 48],
      [1, 43],
      [1.5, 48],
      [2, 53],
      [2.5, 55],
    ].forEach(([at, note]) => tone(fanfare + at, note, 0.45, { volume: 0.07 }));
    for (const note of [72, 76, 79, 84, 48, 36])
      tone(fanfare + 3, note, 1.6, { volume: note < 60 ? 0.06 : 0.035 });
    for (const at of cues.fireworks) {
      noise(at, 0.2, 900, 0.2);
      noise(at + 0.15, 0.35, 4000, 0.05);
    }

    return () => {
      master.gain.setTargetAtTime(0, context.currentTime, 0.03);
      setTimeout(() => master.disconnect(), 300);
    };
  } catch {
    return () => {};
  }
}
