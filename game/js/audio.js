// audio.js — every sound is synthesised in the browser: dial clicks, keypad
// blips, drawer wood, the ninth bell. No audio files, no network.

export function createRoomAudio() {
  let context = null;
  let enabled = true;

  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      context = new AudioCtor();
    }
    if (context.state === "suspended") context.resume();
    return context;
  }

  function tone(frequency, seconds, type, gain, slideTo) {
    if (!enabled) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    const now = ctx.currentTime;
    oscillator.type = type || "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    envelope.gain.setValueAtTime(gain || 0.08, now);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    oscillator.connect(envelope).connect(ctx.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds + 0.02);
  }

  function noise(seconds, filterFrequency, gain) {
    if (!enabled) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = filterFrequency;
    const envelope = ctx.createGain();
    envelope.gain.value = gain;
    source.connect(filter).connect(envelope).connect(ctx.destination);
    source.start();
  }

  return {
    get enabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      if (enabled) tone(660, 0.09, "sine", 0.05);
      return enabled;
    },
    click() { tone(1150, 0.045, "square", 0.025); },
    dialTurn() { tone(420, 0.07, "triangle", 0.07, 300); noise(0.05, 2400, 0.03); },
    keypadBlip(digit) { tone(620 + Number(digit || 0) * 45, 0.09, "sine", 0.06); },
    ringTurn() { tone(240, 0.16, "triangle", 0.08, 180); noise(0.12, 900, 0.05); },
    denied() { tone(160, 0.22, "sawtooth", 0.05, 110); },
    drawerOpen() { noise(0.45, 700, 0.12); tone(196, 0.3, "triangle", 0.06, 147); },
    cabinetOpen() { tone(880, 0.12, "sine", 0.06); setTimeout(() => tone(1320, 0.18, "sine", 0.06), 110); noise(0.3, 1600, 0.06); },
    pickup() { tone(740, 0.1, "sine", 0.06); setTimeout(() => tone(1108, 0.14, "sine", 0.06), 80); },
    uvHum() { tone(196, 0.5, "sine", 0.035, 392); },
    crankWind() {
      for (let i = 0; i < 6; i++) setTimeout(() => tone(300 + i * 40, 0.08, "triangle", 0.06), i * 190);
    },
    bellToll(times) {
      for (let i = 0; i < times; i++) {
        setTimeout(() => {
          tone(523, 1.5, "sine", 0.11);
          tone(784, 1.1, "sine", 0.05);
          tone(1046, 0.7, "sine", 0.03);
        }, i * 620);
      }
    },
    doorOpen() {
      noise(1.1, 500, 0.13);
      tone(130, 1.2, "triangle", 0.09, 98);
      setTimeout(() => tone(784, 0.9, "sine", 0.07), 700);
      setTimeout(() => tone(1046, 1.2, "sine", 0.07), 950);
    }
  };
}
