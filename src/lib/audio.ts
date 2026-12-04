/**
 * "NIGHT TO MORNING" — an original score, composed below and performed live by
 * the browser (Web Audio API). There is no audio file: nothing to download,
 * nothing to license, and it loops forever without a seam.
 *
 * The piece is eight bars in D-flat major. What makes it a journey is the
 * orchestration, which follows the scroll position (`setJourney`, 0 → 1):
 *
 *   midnight   solo felt piano, left hand only
 *   dusk       the melody enters; a soft ambient pad breathes underneath
 *   deep rose  a string section joins, holding the harmony
 *   sunrise    low strings fill out the bass
 *   morning    violins carry the melody above everything, piano in octaves
 */

interface Bar {
  bass: number;
  /** Eight eighth-notes of left-hand arpeggio (MIDI numbers). */
  arp: number[];
  /** Melody as [eighth-note position, MIDI note, length in eighths]. */
  melody: Array<[number, number, number]>;
  /** The harmony held by the pad and the strings. */
  chord: number[];
  /** The long note the violins sing over the bar. */
  top: number;
}

const SCORE: Bar[] = [
  { bass: 37, arp: [49, 56, 61, 65, 68, 65, 61, 56], melody: [[0, 77, 3], [3, 75, 1], [4, 73, 4]], chord: [56, 61, 65], top: 77 },
  { bass: 36, arp: [48, 56, 60, 63, 68, 63, 60, 56], melody: [[0, 72, 3], [3, 73, 1], [4, 75, 4]], chord: [56, 60, 63], top: 75 },
  { bass: 34, arp: [46, 53, 58, 61, 65, 61, 58, 53], melody: [[0, 73, 3], [3, 72, 1], [4, 70, 2], [6, 73, 2]], chord: [53, 58, 61], top: 73 },
  { bass: 42, arp: [49, 54, 58, 61, 65, 61, 58, 54], melody: [[0, 77, 6], [6, 75, 2]], chord: [54, 58, 65], top: 77 },
  { bass: 41, arp: [49, 56, 61, 65, 68, 65, 61, 56], melody: [[0, 80, 3], [3, 77, 1], [4, 73, 4]], chord: [56, 61, 65], top: 80 },
  { bass: 42, arp: [49, 54, 58, 61, 66, 61, 58, 54], melody: [[0, 78, 3], [3, 77, 1], [4, 75, 2], [6, 73, 2]], chord: [54, 58, 61], top: 78 },
  { bass: 39, arp: [46, 54, 58, 61, 66, 61, 58, 54], melody: [[0, 75, 4], [4, 78, 2], [6, 77, 2]], chord: [54, 58, 61], top: 75 },
  { bass: 44, arp: [51, 56, 61, 63, 68, 63, 60, 56], melody: [[0, 75, 4], [4, 72, 4]], chord: [56, 61, 63], top: 75 },
];

const EIGHTH = 0.5; // seconds — a slow 60 beats per minute
const BAR = EIGHTH * 8;

const FADE_IN = 5; // first entrance
const FADE_RESUME = 1.8;
const FADE_OUT = 1.4;

const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const ramp = (p: number, from: number, to: number) => Math.min(1, Math.max(0, (p - from) / (to - from)));

type AudioContextCtor = typeof AudioContext;
type Layer = "pad" | "strings" | "low" | "violins";

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private piano: GainNode | null = null;
  private fx: GainNode | null = null;
  private layers: Record<Layer, GainNode> | null = null;
  private vibrato: GainNode | null = null;

  private timer: number | null = null;
  private pauseTimer: number | null = null;
  private nextTime = 0;
  private stepIndex = 0;

  private volume = 0.55;
  private playing = false;
  private journey = 0;

  get started() {
    return this.ctx !== null;
  }

  /** Must be called from inside a user gesture (tap / click / key press). */
  start() {
    if (this.ctx) {
      this.setPlaying(true);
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

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -18;
    limiter.ratio.value = 3;
    limiter.attack.value = 0.02;
    limiter.release.value = 0.4;
    limiter.connect(ctx.destination);

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(limiter);
    this.master = master;

    // A long, dark hall: the "cinematic" in the sound comes mostly from this.
    const hall = ctx.createConvolver();
    hall.buffer = this.impulse(ctx, 4.2);
    const hallTone = ctx.createBiquadFilter();
    hallTone.type = "lowpass";
    hallTone.frequency.value = 5200;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    hall.connect(hallTone);
    hallTone.connect(wet);
    wet.connect(master);

    const bus = (level: number, send: number) => {
      const g = ctx.createGain();
      g.gain.value = level;
      g.connect(master);
      const s = ctx.createGain();
      s.gain.value = send;
      g.connect(s);
      s.connect(hall);
      return g;
    };

    this.piano = bus(1, 0.9);
    this.fx = bus(0.9, 1);
    this.layers = {
      pad: bus(0, 1),
      strings: bus(0, 1),
      low: bus(0, 0.6),
      violins: bus(0, 1),
    };

    // One slow vibrato shared by every string player.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.1;
    const depth = ctx.createGain();
    depth.gain.value = 6; // cents
    lfo.connect(depth);
    lfo.start();
    this.vibrato = depth;

    this.playing = true;
    const now = ctx.currentTime;
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(this.level(), now + FADE_IN);

    this.nextTime = now + 0.35;
    this.stepIndex = 0;
    this.timer = window.setInterval(() => this.schedule(), 90);
    void ctx.resume();

    document.addEventListener("visibilitychange", this.onVisibility);
  }

  private onVisibility = () => {
    if (!this.ctx || !this.playing) return;
    if (document.hidden) void this.ctx.suspend();
    else void this.ctx.resume();
  };

  /** Deliberately modest: this is music to read by, not to listen over. */
  private level() {
    return Math.max(0.0001, this.volume * 0.62);
  }

  setVolume(v: number) {
    this.volume = Math.min(1, Math.max(0, v));
    if (!this.ctx || !this.master || !this.playing) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.level(), now, 0.12);
  }

  /** Play or pause, always through a fade — the music never cuts in or out. */
  setPlaying(play: boolean) {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || play === this.playing) return;
    this.playing = play;
    if (this.pauseTimer !== null) {
      window.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }

    if (play) {
      void ctx.resume();
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(this.level(), now + FADE_RESUME);
    } else {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + FADE_OUT);
      // Once it is silent, stop the clock so the piece resumes where it left off.
      this.pauseTimer = window.setTimeout(() => {
        if (!this.playing) void ctx.suspend();
      }, FADE_OUT * 1000 + 80);
    }
  }

  /** Where the story is, 0 (midnight) → 1 (morning). Drives the orchestration. */
  setJourney(p: number) {
    this.journey = Math.min(1, Math.max(0, p));
  }

  // ------------------------------------------------------------------ score

  private mix() {
    const p = this.journey;
    return {
      melody: ramp(p, 0.06, 0.2),
      pad: ramp(p, 0.04, 0.3),
      strings: ramp(p, 0.3, 0.6),
      low: ramp(p, 0.44, 0.72),
      violins: ramp(p, 0.64, 0.92),
      bloom: ramp(p, 0.85, 1),
    };
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx || !this.layers || ctx.state !== "running") return;
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.1;

    // Layers swell slowly, like a section of players entering, never like a switch.
    const mix = this.mix();
    const now = ctx.currentTime;
    this.layers.pad.gain.setTargetAtTime(mix.pad, now, 1.6);
    this.layers.strings.gain.setTargetAtTime(mix.strings, now, 1.8);
    this.layers.low.gain.setTargetAtTime(mix.low, now, 1.8);
    this.layers.violins.gain.setTargetAtTime(mix.violins, now, 2);

    while (this.nextTime < ctx.currentTime + 0.45) {
      this.playStep(this.stepIndex, this.nextTime, mix);
      this.nextTime += EIGHTH;
      this.stepIndex = (this.stepIndex + 1) % (SCORE.length * 8);
    }
  }

  private playStep(step: number, time: number, mix: ReturnType<AudioEngine["mix"]>) {
    const layers = this.layers;
    if (!layers) return;
    const bar = SCORE[Math.floor(step / 8)];
    const pos = step % 8;
    const human = () => (Math.random() - 0.5) * 0.02;

    if (pos === 0) {
      this.note(bar.bass, time + human(), 0.22 + mix.bloom * 0.08, BAR);

      // The held harmony, re-bowed every bar with a long overlap so chords melt into each other.
      if (mix.pad > 0.02) {
        for (const m of bar.chord) this.sustain(m, time, 0.05, "pad", layers.pad);
        this.sustain(bar.chord[bar.chord.length - 1] + 12, time, 0.022, "pad", layers.pad);
      }
      if (mix.strings > 0.02) {
        for (const m of bar.chord) this.sustain(m, time, 0.034, "string", layers.strings);
      }
      if (mix.low > 0.02) {
        this.sustain(bar.bass, time, 0.07, "string", layers.low);
        this.sustain(bar.bass + 12, time, 0.04, "string", layers.low);
      }
      if (mix.violins > 0.02) {
        this.sustain(bar.top, time, 0.03, "string", layers.violins);
        this.sustain(bar.top + 12, time, 0.012, "string", layers.violins);
      }
    }

    const accent = pos === 0 || pos === 4 ? 1 : 0.78;
    const arpVel = (0.13 + mix.bloom * 0.05) * accent * (0.9 + Math.random() * 0.2);
    this.note(bar.arp[pos], time + human(), arpVel, EIGHTH * 2);
    if (mix.bloom > 0.5 && pos % 2 === 0) {
      this.note(bar.arp[pos] + 12, time + EIGHTH * 0.5 + human(), arpVel * 0.5, EIGHTH * 2);
    }

    if (mix.melody > 0.02) {
      for (const [at, midi, len] of bar.melody) {
        if (at !== pos) continue;
        const vel = (0.22 + mix.bloom * 0.08) * mix.melody * (0.92 + Math.random() * 0.16);
        this.note(midi, time + 0.012 + human(), vel, EIGHTH * len);
        if (mix.bloom > 0.5) this.note(midi + 12, time + 0.02 + human(), vel * 0.45, EIGHTH * len);
      }
    }
  }

  /** A soft felt-piano voice built from a few decaying partials. */
  private note(midi: number, time: number, velocity: number, hold: number, bus = this.piano) {
    const ctx = this.ctx;
    if (!ctx || !bus) return;
    const t = Math.max(time, ctx.currentTime + 0.005);
    const f = midiToHz(midi);
    const decay = Math.min(3.8, Math.max(1.1, 3.6 - (midi - 36) * 0.05)) + hold * 0.25;

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(velocity, t + 0.01);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, velocity * 0.4), t + 0.28);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + decay);

    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.Q.value = 0.4;
    tone.frequency.setValueAtTime(Math.min(8000, 1200 + velocity * 8000), t);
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

  /**
   * A held, slowly swelling voice lasting one bar and overlapping the next.
   * "pad" is pure and airy; "string" is a pair of detuned bowed tones with vibrato.
   */
  private sustain(midi: number, time: number, level: number, kind: "pad" | "string", bus: GainNode) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = Math.max(time, ctx.currentTime + 0.005);
    const f = midiToHz(midi);
    const attack = kind === "pad" ? 1.7 : 1.2;
    const release = 2.1;
    const end = t + BAR + release;

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(level, t + attack);
    amp.gain.setValueAtTime(level, t + BAR);
    amp.gain.linearRampToValueAtTime(0.0001, end);

    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.Q.value = 0.5;
    if (kind === "pad") {
      tone.frequency.value = Math.min(2400, f * 3);
    } else {
      // The bow "opens" through the note, the way a real section swells.
      tone.frequency.setValueAtTime(Math.min(1500, f * 2), t);
      tone.frequency.linearRampToValueAtTime(Math.min(3400, f * 4.5), t + BAR * 0.6);
      tone.frequency.linearRampToValueAtTime(Math.min(1500, f * 2), end);
    }
    amp.connect(bus);
    tone.connect(amp);

    const voices: Array<[OscillatorType, number, number]> =
      kind === "pad"
        ? [
            ["sine", 0, 0.6],
            ["triangle", 7, 0.4],
          ]
        : [
            ["sawtooth", -9, 0.5],
            ["sawtooth", 8, 0.5],
          ];
    for (const [type, detune, gain] of voices) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = f;
      osc.detune.value = detune;
      if (kind === "string" && this.vibrato) this.vibrato.connect(osc.detune);
      const g = ctx.createGain();
      g.gain.value = gain;
      osc.connect(g);
      g.connect(tone);
      osc.start(t);
      osc.stop(end + 0.1);
    }
  }

  private impulse(ctx: AudioContext, seconds: number) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const k = i / length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 2.4);
      }
    }
    return buffer;
  }

  // ---------------------------------------------------------------- moments

  /** A rising sparkle of high notes — for the reveals. */
  shimmer() {
    if (!this.ctx || !this.playing) return;
    const now = this.ctx.currentTime + 0.02;
    [73, 77, 80, 85, 89, 92].forEach((m, i) => {
      this.note(m, now + i * 0.09, 0.12, 1.2, this.fx);
    });
  }

  /** A single soft bell tone. */
  chime(midi = 80) {
    if (!this.ctx || !this.playing) return;
    this.note(midi, this.ctx.currentTime + 0.01, 0.14, 1.5, this.fx);
  }
}

/** One shared engine for the whole experience. */
export const audioEngine = new AudioEngine();
