// Traditional La Cucaracha refrain, with a plucked accompaniment in 6/8.
// Each cell lasts one eighth note. Zero extends the preceding note.
const bars = [
  [67, 67, 67, 72, 0, 76],
  [67, 67, 67, 72, 0, 76],
  [72, 72, 71, 71, 69, 69],
  [67, 0, 0, 0, 0, 0],
  [67, 67, 67, 71, 0, 74],
  [67, 67, 67, 71, 0, 74],
  [79, 81, 79, 77, 76, 74],
  [72, 0, 0, 0, 0, 0]
];

function renderLoop(context) {
  const rate = 24000;
  const step = Math.round(rate * 60 / (132 * 3));
  const buffer = context.createBuffer(1, bars.length * 6 * step, rate);
  const samples = buffer.getChannelData(0);

  function pluck(start, note, length, volume, decay) {
    const increment = 2 * Math.PI * 440 * 2 ** ((note - 69) / 12) / rate;
    const count = Math.floor(step * length);
    for (let i = 0; i < count; i++) {
      const phase = increment * i;
      const envelope = Math.min(1, i / 96, (count - i) / 360) * Math.exp(-decay * i / rate);
      samples[start * step + i] += volume * envelope *
        (Math.sin(phase) + 0.26 * Math.sin(2 * phase) + 0.12 * Math.sin(3 * phase));
    }
  }

  bars.forEach((bar, index) => {
    const start = index * 6;
    const dominant = index >= 3 && index <= 6;
    bar.forEach((note, beat) => {
      if (!note) return;
      let length = 1;
      while (bar[beat + length] === 0) length++;
      pluck(start + beat, note, length - 0.1, 0.105, 3.6);
    });
    pluck(start, dominant ? 43 : 48, 1.8, 0.12, 6);
    pluck(start + 3, dominant ? 50 : 43, 1.6, 0.1, 6);
    for (const beat of [2, 5]) {
      for (const note of dominant ? [59, 62, 65] : [60, 64, 67]) {
        pluck(start + beat, note, 0.8, 0.034, 17);
      }
    }
  });
  return buffer;
}

export function createKitchenMusic() {
  let context;
  let source;

  function stop() {
    source?.stop();
    source?.disconnect();
    source = undefined;
    context?.close().catch(() => {});
    context = undefined;
  }

  function setEnabled(enabled) {
    if (!enabled) return stop();
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      context ??= new Audio();
      const active = context;
      if (active.state !== "running") {
        active.resume().catch(() => {
          if (context === active) stop();
        });
      }
      if (source) return;
      const loop = active.createBufferSource();
      loop.buffer = renderLoop(active);
      loop.loop = true;
      loop.connect(active.destination);
      loop.start();
      source = loop;
    } catch {
      // Audio may be unavailable even when the API exists.
      stop();
    }
  }

  return { setEnabled, stop };
}
