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
