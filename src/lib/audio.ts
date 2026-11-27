/**
 * Original generative piano score, synthesised live with the Web Audio API.
 * Nothing is downloaded and nothing is licensed — the music is composed below
 * (an eight-bar piece in D-flat major) and performed by the browser, so it
 * loops forever without a seam and never restarts between chapters.
 */

type Intensity = 0 | 1 | 2;

interface Bar {
  bass: number;
  /** Eight eighth-notes of left-hand arpeggio (MIDI numbers). */
  arp: number[];
  /** Melody as [eighth-note position, MIDI note, length in eighths]. */
  melody: Array<[number, number, number]>;
}

const SCORE: Bar[] = [
  { bass: 37, arp: [49, 56, 61, 65, 68, 65, 61, 56], melody: [[0, 77, 3], [3, 75, 1], [4, 73, 4]] },
  { bass: 36, arp: [48, 56, 60, 63, 68, 63, 60, 56], melody: [[0, 72, 3], [3, 73, 1], [4, 75, 4]] },
  { bass: 34, arp: [46, 53, 58, 61, 65, 61, 58, 53], melody: [[0, 73, 3], [3, 72, 1], [4, 70, 2], [6, 73, 2]] },
  { bass: 42, arp: [49, 54, 58, 61, 65, 61, 58, 54], melody: [[0, 77, 6], [6, 75, 2]] },
  { bass: 41, arp: [49, 56, 61, 65, 68, 65, 61, 56], melody: [[0, 80, 3], [3, 77, 1], [4, 73, 4]] },
  { bass: 42, arp: [49, 54, 58, 61, 66, 61, 58, 54], melody: [[0, 78, 3], [3, 77, 1], [4, 75, 2], [6, 73, 2]] },
  { bass: 39, arp: [46, 54, 58, 61, 66, 61, 58, 54], melody: [[0, 75, 4], [4, 78, 2], [6, 77, 2]] },
  { bass: 44, arp: [51, 56, 61, 63, 68, 63, 60, 56], melody: [[0, 75, 4], [4, 72, 4]] },
];

const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

type AudioContextCtor = typeof AudioContext;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private fxBus: GainNode | null = null;

  private timer: number | null = null;
  private nextTime = 0;
  private stepIndex = 0;

  private heartTimer: number | null = null;
  private nextBeat = 0;

  private volume = 0.75;
  private muted = false;
  private intensity: Intensity = 0;

  get started() {
    return this.ctx !== null;
  }

  /** Must be called from inside a user gesture (tap / click / key press). */
  start() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const w = window as unknown as { webkitAudioContext?: AudioContextCtor };
    const Ctor: AudioContextCtor | undefined = window.AudioContext ?? w.webkitAudioContext;
    if (!Ctor) return;

    // Lets the music play on iPhone even when the ring/silent switch is on silent.
    const nav = navigator as unknown as { audioSession?: { type: string } };
    try {
      if (nav.audioSession) nav.audioSession.type = "playback";
    } catch {
      /* not supported — harmless */
    }

    const ctx = new Ctor();
    this.ctx = ctx;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.ratio.value = 3;
    compressor.connect(ctx.destination);

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(compressor);
    this.master = master;

    const musicBus = ctx.createGain();
    musicBus.gain.value = 1;
    musicBus.connect(master);
    this.musicBus = musicBus;

    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulse(ctx, 3.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.42;
    musicBus.connect(reverb);
    reverb.connect(wet);
    wet.connect(master);

    const fxBus = ctx.createGain();
    fxBus.gain.value = 1;
    fxBus.connect(master);
    fxBus.connect(reverb);
    this.fxBus = fxBus;

    // Smooth fade-in.
    const now = ctx.currentTime;
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(this.targetGain(), now + 4.5);

    this.nextTime = now + 0.35;
    this.stepIndex = 0;
    this.timer = window.setInterval(() => this.schedule(), 90);
    void ctx.resume();

    document.addEventListener("visibilitychange", this.onVisibility);
  }

  private onVisibility = () => {
    if (!this.ctx) return;
    if (document.hidden) void this.ctx.suspend();
    else void this.ctx.resume();
  };

  private targetGain() {
    return this.muted ? 0.0001 : Math.max(0.0001, this.volume * 0.9);
  }

  private applyGain() {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.targetGain(), now, 0.12);
  }

  setVolume(v: number) {
    this.volume = Math.min(1, Math.max(0, v));
    this.applyGain();
  }

  setMuted(m: boolean) {
    this.muted = m;
    this.applyGain();
  }

  /** 0 = accompaniment only, 1 = with melody, 2 = full emotional peak. */
  setIntensity(i: Intensity) {
    this.intensity = i;
  }

  /** Lower the music under another sound (1 = normal level). */
  setDuck(level: number) {
    if (!this.ctx || !this.musicBus) return;
    this.musicBus.gain.setTargetAtTime(level, this.ctx.currentTime, 0.6);
  }

  // ---------------------------------------------------------------- music

  private schedule() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.1;

    while (this.nextTime < ctx.currentTime + 0.45) {
      this.playStep(this.stepIndex, this.nextTime);
      const bpm = this.intensity === 2 ? 68 : 60;
      this.nextTime += 60 / bpm / 2;
      this.stepIndex = (this.stepIndex + 1) % (SCORE.length * 8);
    }
  }

  private playStep(step: number, time: number) {
    const bar = SCORE[Math.floor(step / 8)];
    const pos = step % 8;
    const peak = this.intensity === 2;
    const human = () => (Math.random() - 0.5) * 0.018;
    const eighth = 60 / (peak ? 68 : 60) / 2;

    if (pos === 0) {
      this.note(bar.bass, time + human(), peak ? 0.34 : 0.24, eighth * 8);
      if (peak) this.note(bar.bass - 12, time + human(), 0.22, eighth * 8);
    }

    const accent = pos === 0 || pos === 4 ? 1 : 0.78;
    const arpVel = (peak ? 0.2 : 0.14) * accent * (0.9 + Math.random() * 0.2);
    this.note(bar.arp[pos], time + human(), arpVel, eighth * 2);
    if (peak && pos % 2 === 0) {
      this.note(bar.arp[pos] + 12, time + eighth * 0.5 + human(), arpVel * 0.55, eighth * 2);
    }

    if (this.intensity >= 1) {
      for (const [at, midi, len] of bar.melody) {
        if (at !== pos) continue;
        const vel = (peak ? 0.34 : 0.24) * (0.92 + Math.random() * 0.16);
        this.note(midi, time + 0.012 + human(), vel, eighth * len);
        if (peak) this.note(midi + 12, time + 0.02 + human(), vel * 0.5, eighth * len);
      }
    }
  }

  /** A soft felt-piano voice built from a few decaying partials. */
  private note(midi: number, time: number, velocity: number, hold: number, bus = this.musicBus) {
    const ctx = this.ctx;
    if (!ctx || !bus) return;
    const t = Math.max(time, ctx.currentTime + 0.005);
    const f = midiToHz(midi);
    const decay = Math.min(3.8, Math.max(1.1, 3.6 - (midi - 36) * 0.05)) + hold * 0.25;

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(velocity, t + 0.008);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, velocity * 0.4), t + 0.28);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + decay);

    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.Q.value = 0.4;
    tone.frequency.setValueAtTime(Math.min(9000, 1400 + velocity * 9000), t);
    tone.frequency.exponentialRampToValueAtTime(Math.max(420, f * 1.6), t + 1.3);

    amp.connect(tone);
    tone.connect(bus);

    const partials: Array<[number, OscillatorType, number, number]> = [
      [1, "triangle", 0.62, 0],
      [1, "sine", 0.3, 4],
      [2, "sine", 0.2, -2],
      [3, "sine", 0.07, 1],
    ];
    for (const [mult, type, level, detune] of partials) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = f * mult;
      osc.detune.value = detune;
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g);
      g.connect(amp);
      osc.start(t);
      osc.stop(t + decay + 0.05);
    }
  }

  private impulse(ctx: AudioContext, seconds: number) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const k = i / length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 2.6);
      }
    }
    return buffer;
  }

  // ---------------------------------------------------------------- effects

  startHeartbeat() {
    if (!this.ctx || this.heartTimer !== null) return;
    this.nextBeat = this.ctx.currentTime + 0.2;
    this.heartTimer = window.setInterval(() => {
      const ctx = this.ctx;
      if (!ctx || ctx.state !== "running") return;
      if (this.nextBeat < ctx.currentTime) this.nextBeat = ctx.currentTime + 0.1;
      while (this.nextBeat < ctx.currentTime + 0.4) {
        this.thump(this.nextBeat, 0.9);
        this.thump(this.nextBeat + 0.27, 0.6);
        this.nextBeat += 1.05;
      }
    }, 100);
  }

  stopHeartbeat() {
    if (this.heartTimer !== null) window.clearInterval(this.heartTimer);
    this.heartTimer = null;
  }

  private thump(time: number, strength: number) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    // Two layers: a deep body, plus a higher knock that small phone speakers can reproduce.
    const layers: Array<[number, number, number, OscillatorType]> = [
      [72, 40, 0.9, "sine"],
      [165, 85, 0.45, "triangle"],
    ];
    for (const [from, to, level, type] of layers) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(from, time);
      osc.frequency.exponentialRampToValueAtTime(to, time + 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(strength * level, time + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.26);
      osc.connect(g);
      g.connect(this.master);
      osc.start(time);
      osc.stop(time + 0.3);
    }
  }

  /** A rising sparkle of high notes — used for the big reveals. */
  shimmer() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + 0.02;
    [73, 77, 80, 85, 89, 92].forEach((m, i) => {
      this.note(m, now + i * 0.085, 0.16, 1.2, this.fxBus);
    });
  }

  /** A single soft bell tone. */
  chime(midi = 80) {
    if (!this.ctx) return;
    this.note(midi, this.ctx.currentTime + 0.01, 0.18, 1.5, this.fxBus);
  }

  /** The crack of a wax seal. */
  crack() {
    const ctx = this.ctx;
    if (!ctx || !this.fxBus) return;
    const length = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 6);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1900;
    filter.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.value = 0.5;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.fxBus);
    src.start();
  }
}

/** One shared engine for the whole experience. */
export const audioEngine = new AudioEngine();
