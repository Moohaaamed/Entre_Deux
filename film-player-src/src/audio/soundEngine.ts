// Minimalist documentary soundtrack & restrained sound effects via Web Audio API.
// Uses a warm felt-piano motif + subtle soft cello/pad harmony (no harsh noise/drone),
// keeping crisp SFX cues (impact, tick, chime, gentle tonal sweep) synchronized to the 120s arc.
// Also exposes a MediaStreamAudioDestinationNode so HD video export captures audio cleanly.

const NOTE_HZ: Record<string, number> = {
  D2: 73.42,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  A5: 880.0,
};

interface ChordBar {
  bass: string;
  chord: string[];
  arp: string[];
}

// Calm, spacious D minor → D major background harmony (stays low & unobtrusive)
const PROGRESSION_OPENING: ChordBar[] = [
  { bass: 'D2', chord: ['A2', 'D3'], arp: ['A3', 'F3'] },
  { bass: 'Bb2', chord: ['F3', 'Bb3'], arp: ['D3', 'A3'] },
];

const PROGRESSION_CONTRADICTION: ChordBar[] = [
  { bass: 'D2', chord: ['A2', 'D3'], arp: ['F3', 'A3'] },
  { bass: 'A2', chord: ['E3', 'A3'], arp: ['E3', 'G3'] },
];

const PROGRESSION_DECADE: ChordBar[] = [
  { bass: 'D2', chord: ['A2', 'D3', 'F3'], arp: ['A3', 'F3'] },
  { bass: 'Bb2', chord: ['F3', 'Bb3'], arp: ['D3', 'F3'] },
  { bass: 'F2', chord: ['C3', 'F3'], arp: ['A3', 'C4'] },
  { bass: 'C3', chord: ['G3', 'C4'], arp: ['G3', 'E3'] },
];

const PROGRESSION_REVELATION: ChordBar[] = [
  { bass: 'Bb2', chord: ['F3', 'Bb3'], arp: ['D3', 'F3'] },
  { bass: 'C3', chord: ['G3', 'C4'], arp: ['E3', 'G3'] },
  { bass: 'D2', chord: ['A2', 'D3'], arp: ['F3', 'A3'] },
  { bass: 'A2', chord: ['E3', 'A3'], arp: ['E3', 'G3'] },
];

const PROGRESSION_CONCLUSION: ChordBar[] = [
  { bass: 'F2', chord: ['C3', 'F3'], arp: ['A3', 'C4'] },
  { bass: 'C3', chord: ['G3', 'C4'], arp: ['G3', 'E3'] },
  { bass: 'Bb2', chord: ['F3', 'Bb3'], arp: ['F3', 'D3'] },
  { bass: 'D2', chord: ['A2', 'D3'], arp: ['A3', 'Fs4'] },
];

class DocumentarySoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private recordDest: MediaStreamAudioDestinationNode | null = null;
  private isMuted = false;
  private lastNoteStep = -1;
  private lastChordStep = -1;
  private lastCueKey = '';
  private playedClosingChord = false;

  public ensureInitialized(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = this.isMuted ? 0 : 0.85;
    master.connect(ctx.destination);

    // Subtle soft compressor to keep quiet music + SFX studio-balanced
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.015;
    comp.release.value = 0.22;
    comp.connect(master);

    // Soft, dark room tail so background chords blend smoothly without drawing attention
    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.42;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 920;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.18;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.16;

    delay.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delay);
    delayFilter.connect(delayWet);
    delayWet.connect(comp);

    // Kept deliberately soft in the background behind visuals and SFX
    const musicBus = ctx.createGain();
    musicBus.gain.value = 0.34;
    musicBus.connect(comp);
    musicBus.connect(delay);

    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.96;
    sfxBus.connect(comp);

    // Dedicated capture destination for HD video recording
    const recordDest = ctx.createMediaStreamDestination();
    comp.connect(recordDest);

    this.ctx = ctx;
    this.masterGain = master;
    this.musicBus = musicBus;
    this.sfxBus = sfxBus;
    this.delayNode = delay;
    this.recordDest = recordDest;
  }

  public getRecordingAudioStream(): MediaStream | null {
    this.ensureInitialized();
    return this.recordDest?.stream ?? null;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, now, 0.08);
    }
  }

  public pause(): void {
    if (this.musicBus && this.ctx) {
      const now = this.ctx.currentTime;
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setTargetAtTime(0.0, now, 0.16);
    }
  }

  public resetCues(): void {
    this.lastNoteStep = -1;
    this.lastChordStep = -1;
    this.lastCueKey = '';
    this.playedClosingChord = false;
  }

  public update(t: number, playing: boolean): void {
    if (!playing) {
      this.pause();
      return;
    }
    this.ensureInitialized();
    if (!this.ctx || !this.musicBus) return;

    const now = this.ctx.currentTime;
    // Gentle background level throughout, fading cleanly to silence near 02:00
    const endFade = t > 116.2 ? Math.max(0, 1 - (t - 116.2) / 3.6) : 1;
    this.musicBus.gain.setTargetAtTime(0.34 * endFade, now, 0.2);

    if (t < 112.2) {
      this.playedClosingChord = false;
      let prog: ChordBar[];
      let barSec = 7.2;
      let notesPerBar = 2;
      let pianoGain = 0.042;
      let chordGain = 0.036;

      if (t < 12) {
        prog = PROGRESSION_OPENING;
        barSec = 8.0;
        notesPerBar = 1;
        pianoGain = 0.032;
        chordGain = 0.028;
      } else if (t < 27) {
        prog = PROGRESSION_CONTRADICTION;
        barSec = 7.5;
        notesPerBar = 2;
        pianoGain = 0.036;
        chordGain = 0.032;
      } else if (t < 45) {
        prog = PROGRESSION_DECADE;
        barSec = 6.4;
        notesPerBar = 2;
        pianoGain = 0.042;
        chordGain = 0.035;
      } else if (t < 70) {
        prog = PROGRESSION_DECADE;
        barSec = 6.2;
        notesPerBar = 2;
        pianoGain = 0.044;
        chordGain = 0.038;
      } else if (t < 95) {
        prog = PROGRESSION_REVELATION;
        barSec = 6.6;
        notesPerBar = 2;
        pianoGain = 0.048;
        chordGain = 0.044;
      } else {
        prog = PROGRESSION_CONCLUSION;
        barSec = 8.0;
        notesPerBar = 1;
        pianoGain = 0.034;
        chordGain = 0.03;
      }

      const stepDur = barSec / notesPerBar;
      const barIndex = Math.floor(t / barSec);
      const stepIndex = Math.floor(t / stepDur);
      const bar = prog[barIndex % prog.length];

      // Slow breathing warm background chord
      if (barIndex !== this.lastChordStep) {
        this.lastChordStep = barIndex;
        const bassHz = NOTE_HZ[bar.bass] ?? 73.42;
        this.playWarmString(bassHz, chordGain * 0.9, barSec * 1.15);
        bar.chord.forEach((n) => {
          const hz = NOTE_HZ[n];
          if (hz) this.playWarmString(hz, chordGain * 0.55, barSec * 1.12);
        });
      }

      // Sparse, very soft felt-piano touch once or twice per bar
      if (stepIndex !== this.lastNoteStep) {
        this.lastNoteStep = stepIndex;
        const posInBar = stepIndex % notesPerBar;
        const noteName = bar.arp[posInBar % bar.arp.length];
        const hz = NOTE_HZ[noteName];
        if (hz) {
          this.playFeltPiano(hz, pianoGain, stepDur * 1.65);
        }
      }
    } else if (!this.playedClosingChord && t >= 112.2 && t < 118.5) {
      // Scene 07: calm, barely-there D major closing chord fading naturally
      this.playedClosingChord = true;
      ['D2', 'A2', 'D3', 'Fs4', 'A3'].forEach((n, i) => {
        const hz = NOTE_HZ[n];
        if (!hz) return;
        setTimeout(() => {
          if (i < 3) this.playWarmString(hz, 0.042, 6.4);
          else this.playFeltPiano(hz, 0.048, 5.2);
        }, i * 180);
      });
    }

    // Restrained sound effects (kept from before, with tonal swell replacing white-noise whoosh!)
    const cues: Array<{
      key: string;
      at: number;
      type: 'impact' | 'swell' | 'tick' | 'chime';
    }> = [
      { key: 's1_logo', at: 0.9, type: 'chime' },
      { key: 's2_split', at: 12.1, type: 'swell' },
      { key: 's2_map', at: 17.5, type: 'tick' },
      { key: 's3_start', at: 27.1, type: 'impact' },
      { key: 's4_start', at: 45.1, type: 'swell' },
      { key: 's4_d1', at: 48.0, type: 'tick' },
      { key: 's4_d2', at: 51.1, type: 'tick' },
      { key: 's4_d3', at: 54.2, type: 'tick' },
      { key: 's4_d4', at: 57.3, type: 'tick' },
      { key: 's4_d5', at: 60.4, type: 'tick' },
      { key: 's4_d6', at: 63.5, type: 'tick' },
      { key: 's4_d7', at: 66.6, type: 'tick' },
      { key: 's5_rev', at: 70.1, type: 'impact' },
      { key: 's5_sante', at: 78.1, type: 'impact' },
      { key: 's5_social', at: 86.6, type: 'impact' },
      { key: 's6_out', at: 95.1, type: 'swell' },
      { key: 's7_logo', at: 112.4, type: 'chime' },
    ];

    for (const c of cues) {
      if (Math.abs(t - c.at) < 0.14 && this.lastCueKey !== c.key) {
        this.lastCueKey = c.key;
        if (c.type === 'impact') this.triggerImpact();
        else if (c.type === 'swell') this.triggerTonalSwell();
        else if (c.type === 'tick') this.triggerTick();
        else if (c.type === 'chime') this.triggerChime();
        break;
      }
    }

    // Keep reference to delayNode used
    void this.delayNode;
  }

  // Soft velvety piano touch with rounded low-pass warmth
  private playFeltPiano(freq: number, gainPeak: number, dur: number): void {
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(720, freq * 2.4), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.15), now + dur);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainPeak, now + 0.085);
    env.gain.exponentialRampToValueAtTime(gainPeak * 0.4, now + dur * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    filter.connect(env);
    env.connect(this.musicBus);

    const partials: Array<{ mult: number; amp: number; type: OscillatorType }> = [
      { mult: 1, amp: 0.9, type: 'sine' },
      { mult: 2, amp: 0.1, type: 'sine' },
    ];

    partials.forEach((p) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = p.type;
      osc.frequency.setValueAtTime(freq * p.mult, now);
      const pg = this.ctx.createGain();
      pg.gain.value = p.amp;
      osc.connect(pg);
      pg.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.06);
    });
  }

  // Very gentle breathing background chord (dark, soft, unnoticeable)
  private playWarmString(freq: number, gainPeak: number, dur: number): void {
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(440, freq * 2.2);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainPeak, now + Math.min(2.2, dur * 0.35));
    env.gain.setValueAtTime(gainPeak * 0.85, now + dur * 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    filter.connect(env);
    env.connect(this.musicBus);

    [-1.5, 1.5].forEach((detune) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.value = detune;
      const g = this.ctx.createGain();
      g.gain.value = 0.5;
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.08);
    });
  }

  // Clean subtle cinematic impact cue
  private triggerImpact(): void {
    if (!this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(102, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 1.1);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.022);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 1.3);
  }

  // Clean tonal transition swell replacing white-noise whoosh
  private triggerTonalSwell(): void {
    if (!this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    [293.66, 440.0].forEach((f, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 0.96, now);
      osc.frequency.exponentialRampToValueAtTime(f, now + 0.55);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.065 : 0.045, now + 0.42);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 1.3);
    });
  }

  // Crisp subtle digital data tick
  private triggerTick(): void {
    if (!this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.085);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  // Soft harmonic logo chime
  private triggerChime(): void {
    if (!this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    [587.33, 880.0].forEach((freq, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + i * 0.14);
      g.gain.linearRampToValueAtTime(0.075, now + i * 0.14 + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 2.3);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 2.4);
    });
  }
}

export const soundEngine = new DocumentarySoundEngine();

// Renders the exact same calm background music + SFX cues offline for sample-accurate MP4 export.
export async function renderSoundtrackOffline(
  durationSec: number,
  sampleRate = 48000,
): Promise<AudioBuffer> {
  const totalSamples = Math.ceil(durationSec * sampleRate);
  const ctx = new OfflineAudioContext(2, totalSamples, sampleRate);

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 18;
  comp.ratio.value = 3.5;
  comp.attack.value = 0.015;
  comp.release.value = 0.22;
  comp.connect(ctx.destination);

  const delay = ctx.createDelay(1.0);
  delay.delayTime.value = 0.42;
  const delayFilter = ctx.createBiquadFilter();
  delayFilter.type = 'lowpass';
  delayFilter.frequency.value = 920;
  const delayFeedback = ctx.createGain();
  delayFeedback.gain.value = 0.18;
  const delayWet = ctx.createGain();
  delayWet.gain.value = 0.16;

  delay.connect(delayFilter);
  delayFilter.connect(delayFeedback);
  delayFeedback.connect(delay);
  delayFilter.connect(delayWet);
  delayWet.connect(comp);

  const musicBus = ctx.createGain();
  musicBus.gain.setValueAtTime(0.34, 0);
  if (durationSec > 116.2) {
    musicBus.gain.setValueAtTime(0.34, 116.2);
    musicBus.gain.linearRampToValueAtTime(0.0, Math.min(durationSec, 119.8));
  } else if (durationSec > 2.5) {
    musicBus.gain.setValueAtTime(0.34, durationSec - 1.5);
    musicBus.gain.linearRampToValueAtTime(0.0, durationSec);
  }
  musicBus.connect(comp);
  musicBus.connect(delay);

  const sfxBus = ctx.createGain();
  sfxBus.gain.value = 0.96;
  sfxBus.connect(comp);

  const scheduleFeltPiano = (startAt: number, freq: number, gainPeak: number, dur: number) => {
    if (startAt >= durationSec) return;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(720, freq * 2.4), startAt);
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.15), startAt + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startAt);
    env.gain.linearRampToValueAtTime(gainPeak, startAt + 0.085);
    env.gain.exponentialRampToValueAtTime(gainPeak * 0.4, startAt + dur * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    filter.connect(env);
    env.connect(musicBus);

    [
      { mult: 1, amp: 0.9 },
      { mult: 2, amp: 0.1 },
    ].forEach((p) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * p.mult, startAt);
      const pg = ctx.createGain();
      pg.gain.value = p.amp;
      osc.connect(pg);
      pg.connect(filter);
      osc.start(startAt);
      osc.stop(Math.min(durationSec, startAt + dur + 0.06));
    });
  };

  const scheduleWarmString = (startAt: number, freq: number, gainPeak: number, dur: number) => {
    if (startAt >= durationSec) return;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(440, freq * 2.2);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startAt);
    env.gain.linearRampToValueAtTime(gainPeak, startAt + Math.min(2.2, dur * 0.35));
    env.gain.setValueAtTime(gainPeak * 0.85, startAt + dur * 0.6);
    env.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    filter.connect(env);
    env.connect(musicBus);

    [-1.5, 1.5].forEach((detune) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt);
      osc.detune.value = detune;
      const g = ctx.createGain();
      g.gain.value = 0.5;
      osc.connect(g);
      g.connect(filter);
      osc.start(startAt);
      osc.stop(Math.min(durationSec, startAt + dur + 0.08));
    });
  };

  // Schedule calm music sections across the exact requested duration
  const sections: Array<{
    start: number;
    end: number;
    prog: ChordBar[];
    barSec: number;
    notesPerBar: number;
    pianoGain: number;
    chordGain: number;
  }> = [
    { start: 0, end: 12, prog: PROGRESSION_OPENING, barSec: 8.0, notesPerBar: 1, pianoGain: 0.032, chordGain: 0.028 },
    { start: 12, end: 27, prog: PROGRESSION_CONTRADICTION, barSec: 7.5, notesPerBar: 2, pianoGain: 0.036, chordGain: 0.032 },
    { start: 27, end: 45, prog: PROGRESSION_DECADE, barSec: 6.4, notesPerBar: 2, pianoGain: 0.042, chordGain: 0.035 },
    { start: 45, end: 70, prog: PROGRESSION_DECADE, barSec: 6.2, notesPerBar: 2, pianoGain: 0.044, chordGain: 0.038 },
    { start: 70, end: 95, prog: PROGRESSION_REVELATION, barSec: 6.6, notesPerBar: 2, pianoGain: 0.048, chordGain: 0.044 },
    { start: 95, end: 112.2, prog: PROGRESSION_CONCLUSION, barSec: 8.0, notesPerBar: 1, pianoGain: 0.034, chordGain: 0.03 },
  ];

  sections.forEach((sec) => {
    if (sec.start >= durationSec) return;
    const end = Math.min(sec.end, durationSec);
    let barIdx = 0;
    for (let t = sec.start; t < end; t += sec.barSec) {
      const bar = sec.prog[barIdx % sec.prog.length];
      const bassHz = NOTE_HZ[bar.bass] ?? 73.42;
      scheduleWarmString(t, bassHz, sec.chordGain * 0.9, sec.barSec * 1.15);
      bar.chord.forEach((n) => {
        const hz = NOTE_HZ[n];
        if (hz) scheduleWarmString(t, hz, sec.chordGain * 0.55, sec.barSec * 1.12);
      });
      const stepDur = sec.barSec / sec.notesPerBar;
      for (let s = 0; s < sec.notesPerBar; s++) {
        const noteAt = t + s * stepDur;
        if (noteAt >= end) break;
        const hz = NOTE_HZ[bar.arp[s % bar.arp.length]];
        if (hz) scheduleFeltPiano(noteAt, hz, sec.pianoGain, stepDur * 1.65);
      }
      barIdx++;
    }
  });

  // Closing resolving chord in Scene 07
  if (durationSec > 112.2) {
    ['D2', 'A2', 'D3', 'Fs4', 'A3'].forEach((n, i) => {
      const hz = NOTE_HZ[n];
      if (!hz) return;
      const at = 112.2 + i * 0.18;
      if (i < 3) scheduleWarmString(at, hz, 0.042, 6.4);
      else scheduleFeltPiano(at, hz, 0.048, 5.2);
    });
  }

  // Schedule exact SFX cues
  const cues: Array<{ at: number; type: 'impact' | 'swell' | 'tick' | 'chime' }> = [
    { at: 0.9, type: 'chime' },
    { at: 12.1, type: 'swell' },
    { at: 17.5, type: 'tick' },
    { at: 27.1, type: 'impact' },
    { at: 45.1, type: 'swell' },
    { at: 48.0, type: 'tick' },
    { at: 51.1, type: 'tick' },
    { at: 54.2, type: 'tick' },
    { at: 57.3, type: 'tick' },
    { at: 60.4, type: 'tick' },
    { at: 63.5, type: 'tick' },
    { at: 66.6, type: 'tick' },
    { at: 70.1, type: 'impact' },
    { at: 78.1, type: 'impact' },
    { at: 86.6, type: 'impact' },
    { at: 95.1, type: 'swell' },
    { at: 112.4, type: 'chime' },
  ];

  cues.forEach((c) => {
    if (c.at >= durationSec) return;
    if (c.type === 'impact') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(102, c.at);
      osc.frequency.exponentialRampToValueAtTime(38, c.at + 1.1);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, c.at);
      g.gain.linearRampToValueAtTime(0.24, c.at + 0.022);
      g.gain.exponentialRampToValueAtTime(0.0001, c.at + 1.25);
      osc.connect(g);
      g.connect(sfxBus);
      osc.start(c.at);
      osc.stop(Math.min(durationSec, c.at + 1.3));
    } else if (c.type === 'swell') {
      [293.66, 440.0].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f * 0.96, c.at);
        osc.frequency.exponentialRampToValueAtTime(f, c.at + 0.55);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, c.at);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.065 : 0.045, c.at + 0.42);
        g.gain.exponentialRampToValueAtTime(0.0001, c.at + 1.25);
        osc.connect(g);
        g.connect(sfxBus);
        osc.start(c.at);
        osc.stop(Math.min(durationSec, c.at + 1.3));
      });
    } else if (c.type === 'tick') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, c.at);
      osc.frequency.exponentialRampToValueAtTime(440, c.at + 0.085);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, c.at);
      g.gain.linearRampToValueAtTime(0.055, c.at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, c.at + 0.12);
      osc.connect(g);
      g.connect(sfxBus);
      osc.start(c.at);
      osc.stop(Math.min(durationSec, c.at + 0.14));
    } else {
      [587.33, 880.0].forEach((freq, i) => {
        const at = c.at + i * 0.14;
        if (at >= durationSec) return;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, at);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(0.075, at + 0.035);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 2.3);
        osc.connect(g);
        g.connect(sfxBus);
        osc.start(at);
        osc.stop(Math.min(durationSec, at + 2.4));
      });
    }
  });

  return ctx.startRendering();
}
