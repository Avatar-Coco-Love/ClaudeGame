// Tiny synthesized sound kit. No asset files; everything is oscillators (and one seeded noise burst, S-53c crunch, D-148).
import { DEFAULT_VOLUME, MASTER_GAIN_MAX, RING_PITCH_STEP, BEAM_HUM, DEPOSIT_TICK, CHORD_NOTES } from './config.js';

export class Audio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = DEFAULT_VOLUME / 100; // 0-1 (settings volume / 100)
    this.beamOsc = null;
    this.beamHz = 92; // S-8: drops RING_PITCH_STEP semitones per depth ring
    this.last = {};
  }
  unlock() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; } // B-181: iOS also says 'interrupted' after a call or a lock
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.applyGain();
      this.master.connect(this.ctx.destination);
    } catch { this.ctx = null; }
  }
  applyGain() { if (this.master) this.master.gain.value = this.muted ? 0 : this.volume * MASTER_GAIN_MAX; }
  setMuted(m) { this.muted = m; this.applyGain(); }
  setVolume(v) { this.volume = Math.max(0, Math.min(1, v)); this.applyGain(); }
  tone(freq, dur, { type = 'sine', vol = 0.3, slide = 0, delay = 0, throttle = 0, key = null } = {}) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (throttle && key) {
      if (this.last[key] && now - this.last[key] < throttle) return;
      this.last[key] = now;
    }
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, now + delay);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), now + delay + dur);
    g.gain.setValueAtTime(0.0001, now + delay);
    g.gain.exponentialRampToValueAtTime(vol, now + delay + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
    o.connect(g); g.connect(this.master);
    o.start(now + delay); o.stop(now + delay + dur + 0.02);
  }
  setRing(r) {
    this.beamHz = 92 * Math.pow(2, -RING_PITCH_STEP * r / 12);
    if (this.beamOsc && this.ctx) this.beamOsc.o.frequency.setTargetAtTime(this.beamHz * 2, this.ctx.currentTime, 0.08);
  }
  // B-016: the hum was a constant sawtooth drone with a 13 Hz wobble (play-test: "very annoying"). Now a low-passed
  // triangle with a short soft onset that settles to a quiet bed; it lifts a little only while the beam touches something.
  beam(on) {
    if (!this.ctx) return;
    if (on && !this.beamOsc && !this.muted) {
      const H = BEAM_HUM, t = this.ctx.currentTime;
      const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      o.type = 'triangle'; o.frequency.value = this.beamHz * 2;
      f.type = 'lowpass'; f.frequency.value = H.lowpassHz; f.Q.value = 0.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(H.onsetGain, t + H.attackS);
      g.gain.setTargetAtTime(H.bedGain, t + H.attackS, H.settleS);
      o.connect(f); f.connect(g); g.connect(this.master);
      o.start(t);
      this.beamOsc = { o, g, contact: false, t0: t };
    } else if ((!on || this.muted) && this.beamOsc) {
      const { o, g } = this.beamOsc, t = this.ctx.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0, t, 0.03);
      o.stop(t + 0.2);
      this.beamOsc = null;
    }
  }
  // Called every beam frame: true while the beam is cutting a cell or hitting a Glitch.
  beamContact(c) {
    const b = this.beamOsc;
    if (!b || !this.ctx || b.contact === !!c) return;
    b.contact = !!c;
    // Never cancel the onset: retarget only from the end of the attack (cancelling everything would jump to gain 1).
    const at = Math.max(this.ctx.currentTime, b.t0 + BEAM_HUM.attackS + 0.001);
    b.g.gain.cancelScheduledValues(at);
    b.g.gain.setTargetAtTime(c ? BEAM_HUM.contactGain : BEAM_HUM.bedGain, at, BEAM_HUM.settleS);
  }
  break(kind) {
    const base = kind === 'lumen' ? 1047 : kind === 'tide' ? 784 : kind === 'calx' ? 587 : kind === 'prism' ? 880 : kind === 'shard' ? 660 : 220;
    this.tone(base, 0.12, { type: 'triangle', vol: 0.18, slide: -base * 0.4, throttle: 0.04, key: 'break' });
  }
  pickup(kind) {
    this.tone(kind === 'lumen' ? 1568 : kind === 'tide' ? 1175 : kind === 'calx' ? 880 : kind === 'prism' ? 1320 : 990, 0.07, { type: 'sine', vol: 0.12, throttle: 0.03, key: 'pickup' });
  }
  // B-017: a full hold (up to 140 items, one every 35 ms) used to beep ~14 times a second for ~5 s. Now each tick of one
  // deposit run is quieter than the last and the run goes silent after ~10 ticks; the closing arpeggio still plays.
  deposit(i) {
    if (!this.ctx || this.muted) return;
    const D = DEPOSIT_TICK, now = this.ctx.currentTime, last = this.last.dep;
    if (last !== undefined && now - last < D.throttle) return;
    this.depRun = last !== undefined && now - last < D.resetS ? (this.depRun || 0) + 1 : 0;
    this.last.dep = now;
    const vol = D.vol * Math.pow(D.decay, this.depRun);
    if (vol < D.minVol) return;
    const notes = [523, 659, 784, 1047];
    this.tone(notes[i % 4], 0.14, { type: 'sine', vol });
  }
  // S-4: a rising 3-note arpeggio when the hold is empty: one note per resource kind deposited, then a top note (max 3).
  depositDone(kinds) {
    const notes = [784, 988, 1319], n = Math.min(3, Math.max(1, kinds) + 1);
    for (let i = 0; i < n; i++) this.tone(notes[i], 0.18, { type: 'triangle', vol: 0.13, delay: 0.06 + i * 0.09 });
  }
  // S-66b: a feat done plays the arpeggio's top note once.
  feat() { this.tone(1319, 0.18, { type: 'triangle', vol: 0.13, delay: 0.3 }); }
  // S-4: a short rising sine sweep when the beam switches on (not repeated while it stays on).
  beamStart() { this.tone(330, 0.12, { type: 'sine', vol: 0.1, slide: 330 }); }
  // S-114a: a soft tick under a menu button (title, sheets, pause); quieter than a pickup.
  ui() { this.tone(740, 0.06, { type: 'sine', vol: 0.07, slide: 180, throttle: 0.05, key: 'ui' }); }
  upgrade() {
    [523, 784, 1047, 1568].forEach((f, i) => this.tone(f, 0.25, { type: 'triangle', vol: 0.14, delay: i * 0.07 }));
  }
  // S-9: a vault cache opens with a bright major chord (all three notes together), then a high sparkle.
  cache() {
    [523, 659, 784].forEach(f => this.tone(f, 0.5, { type: 'triangle', vol: 0.1 }));
    this.tone(2093, 0.25, { type: 'sine', vol: 0.08, delay: 0.12 });
  }
  scan() { this.tone(1200, 0.3, { type: 'sine', vol: 0.14, slide: -600 }); } // S-11 Scanner sweep 1200 -> 600 Hz
  scanCache() { this.tone(784, 0.16, { type: 'sine', vol: 0.07 }); } // S-12: the cache chord's top note, short, when the ping finds one
  // S-27: a dormant Spire comes into view: one soft low tone (a sine fifth, G3 + D4, slow fade), quieter than a cache.
  spire() { this.tone(196, 0.45, { type: 'sine', vol: 0.05 }); this.tone(294, 0.4, { type: 'sine', vol: 0.025, delay: 0.05 }); }
  // S-28: a facet flips: one short soft sine, higher when it turns on. A relit Spire: a rising 3-note sine (G4 B4 D5).
  echoBlink() { this.tone(988, 0.14, { type: 'sine', vol: 0.035, slide: -240 }); } // S-42: the Echo blinks back, soft
  facet(on) { this.tone(on ? 740 : 494, 0.12, { type: 'sine', vol: 0.06 }); }
  spireRelit() { [392, 494, 587].forEach((f, i) => this.tone(f, 0.3, { type: 'sine', vol: 0.07, delay: i * 0.1 })); }
  anomaly() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.16, { type: 'sine', vol: 0.06, slide: 120, delay: i * 0.06 })); } // S-35: a rising take tone
  anomalyEnd() { [784, 659, 523].forEach((f, i) => this.tone(f, 0.14, { type: 'sine', vol: 0.045, slide: -80, delay: 0.35 + i * 0.06 })); } // S-37: the take tone falling, after the deposit chime
  beacon(up = false) { this.tone(up ? 832 : 660, 0.22, { type: 'sine', vol: 0.07, slide: up ? 277 : 220 }); } // S-117a: joined, a third higher. // S-16: a soft rising placement tone
  geode() { [659, 880].forEach((f, i) => this.tone(f, 0.22, { type: 'sine', vol: 0.045, delay: i * 0.11 })); } // S-88b: a Geode grew, a soft two-note rise
  // S-89b: a struck chord cell rings one note (break order), a resolve all of the site's at once, a silence a low damped thud.
  // Every one under the pickup tick's peak (audio.cjs): the resolve's notes sum, so each is quiet.
  chordNote(k) { this.tone(CHORD_NOTES[k % CHORD_NOTES.length], 0.3, { type: 'sine', vol: 0.06 }); }
  chordResolve(n) { CHORD_NOTES.slice(0, n).forEach(f => this.tone(f, 0.45, { type: 'sine', vol: 0.025 })); }
  chordSilence() { this.tone(82, 0.3, { type: 'sine', vol: 0.07, slide: -30 }); }
  // S-91b: a seep floods a cell (≤ SEEP_RATE a second): a soft rising drip, its pitch stepping with the flood; one low settle
  // when the volume is used. Both under the chord note's peak (audio.cjs).
  seepDrip(n) { this.tone(620 + (n % 5) * 60, 0.08, { type: 'sine', vol: 0.03, slide: 160, throttle: 0.12, key: 'seep' }); }
  seepFull() { [587, 440].forEach((f, i) => this.tone(f, 0.35, { type: 'sine', vol: 0.035, delay: i * 0.14 })); }
  // S-92b: towing a bolide, a low soft hum (one tone every 0.7 s, under the chord note; audio.cjs), a soft knock as the line
  // goes taut (≤ 1 a second). Banking plays depositDone.
  bolideHum() { this.tone(98, 0.75, { type: 'sine', vol: 0.02, throttle: 0.7, key: 'tow' }); }
  bolideKnock() { this.tone(150, 0.12, { type: 'sine', vol: 0.05, slide: -50, throttle: 1, key: 'knock' }); }
  // S-94b2: a cold temper hit, a dull low tick (≤ 1 / 0.3 s); the key turning near a vein, a bright ring (both under the
  // chord note's peak, audio.cjs). The pay plays depositDone.
  temperDull() { this.tone(170, 0.06, { type: 'sine', vol: 0.035, slide: -40, throttle: 0.3, key: 'tdull' }); }
  temperKey() { this.tone(1319, 0.5, { type: 'sine', vol: 0.05 }); this.tone(1976, 0.35, { type: 'sine', vol: 0.015, delay: 0.03 }); }
  // S-99b1: a beam hit on a knot, a short warn tick (≤ 1 / 0.3 s, knotview.js); a shattered knot, a dull low crack. Both under
  // the chord note's peak (audio.cjs). A freed knot plays depositDone.
  knotTick() { this.tone(330, 0.05, { type: 'triangle', vol: 0.03, throttle: 0.3, key: 'ktick' }); }
  knotCrack() { this.tone(110, 0.22, { type: 'sine', vol: 0.045, slide: -60 }); this.tone(73, 0.3, { type: 'sine', vol: 0.02, delay: 0.02 }); }
  // S-102b: a seam cell cut in grain, a soft click; a beam held on an out-of-grain seam cell, a warn tick (≤ 1 / 0.3 s,
  // seamview.js); the clean cut, a two-note copper chime; a snap, a dry short crack. All under the chord note's peak (audio.cjs).
  seamClick() { this.tone(587, 0.04, { type: 'sine', vol: 0.03, throttle: 0.06, key: 'sclick' }); }
  seamTick() { this.tone(294, 0.05, { type: 'triangle', vol: 0.03, throttle: 0.3, key: 'stick' }); }
  seamChime() { this.tone(659, 0.4, { type: 'sine', vol: 0.05 }); this.tone(988, 0.45, { type: 'sine', vol: 0.03, delay: 0.09 }); }
  seamCrack() { this.tone(196, 0.1, { type: 'sine', vol: 0.05, slide: -110 }); this.tone(131, 0.12, { type: 'sine', vol: 0.025, delay: 0.015, slide: -50 }); }
  weave() { this.tone(880, 0.07, { type: 'sine', vol: 0.05, slide: -220 }); } // S-79a: a short soft knit as a cell is laid
  modeSwitch() { this.tone(520, 0.06, { type: 'sine', vol: 0.06 }); } // S-13: a short soft click when Q / ⟂ changes the beam
  // S-14: Pulse release, a soft low thump (sine, pitch drops) that grows with the charge; a fizzle is a faint short tick.
  pulse(charge) { this.tone(150, 0.2, { type: 'sine', vol: 0.04 + 0.06 * charge, slide: -80 }); }
  overheat() { this.tone(520, 0.4, { type: 'sine', vol: 0.05, slide: -340 }); this.tone(330, 0.35, { type: 'sine', vol: 0.03, slide: -200, delay: 0.05 }); } // S-48a: a soft falling hiss-sigh (sine only: no highs)
  // S-57b: a rift opens with a rising two-note glass chime (sine G5 then D6); it closes with the same falling, softer.
  riftOpen() { [784, 1175].forEach((f, i) => this.tone(f, 0.35, { type: 'sine', vol: 0.06, delay: i * 0.12 })); }
  riftClose() { [1175, 784].forEach((f, i) => this.tone(f, 0.3, { type: 'sine', vol: 0.035, delay: i * 0.12 })); }
  ventTell() { this.tone(110, 0.45, { type: 'sine', vol: 0.06, slide: 110, throttle: 0.4, key: 'vent' }); } // audit 109: a Kiln vent's tell, a soft low rising swell
  rippleTell() { this.tone(98, 0.5, { type: 'sine', vol: 0.05, slide: 40, throttle: 0.4, key: 'ripple' }); } // S-87c: a Ripple's tell, a low soft swell (vent tell's ceiling)
  pulseFizzle() { this.tone(360, 0.05, { type: 'sine', vol: 0.025 }); }
  // B-018: these two were square waves, the only buzzy (odd-harmonic-rich) sounds in the kit. Triangle keeps the pitch drop.
  hurt() { this.tone(160, 0.25, { type: 'triangle', vol: 0.16, slide: -90 }); }
  bossThump() { this.tone(70, 0.3, { type: 'sine', vol: 0.12, slide: -30, throttle: 0.5, key: 'bthump' }); } // S-60b: an awake boss's flare lands, a low thump
  bossSting() { this.tone(98, 0.5, { type: 'sine', vol: 0.08, throttle: 1, key: 'sting' }); this.tone(73, 0.6, { type: 'sine', vol: 0.07, delay: 0.2, throttle: 1, key: 'sting2' }); } // S-62: a boss wakes (Surge) / its first plate breaks (Drift): low two-note sting
  ember() { this.tone(440, 0.12, { type: 'triangle', vol: 0.06, slide: -180, throttle: 0.3, key: 'ember' }); } // S-60b: a boss lobs an ember (a Spitter shot, falling)
  spit() { this.tone(520, 0.12, { type: 'triangle', vol: 0.07, slide: 260, throttle: 0.3, key: 'spit' }); } // S-32: a Spitter fires
  /** S-53c: a Burrower bites the hold: a short low noise burst (lowpassed noise, seeded so it renders the same each time). */
  crunch() { this.noise(0.14, 260, 0.5, 12345); }
  /** A seeded noise burst `dur` s long through a lowpass at `lp` Hz, peaking at `vol` (S-53c crunch; S-103c2 snap). */
  noise(dur, lp, vol, seed, { throttle = 0, key = null } = {}) {
    if (!this.ctx || this.muted) return;
    const c = this.ctx, now = c.currentTime;
    if (throttle && key) { if (this.last[key] && now - this.last[key] < throttle) return; this.last[key] = now; }
    const n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    let r = seed; for (let i = 0; i < n; i++) { r = (r * 1103515245 + 12345) & 0x7fffffff; d[i] = r / 0x3fffffff - 1; }
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol, now + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.buffer = buf; src.connect(f); f.connect(g); g.connect(this.master); src.start(now); src.stop(now + dur + 0.02);
  }
  // S-103c2 the Triad (D-037; audio.cjs): a tether snaps (≤ 1 / 0.25 s), a Node re-knits (a rising two-note sine), the
  // rise tell (a low swell under the sting), the break (a falling three-note sine over a low thud). All under the sting.
  triadSnap() { this.noise(0.1, 600, 0.2, 777, { throttle: 0.25, key: 'tsnap' }); }
  triadKnit() { [392, 587].forEach((f, i) => this.tone(f, 0.18, { type: 'sine', vol: 0.04, delay: i * 0.09 })); }
  triadRise() { this.tone(87, 1.6, { type: 'sine', vol: 0.05, slide: 87, throttle: 1, key: 'trise' }); }
  triadBreak() { [587, 440, 294].forEach((f, i) => this.tone(f, 0.35, { type: 'sine', vol: 0.03, delay: i * 0.12 })); this.tone(65, 0.5, { type: 'sine', vol: 0.04, slide: -20 }); }
  // S-107c2 the Antipode (D-037; audio.cjs): the rise (a low turning tone under the sting), the shell opening on a pin (two
  // notes, ≤ 1 / 0.5 s), a bore (a dry tick), the undoing (a falling pair over a low thud). All under the sting.
  antiRise() { this.tone(98, 1.6, { type: 'sine', vol: 0.05, slide: -24, throttle: 1, key: 'arise' }); }
  antiOpen() {
    if (!this.ctx || this.muted) return; const now = this.ctx.currentTime;
    if (this.last.aopen && now - this.last.aopen < 0.5) return; this.last.aopen = now;
    [494, 370].forEach((f, i) => this.tone(f, 0.14, { type: 'sine', vol: 0.035, delay: i * 0.08 }));
  }
  antiBore() { this.noise(0.06, 500, 0.18, 919, { throttle: 0.2, key: 'abore' }); }
  antiUndone() { [523, 392, 262].forEach((f, i) => this.tone(f, 0.3, { type: 'sine', vol: 0.03, delay: i * 0.12 })); this.tone(73, 0.5, { type: 'sine', vol: 0.04, slide: -24 }); }
  hail() { [523, 698].forEach((f, i) => this.tone(f, 0.24, { type: 'sine', vol: 0.03, delay: i * 0.12 })); } // S-115b: a kind met for the first time, two soft notes
  workWake() { [294, 440, 587].forEach((f, i) => this.tone(f, 0.45, { type: 'sine', vol: 0.04, delay: i * 0.12 })); } // S-118a1: an old work wakes
  wanderGift() { [330, 494, 659].forEach((f, i) => this.tone(f, 0.6, { type: 'sine', vol: 0.04, delay: i * 0.18 })); } // S-118b: its gift, then its dive from a beam
  wanderDive() { this.tone(294, 0.7, { type: 'sine', vol: 0.05, slide: -180, throttle: 1, key: 'wdive' }); }
  enemyDie() { this.tone(420, 0.2, { type: 'triangle', vol: 0.11, slide: -300 }); }
  full() { this.tone(300, 0.18, { type: 'triangle', vol: 0.12, throttle: 1.2, key: 'full' }); }
}
