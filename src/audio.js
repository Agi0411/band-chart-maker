(function (global) {
  const BandChart = (global.BandChart = global.BandChart || {});

  const NOTE_SEMITONES = {
    C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
    'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
  };

  const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11];
  const ROMAN_MAP = { VII: 7, III: 3, VI: 6, IV: 4, II: 2, V: 5, I: 1 };

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function normalizeInstrumentKind(label) {
    let s = String(label || '').trim().toLowerCase();
    s = s.replace(/\s+(in|only|out)$/i, '').trim();
    if (s === 'roll cymbal' || s === 'rc') return 'roll-cymbal';
    if (s === 'crossstick' || s === 'cross stick' || /^dr(\b|\s*:)/.test(s) || s.includes('drum')) return 'drum';
    if (s === 'bs' || s === 'ba' || s.includes('bass')) return 'bass';
    if (s === 'pi' || s.includes('piano')) return 'piano';
    if (s === 'kb' || s.includes('key')) return 'kb';
    if (s === 'pd' || s.includes('pad')) return 'pad';
    if (s === 'ag' || s.includes('acoustic')) return 'ag';
    if (s === 'eg' || s.includes('electric')) return 'eg';
    return null;
  }

  function parseInstrumentCue(el) {
    const raw = String(el?.text || '').trim();
    const low = raw.toLowerCase();
    if (el?.cueRole === 'band-in' || low === 'band in') return { kind: 'band', role: 'band-in' };
    if (el?.cueRole === 'band-out' || low === 'band out') return { kind: 'band', role: 'band-out' };
    let role = el?.cueRole || 'in';
    if (!el?.cueRole) {
      if (/\bout\b/i.test(low)) role = 'out';
      else if (/\bonly\b/i.test(low)) role = 'only';
      else role = 'in';
    }
    return { kind: normalizeInstrumentKind(raw), role };
  }

  function parseKeyRootSemitone(keyStr) {
    let s = String(keyStr || 'C').trim();
    if (!s) return 0;
    s = s.replace(/^Key\s*=?\s*/i, '').trim();
    if (s.endsWith('m') && s.length >= 2) {
      s = s.slice(0, -1);
    }
    const m = s.match(/^([A-Ga-g])([#b]?)/);
    if (!m) return 0;
    const norm = m[1].toUpperCase() + (m[2] || '');
    return NOTE_SEMITONES[norm] !== undefined ? NOTE_SEMITONES[norm] : 0;
  }

  function jianpuToMidi(rawToken, keyRootSemitone, baseOctaveMidi = 60) {
    const parsed = BandChart.SVG.parseJianpuToken(rawToken);
    if (!parsed || !/^[1-7]$/.test(parsed.digit)) return null;
    const deg = Number(parsed.digit) - 1;
    let semi = MAJOR_INTERVALS[deg];
    if (parsed.accidental === '#') semi += 1;
    else if (parsed.accidental === 'b') semi -= 1;
    return baseOctaveMidi + keyRootSemitone + semi + parsed.octave * 12;
  }

  function parseDegreeOrLetterRoot(token, keyRootSemitone) {
    const mNum = token.match(/^([#b]?)([1-7])([#b]?)$/);
    if (mNum) {
      const sym = mNum[1] || mNum[3] || '';
      const acc = sym === '#' ? 1 : sym === 'b' ? -1 : 0;
      return keyRootSemitone + MAJOR_INTERVALS[Number(mNum[2]) - 1] + acc;
    }
    const mRom = token.match(/^([#b]?)(VII|III|VI|IV|II|V|I)([#b]?)$/);
    if (mRom) {
      const sym = mRom[1] || mRom[3] || '';
      const acc = sym === '#' ? 1 : sym === 'b' ? -1 : 0;
      return keyRootSemitone + MAJOR_INTERVALS[ROMAN_MAP[mRom[2]] - 1] + acc;
    }
    const mLet = token.match(/^([A-G])([#b]?)$/);
    if (mLet) {
      return NOTE_SEMITONES[mLet[1] + (mLet[2] || '')] ?? null;
    }
    return null;
  }

  function parseChordToMidis(rawChord, keyRootSemitone) {
    let s = String(rawChord || '').trim();
    if (!s) return null;

    let bassOffset = null;
    const slashIdx = s.indexOf('/');
    if (slashIdx > 0) {
      const bassPart = s.slice(slashIdx + 1).trim();
      s = s.slice(0, slashIdx).trim();
      bassOffset = parseDegreeOrLetterRoot(bassPart, keyRootSemitone);
    }

    let rootSemi = null;
    let rest = '';

    const numMatch = s.match(/^([#b]?)([1-7])([#b]?)(.*)$/);
    if (numMatch) {
      const acc = numMatch[1] || numMatch[3] || '';
      const deg = Number(numMatch[2]) - 1;
      rootSemi = keyRootSemitone + MAJOR_INTERVALS[deg] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0);
      rest = numMatch[4] || '';
    } else {
      const romMatch = s.match(/^([#b]?)(VII|III|VI|IV|II|V|I)([#b]?)(.*)$/);
      if (romMatch) {
        const acc = romMatch[1] || romMatch[3] || '';
        const deg = ROMAN_MAP[romMatch[2]] - 1;
        rootSemi = keyRootSemitone + MAJOR_INTERVALS[deg] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0);
        rest = romMatch[4] || '';
      } else {
        const letMatch = s.match(/^([A-G])([#b]?)(.*)$/);
        if (!letMatch) return null;
        const name = letMatch[1] + (letMatch[2] || '');
        if (NOTE_SEMITONES[name] === undefined) return null;
        rootSemi = NOTE_SEMITONES[name];
        rest = letMatch[3] || '';
      }
    }

    const q = rest.toLowerCase();
    let intervals = [0, 4, 7];
    if (q.startsWith('m7b5') || q.startsWith('ø')) {
      intervals = [0, 3, 6, 10];
    } else if (q.startsWith('maj9')) {
      intervals = [0, 4, 7, 11, 14];
    } else if (q.startsWith('maj7') || q.startsWith('△')) {
      intervals = [0, 4, 7, 11];
    } else if (q.startsWith('dim7')) {
      intervals = [0, 3, 6, 9];
    } else if (q.startsWith('dim')) {
      intervals = [0, 3, 6];
    } else if (q.startsWith('aug') || q.startsWith('+')) {
      intervals = [0, 4, 8];
    } else if (q.startsWith('7sus') || q.startsWith('sus7') || q.startsWith('9sus')) {
      intervals = [0, 5, 7, 10];
    } else if (q.startsWith('sus2')) {
      intervals = [0, 2, 7];
    } else if (q.startsWith('sus4') || q.startsWith('sus')) {
      intervals = [0, 5, 7];
    } else if (q.startsWith('m9')) {
      intervals = [0, 3, 7, 10, 14];
    } else if (q.startsWith('m7')) {
      intervals = [0, 3, 7, 10];
    } else if (q === 'm' || (q.startsWith('m') && !q.startsWith('maj'))) {
      intervals = [0, 3, 7];
    } else if (q.startsWith('7#5') || q.startsWith('7+')) {
      intervals = [0, 4, 8, 10];
    } else if (q.startsWith('7b5')) {
      intervals = [0, 4, 6, 10];
    } else if (q.startsWith('7')) {
      intervals = [0, 4, 7, 10];
    } else if (q.startsWith('add9')) {
      intervals = [0, 4, 7, 14];
    } else if (q.startsWith('add11')) {
      intervals = [0, 4, 7, 17];
    } else if (q.startsWith('9')) {
      intervals = [0, 4, 7, 10, 14];
    } else if (q.startsWith('6')) {
      intervals = [0, 4, 7, 9];
    }

    const rootMidi = 48 + ((rootSemi % 12) + 12) % 12;
    const midis = [];
    if (bassOffset !== null) {
      midis.push(36 + ((bassOffset % 12) + 12) % 12);
    } else {
      midis.push(rootMidi - 12);
    }
    for (const iv of intervals) {
      midis.push(rootMidi + iv);
    }
    return midis;
  }

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.noiseBuffer = null;
      this.drumKitMode = 'electronic'; // 'electronic' | 'acoustic'
      this.isPlaying = false;
      this.timers = [];
      this.activeNodes = new Set();
      this.onBarChange = null;
      this.onStop = null;
    }

    setDrumKitMode(mode) {
      this.drumKitMode = mode === 'acoustic' ? 'acoustic' : 'electronic';
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx({ latencyHint: 'interactive' });
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.78;
        this.masterGain.connect(this.ctx.destination);
        this.noiseBuffer = this.createNoiseBuffer();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    async ensureReady() {
      const ctx = this.ensureContext();
      if (!ctx) return null;
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch (_e) {
          // ignore
        }
      }
      return ctx;
    }

    createNoiseBuffer() {
      const sr = this.ctx.sampleRate;
      const len = sr * 1.2;
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    }

    trackNode(node, stopTime) {
      this.activeNodes.add(node);
      node.onended = () => this.activeNodes.delete(node);
      if (stopTime) {
        node.stop(stopTime);
      }
    }

    connectWithPan(node, panValue) {
      if (panValue !== 0 && this.ctx.createStereoPanner) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = panValue;
        node.connect(panner);
        panner.connect(this.masterGain);
      } else {
        node.connect(this.masterGain);
      }
    }

    playVoice(midi, time, duration, instrument = 'piano', velocity = 0.55) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const freq = midiToFreq(midi);
      const inst = normalizeInstrumentKind(instrument) || String(instrument || 'piano').toLowerCase();

      if (inst === 'piano') {
        const g = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(Math.min(5200, freq * 7), time);
        filter.frequency.exponentialRampToValueAtTime(Math.max(450, freq * 2.2), time + Math.min(duration, 0.7));

        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.type = 'triangle';
        o2.type = 'sine';
        o1.frequency.setValueAtTime(freq, time);
        o2.frequency.setValueAtTime(freq * 2, time);

        const g2 = ctx.createGain();
        g2.gain.value = 0.28;

        const sustainVol = velocity * 0.22;
        const decayEnd = time + Math.min(0.45, duration * 0.65);
        const holdEnd = time + Math.max(0.05, duration - 0.04);

        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(velocity * 0.48, time + 0.003);
        if (duration > 0.35) {
          g.gain.exponentialRampToValueAtTime(Math.max(0.02, sustainVol), decayEnd);
          g.gain.setValueAtTime(Math.max(0.02, sustainVol * 0.85), holdEnd);
          g.gain.exponentialRampToValueAtTime(0.001, time + duration + 0.08);
        } else {
          g.gain.exponentialRampToValueAtTime(0.001, time + Math.max(0.22, duration));
        }

        o1.connect(filter);
        o2.connect(g2);
        g2.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);

        o1.start(time);
        o2.start(time);
        this.trackNode(o1, time + duration + 0.12);
        this.trackNode(o2, time + duration + 0.12);
      } else if (inst === 'kb') {
        const g = ctx.createGain();
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.type = 'sine';
        o2.type = 'sine';
        o1.frequency.setValueAtTime(freq, time);
        o2.frequency.setValueAtTime(freq * 4, time);

        const tineGain = ctx.createGain();
        tineGain.gain.setValueAtTime(velocity * 0.25, time);
        tineGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(velocity * 0.44, time + 0.003);
        if (duration > 0.35) {
          g.gain.exponentialRampToValueAtTime(velocity * 0.3, time + 0.18);
          g.gain.setValueAtTime(velocity * 0.26, time + Math.max(0.2, duration - 0.04));
          g.gain.exponentialRampToValueAtTime(0.001, time + duration + 0.08);
        } else {
          g.gain.exponentialRampToValueAtTime(0.001, time + Math.max(0.32, duration));
        }

        o1.connect(g);
        o2.connect(tineGain);
        tineGain.connect(g);
        g.connect(this.masterGain);

        o1.start(time);
        o2.start(time);
        this.trackNode(o1, time + duration + 0.12);
        this.trackNode(o2, time + 0.16);
      } else if (inst === 'pad') {
        const g = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1350, time);
        filter.Q.value = 1.0;

        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.type = 'sawtooth';
        o2.type = 'sawtooth';
        o1.frequency.setValueAtTime(freq, time);
        o2.frequency.setValueAtTime(freq, time);
        o1.detune.value = -6;
        o2.detune.value = 6;

        const attack = Math.min(0.045, duration * 0.2);
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(velocity * 0.2, time + attack);
        g.gain.setValueAtTime(velocity * 0.18, time + Math.max(attack, duration - 0.1));
        g.gain.exponentialRampToValueAtTime(0.0008, time + duration + 0.2);

        o1.connect(filter);
        o2.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);

        o1.start(time);
        o2.start(time);
        this.trackNode(o1, time + duration + 0.24);
        this.trackNode(o2, time + duration + 0.24);
      } else if (inst === 'ag') {
        const g = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3600, time);
        filter.frequency.exponentialRampToValueAtTime(750, time + Math.min(1.6, Math.max(0.35, duration * 0.7)));

        const o1 = ctx.createOscillator();
        o1.type = 'triangle';
        o1.frequency.setValueAtTime(freq, time);
        const o2 = ctx.createOscillator();
        o2.type = 'sawtooth';
        o2.frequency.setValueAtTime(freq, time);
        const gSaw = ctx.createGain();
        gSaw.gain.value = 0.24;

        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(velocity * 0.46, time + 0.003);
        if (duration > 0.45) {
          g.gain.exponentialRampToValueAtTime(velocity * 0.16, time + Math.min(1.2, duration * 0.75));
          g.gain.exponentialRampToValueAtTime(0.001, time + Math.min(4.5, duration + 0.12));
        } else {
          g.gain.exponentialRampToValueAtTime(0.001, time + Math.min(0.85, duration + 0.12));
        }

        o1.connect(filter);
        o2.connect(gSaw);
        gSaw.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);

        o1.start(time);
        o2.start(time);
        this.trackNode(o1, time + duration + 0.16);
        this.trackNode(o2, time + duration + 0.16);
      } else if (inst === 'eg') {
        const g = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1500, time);
        filter.Q.value = 0.85;

        const o1 = ctx.createOscillator();
        o1.type = 'sawtooth';
        o1.frequency.setValueAtTime(freq, time);

        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(velocity * 0.4, time + 0.003);
        if (duration > 0.45) {
          g.gain.exponentialRampToValueAtTime(velocity * 0.18, time + Math.min(1.2, duration * 0.75));
          g.gain.exponentialRampToValueAtTime(0.001, time + Math.min(4.5, duration + 0.1));
        } else {
          g.gain.exponentialRampToValueAtTime(0.001, time + Math.min(0.7, duration + 0.08));
        }

        o1.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);

        o1.start(time);
        this.trackNode(o1, time + duration + 0.12);
      } else if (inst === 'bass') {
        const bassMidi = midi > 55 ? midi - 12 : midi;
        const bassFreq = midiToFreq(bassMidi);
        const g = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(750, time);
        filter.frequency.exponentialRampToValueAtTime(220, time + Math.min(0.32, duration));

        const o1 = ctx.createOscillator();
        o1.type = 'triangle';
        o1.frequency.setValueAtTime(bassFreq, time);

        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(velocity * 0.6, time + 0.003);
        g.gain.exponentialRampToValueAtTime(0.001, time + Math.max(0.2, duration));

        o1.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);

        o1.start(time);
        this.trackNode(o1, time + duration + 0.04);
      }
    }

    playChord(midis, time, duration, instrument = 'piano') {
      if (!midis || midis.length === 0) return;
      const inst = normalizeInstrumentKind(instrument) || String(instrument || 'piano').toLowerCase();
      if (inst === 'bass') {
        this.playVoice(midis[0], time, duration, 'bass', 0.65);
        return;
      }
      const strumStep = inst === 'ag' || inst === 'eg' ? 0.005 : 0;
      const vel = Math.max(0.32, 0.62 - midis.length * 0.04);
      midis.forEach((m, idx) => {
        this.playVoice(m, time + idx * strumStep, duration, inst, vel);
      });
    }

    playMetronome(isAccent, time) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(isAccent ? 1420 : 980, time);
      g.gain.setValueAtTime(isAccent ? 0.42 : 0.25, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
      o.connect(g);
      g.connect(this.masterGain);
      o.start(time);
      this.trackNode(o, time + 0.055);
    }

    playDrum(kind, time, vel = 0.62, kitModeOverride = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const mode = kitModeOverride || this.drumKitMode || 'electronic';
      if (mode === 'acoustic') {
        this.playAcousticDrum(kind, time, vel);
      } else {
        this.playElectronicDrum(kind, time, vel);
      }
    }

    playMetallicCymbal(time, dur, vel, baseFreqs, bpFreq, hpFreq, pan = 0) {
      const ctx = this.ctx;
      const gMix = ctx.createGain();
      gMix.gain.setValueAtTime(0.001, time);
      gMix.gain.linearRampToValueAtTime(vel, time + 0.004);
      gMix.gain.exponentialRampToValueAtTime(0.0008, time + dur);
      this.connectWithPan(gMix, pan);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(bpFreq, time);
      bp.Q.value = 1.4;
      bp.connect(gMix);

      baseFreqs.forEach((f) => {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(f, time);
        const og = ctx.createGain();
        og.gain.value = 0.14;
        osc.connect(og);
        og.connect(bp);
        osc.start(time);
        this.trackNode(osc, time + dur + 0.02);
      });

      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(hpFreq, time);
      const ng = ctx.createGain();
      ng.gain.value = 0.72;
      src.connect(hp);
      hp.connect(ng);
      ng.connect(gMix);
      src.start(time);
      this.trackNode(src, time + dur + 0.02);
    }

    playAcousticDrum(kind, time, vel = 0.62) {
      const ctx = this.ctx;
      if (kind === 'kick') {
        // Acoustic bass drum: warm shell punch + felt beater attack
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(118, time);
        o.frequency.exponentialRampToValueAtTime(48, time + 0.075);
        g.gain.setValueAtTime(vel * 0.95, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
        o.connect(g);
        g.connect(this.masterGain);
        o.start(time);
        this.trackNode(o, time + 0.3);

        // Beater click
        const clickSrc = ctx.createBufferSource();
        clickSrc.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1450, time);
        bp.Q.value = 1.6;
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(vel * 0.42, time);
        cg.gain.exponentialRampToValueAtTime(0.001, time + 0.022);
        clickSrc.connect(bp);
        bp.connect(cg);
        cg.connect(this.masterGain);
        clickSrc.start(time);
        this.trackNode(clickSrc, time + 0.03);
      } else if (kind === 'snare') {
        // Acoustic snare: dual shell overtones + bright bottom snare wires
        const shell1 = ctx.createOscillator();
        const shell2 = ctx.createOscillator();
        shell1.type = 'triangle';
        shell2.type = 'sine';
        shell1.frequency.setValueAtTime(188, time);
        shell1.frequency.exponentialRampToValueAtTime(126, time + 0.07);
        shell2.frequency.setValueAtTime(318, time);
        shell2.frequency.exponentialRampToValueAtTime(220, time + 0.05);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(vel * 0.48, time);
        sg.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
        shell1.connect(sg);
        shell2.connect(sg);
        sg.connect(this.masterGain);
        shell1.start(time);
        shell2.start(time);
        this.trackNode(shell1, time + 0.12);
        this.trackNode(shell2, time + 0.12);

        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(1800, time);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(vel * 0.54, time);
        ng.gain.exponentialRampToValueAtTime(0.001, time + 0.19);
        src.connect(hp);
        hp.connect(ng);
        ng.connect(this.masterGain);
        src.start(time);
        this.trackNode(src, time + 0.2);
      } else if (kind === 'crossstick') {
        // Natural maple/oak rim click
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const o3 = ctx.createOscillator();
        o1.type = 'triangle';
        o2.type = 'sine';
        o3.type = 'sine';
        o1.frequency.setValueAtTime(830, time);
        o2.frequency.setValueAtTime(1590, time);
        o3.frequency.setValueAtTime(2720, time);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1520, time);
        bp.Q.value = 2.8;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vel * 0.88, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.062);
        o1.connect(bp);
        o2.connect(bp);
        o3.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        o1.start(time);
        o2.start(time);
        o3.start(time);
        this.trackNode(o1, time + 0.07);
        this.trackNode(o2, time + 0.07);
        this.trackNode(o3, time + 0.07);

        const tap = ctx.createBufferSource();
        tap.buffer = this.noiseBuffer;
        const tapBp = ctx.createBiquadFilter();
        tapBp.type = 'bandpass';
        tapBp.frequency.setValueAtTime(2600, time);
        tapBp.Q.value = 3.2;
        const tg = ctx.createGain();
        tg.gain.setValueAtTime(vel * 0.55, time);
        tg.gain.exponentialRampToValueAtTime(0.001, time + 0.012);
        tap.connect(tapBp);
        tapBp.connect(tg);
        tg.connect(this.masterGain);
        tap.start(time);
        this.trackNode(tap, time + 0.016);
      } else if (kind === 'tom1' || kind === 'tom2' || kind === 'floorTom') {
        const map = {
          tom1: [208, 134, 0.24],
          tom2: [158, 96, 0.29],
          floorTom: [108, 62, 0.36],
        };
        const [fStart, fEnd, dur] = map[kind];
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.type = 'sine';
        o2.type = 'triangle';
        o1.frequency.setValueAtTime(fStart, time);
        o1.frequency.exponentialRampToValueAtTime(fEnd, time + dur * 0.55);
        o2.frequency.setValueAtTime(fStart * 1.52, time);
        o2.frequency.exponentialRampToValueAtTime(fEnd * 1.45, time + dur * 0.4);
        const g = ctx.createGain();
        g.gain.setValueAtTime(vel * 0.72, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + dur);
        o1.connect(g);
        o2.connect(g);
        g.connect(this.masterGain);
        o1.start(time);
        o2.start(time);
        this.trackNode(o1, time + dur + 0.03);
        this.trackNode(o2, time + dur + 0.03);
      } else if (kind === 'hihatClosed' || kind === 'hat') {
        this.playMetallicCymbal(time, 0.075, vel * 0.28, [315, 465, 680, 910, 1240], 8200, 6800, 0.12);
      } else if (kind === 'hihatOpen') {
        this.playMetallicCymbal(time, 0.38, vel * 0.32, [295, 445, 650, 880, 1180], 7600, 5600, 0.12);
      } else if (kind === 'crashL' || kind === 'crashR' || kind === 'crash') {
        const pan = kind === 'crashL' ? -0.6 : kind === 'crashR' ? 0.6 : 0;
        const shift = kind === 'crashR' ? 1.12 : 1.0;
        this.playMetallicCymbal(
          time,
          0.95,
          vel * 0.4,
          [260 * shift, 385 * shift, 540 * shift, 760 * shift, 1080 * shift],
          5400,
          3800,
          pan
        );
      } else if (kind === 'china') {
        this.playMetallicCymbal(time, 0.68, vel * 0.44, [245, 390, 610, 925, 1340], 3400, 2600, 0.35);
      } else if (kind === 'splash') {
        this.playMetallicCymbal(time, 0.42, vel * 0.36, [410, 595, 845, 1180, 1590], 7200, 5800, -0.25);
      } else if (kind === 'clap') {
        this.playElectronicDrum('clap', time, vel * 0.88);
      }
    }

    playElectronicDrum(kind, time, vel = 0.62) {
      const ctx = this.ctx;

      if (kind === 'kick') {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(145, time);
        o.frequency.exponentialRampToValueAtTime(46, time + 0.1);
        g.gain.setValueAtTime(vel * 0.9, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
        o.connect(g);
        g.connect(this.masterGain);
        o.start(time);
        this.trackNode(o, time + 0.24);
      } else if (kind === 'snare') {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1950, time);
        bp.Q.value = 0.7;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vel * 0.52, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        src.start(time);
        this.trackNode(src, time + 0.16);

        const body = ctx.createOscillator();
        const bg = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(190, time);
        body.frequency.exponentialRampToValueAtTime(110, time + 0.08);
        bg.gain.setValueAtTime(vel * 0.38, time);
        bg.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
        body.connect(bg);
        bg.connect(this.masterGain);
        body.start(time);
        this.trackNode(body, time + 0.1);
      } else if (kind === 'tom1' || kind === 'tom2' || kind === 'floorTom') {
        const freqMap = {
          tom1: [215, 132, 0.16],
          tom2: [165, 96, 0.2],
          floorTom: [115, 62, 0.26],
        };
        const [fStart, fEnd, dur] = freqMap[kind];
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(fStart, time);
        o.frequency.exponentialRampToValueAtTime(fEnd, time + dur * 0.7);
        g.gain.setValueAtTime(vel * 0.75, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + dur);
        o.connect(g);
        g.connect(this.masterGain);
        o.start(time);
        this.trackNode(o, time + dur + 0.02);
      } else if (kind === 'hihatClosed' || kind === 'hat') {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(7200, time);
        const g = ctx.createGain();
        g.gain.setValueAtTime(vel * 0.24, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.masterGain);
        src.start(time);
        this.trackNode(src, time + 0.055);
      } else if (kind === 'hihatOpen') {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(6200, time);
        const g = ctx.createGain();
        g.gain.setValueAtTime(vel * 0.28, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.26);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.masterGain);
        src.start(time);
        this.trackNode(src, time + 0.28);
      } else if (kind === 'crashL' || kind === 'crashR' || kind === 'crash') {
        const pan = kind === 'crashL' ? -0.6 : kind === 'crashR' ? 0.6 : 0;
        const hpFreq = kind === 'crashR' ? 4800 : 4100;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(hpFreq, time);
        const g = ctx.createGain();
        g.gain.setValueAtTime(vel * 0.36, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.72);
        src.connect(hp);
        hp.connect(g);
        this.connectWithPan(g, pan);
        src.start(time);
        this.trackNode(src, time + 0.75);
      } else if (kind === 'china') {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(3200, time);
        bp.Q.value = 1.8;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vel * 0.42, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.55);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        src.start(time);
        this.trackNode(src, time + 0.58);
      } else if (kind === 'splash') {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(6400, time);
        const g = ctx.createGain();
        g.gain.setValueAtTime(vel * 0.34, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.32);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.masterGain);
        src.start(time);
        this.trackNode(src, time + 0.34);
      } else if (kind === 'crossstick') {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.type = 'triangle';
        o2.type = 'sine';
        o1.frequency.setValueAtTime(1650, time);
        o2.frequency.setValueAtTime(920, time);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1450, time);
        bp.Q.value = 2.6;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vel * 0.85, time);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.048);
        o1.connect(bp);
        o2.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        o1.start(time);
        o2.start(time);
        this.trackNode(o1, time + 0.055);
        this.trackNode(o2, time + 0.055);
      } else if (kind === 'clap') {
        // Multi-burst handclap
        [0, 0.011, 0.022].forEach((offset, idx) => {
          const src = ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(1350, time + offset);
          bp.Q.value = 1.2;
          const g = ctx.createGain();
          const dur = idx === 2 ? 0.14 : 0.025;
          g.gain.setValueAtTime(vel * 0.45, time + offset);
          g.gain.exponentialRampToValueAtTime(0.001, time + offset + dur);
          src.connect(bp);
          bp.connect(g);
          g.connect(this.masterGain);
          src.start(time + offset);
          this.trackNode(src, time + offset + dur + 0.01);
        });
      }
    }

    stop() {
      const wasPlaying = this.isPlaying;
      this.isPlaying = false;
      this.timers.forEach((t) => clearTimeout(t));
      this.timers = [];
      for (const node of this.activeNodes) {
        try {
          node.stop();
        } catch (_e) {
          // ignore
        }
      }
      this.activeNodes.clear();
      this.onBarChange?.(null);
      if (wasPlaying) {
        this.onStop?.();
      }
    }

    async previewDrumPattern(pattern, tempo = 120, kitMode = null) {
      this.stop();
      const ctx = await this.ensureReady();
      if (!ctx) return;
      const bpm = Math.max(30, Math.min(260, Number(tempo) || 120));
      const sub32Sec = 60 / bpm / 8;
      const t0 = ctx.currentTime + 0.015;
      const mode = kitMode || this.drumKitMode || 'electronic';
      for (const piece of BandChart.DRUM_KIT_PIECES) {
        const arr = pattern[piece.id];
        if (!Array.isArray(arr)) continue;
        const mult = arr.length >= 32 ? 1 : 2;
        for (let s = 0; s < arr.length; s++) {
          if (arr[s]) {
            this.playDrum(piece.id, t0 + s * mult * sub32Sec, 0.65, mode);
          }
        }
      }
    }

    extractMelodySpans(pattern, totalSteps32 = 32) {
      if (!Array.isArray(pattern) || pattern.length === 0) return [];
      const mult = pattern.length >= 32 ? 1 : 2;
      const tokens = new Array(totalSteps32).fill(null);
      for (let s = 0; s < pattern.length; s++) {
        const st32 = s * mult;
        if (st32 >= totalSteps32) break;
        if (pattern[s]) tokens[st32] = String(pattern[s]).trim();
      }
      const events = [];
      let i = 0;
      while (i < totalSteps32) {
        const tok = tokens[i];
        if (!tok || tok === '-' || tok === '0') {
          i++;
          continue;
        }
        let end = i + 1;
        // Extend duration across trailing '-' dash beats or implicit beat grid up to next note/rest
        let hasDash = false;
        while (end < totalSteps32) {
          const nt = tokens[end];
          if (nt === '-') {
            hasDash = true;
            // Extend through the rest of this beat (next beat boundary = Math.ceil((end + 1) / 8) * 8)
            const beatEnd = Math.min(totalSteps32, Math.floor(end / 8) * 8 + 8);
            end++;
            while (end < beatEnd && (!tokens[end] || tokens[end] === '-')) end++;
            continue;
          }
          if (nt) break; // next note or explicit '0' rest stops hold
          if (hasDash) break;
          // Standard single-hit slot gap before next note (capped cleanly later)
          end++;
        }
        const span = hasDash ? end - i : Math.min(4, end - i);
        events.push({ startStep32: i, token: tok, spanSteps32: Math.max(2, span) });
        i = hasDash ? end : i + 1;
      }
      return events;
    }

    async previewMelodyPattern(pattern, keyStr = 'C', tempo = 120, instrument = 'piano') {
      this.stop();
      const ctx = await this.ensureReady();
      if (!ctx) return;
      const bpm = Math.max(30, Math.min(260, Number(tempo) || 120));
      const sub32Sec = 60 / bpm / 8;
      const rootSemi = parseKeyRootSemitone(keyStr);
      const t0 = ctx.currentTime + 0.015;
      const events = this.extractMelodySpans(pattern, 32);
      for (const ev of events) {
        const midi = jianpuToMidi(ev.token, rootSemi, 60);
        if (midi !== null) {
          this.playVoice(midi, t0 + ev.startStep32 * sub32Sec, ev.spanSteps32 * sub32Sec * 0.94, instrument, 0.65);
        }
      }
    }

    playCymbalRoll(time, duration = 1.6, vel = 0.5) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const hits = 14;
      const step = duration / hits;
      for (let i = 0; i < hits; i++) {
        const t = time + i * step;
        const swell = 0.08 + 0.92 * Math.pow((i + 1) / hits, 1.5);
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(4300, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(vel * swell * 0.22, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.masterGain);
        src.start(t);
        this.trackNode(src, t + 0.3);
      }
    }

    extractChordCompSpans(pattern32, totalSteps32 = 32) {
      if (!Array.isArray(pattern32) || pattern32.length === 0) return [];
      const mult = pattern32.length >= 32 ? 1 : 2;
      const steps = new Array(totalSteps32).fill(0); // 0=off, 1=hit, 2=hold
      for (let s = 0; s < pattern32.length; s++) {
        const val = pattern32[s];
        const code = val === 2 || val === 'hold' ? 2 : val === true || val === 1 || val === 'hit' ? 1 : 0;
        if (!code) continue;
        const st32 = s * mult;
        if (st32 >= totalSteps32) break;
        steps[st32] = code;
        if (mult === 2 && st32 + 1 < totalSteps32 && code === 2) {
          steps[st32 + 1] = 2;
        }
      }

      const hasExplicitHold = steps.includes(2);
      const events = [];
      let i = 0;
      while (i < totalSteps32) {
        if (steps[i] === 1) {
          let end = i + 1;
          while (end < totalSteps32 && steps[end] === 2) end++;
          events.push({ startStep32: i, spanSteps32: end - i, hasHold: end - i > 1, legacyOnly: !hasExplicitHold });
          i = end;
        } else if (steps[i] === 2) {
          // Orphan hold without preceding hit still initiates cleanly once
          let end = i + 1;
          while (end < totalSteps32 && steps[end] === 2) end++;
          events.push({ startStep32: i, spanSteps32: end - i, hasHold: end - i > 1, legacyOnly: false });
          i = end;
        } else {
          i++;
        }
      }
      return events;
    }

    async previewChordRhythmPattern(beatChords, pattern32, keyStr = 'C', tempo = 120, instrument = 'piano') {
      this.stop();
      const ctx = await this.ensureReady();
      if (!ctx) return;
      const bpm = Math.max(30, Math.min(260, Number(tempo) || 120));
      const sub32Sec = 60 / bpm / 8;
      const rootSemi = parseKeyRootSemitone(keyStr);
      const t0 = ctx.currentTime + 0.015;
      const inst = instrument === 'auto' || instrument === 'drum' ? 'piano' : instrument;
      const isEighthGrid = Array.isArray(beatChords) && beatChords.length >= 8;
      const spans = this.extractChordCompSpans(pattern32, 32);

      for (let idx = 0; idx < spans.length; idx++) {
        const sp = spans[idx];
        const nextSt32 = idx + 1 < spans.length ? spans[idx + 1].startStep32 : 32;
        let activeChord = (beatChords && beatChords.find(Boolean)) || '1';
        const maxSlot = isEighthGrid ? Math.floor(sp.startStep32 / 4) : Math.floor(sp.startStep32 / 8);
        for (let sl = 0; sl <= maxSlot; sl++) {
          if (beatChords && beatChords[sl]) activeChord = beatChords[sl];
        }
        const midis = parseChordToMidis(activeChord, rootSemi) || parseChordToMidis('1', rootSemi);
        let dur;
        if (sp.hasHold) {
          dur = Math.max(sub32Sec * 2.0, sp.spanSteps32 * sub32Sec * 0.96);
        } else if (sp.legacyOnly) {
          dur = Math.max(sub32Sec * 2.5, Math.min((nextSt32 - sp.startStep32) * sub32Sec * 0.88, sub32Sec * 7.2));
        } else {
          dur = sub32Sec * 2.2; // explicit crisp single dot when hold mode is active elsewhere or isolated tap
        }
        this.playChord(midis, t0 + sp.startStep32 * sub32Sec, dur, inst);
      }
    }

    async playPage(page, song, options = {}) {
      this.stop();
      const ctx = await this.ensureReady();
      if (!ctx) return;

      const G = BandChart.GRID;
      const layout = BandChart.computePageLayout(song);
      const timeline = BandChart.computeBarInstrumentTimeline(page, song, layout);
      const bpm = Math.max(30, Math.min(260, Number(song.tempo) || 120));
      const secPerQuarter = 60 / bpm;

      const selectedInstrument = options.instrument || 'auto';
      const drumKitMode = options.drumSoundMode || song?.drumSoundMode || this.drumKitMode || 'electronic';
      const withDrums = Boolean(options.withDrums);
      const withMetronome = Boolean(options.withMetronome);
      const startBarIndex = Math.max(0, Math.min(53, Number(options.startBarIndex) || 0));

      const bars = layout.bars.map((b) => ({
        index: b.index,
        row: b.row,
        bar: b.bar,
        left: b.left,
        right: b.right,
        top: b.top,
        bottom: b.bottom,
        width: b.width,
        height: b.height,
        skipped: timeline[b.index]?.skipped || false,
        items: [],
      }));

      for (const el of page.elements) {
        if (el.type === 'skip-bar') continue;
        const idx = BandChart.findNearestBarIndexForCoords(layout, el.x, el.y);
        const bar = bars[idx];
        if (!bar) continue;

        if (el.type === 'repeat') {
          const nearLeft = Math.abs(el.x - bar.left) <= 10;
          const nearRight = Math.abs(el.x - bar.right) <= 10;
          if (el.signId === 'repeat-start') {
            const targetIdx = nearRight && idx + 1 < bars.length && bars[idx + 1].row === bar.row ? idx + 1 : idx;
            bars[targetIdx].items.push({ ...el, _repeatStart: true });
          } else if (el.signId === 'repeat-end' || el.signId === 'final-bar' || el.signId === 'double-bar') {
            const targetIdx = nearLeft && idx > 0 && bars[idx - 1].row === bar.row ? idx - 1 : idx;
            bars[targetIdx].items.push({ ...el, _repeatEnd: el.signId === 'repeat-end' });
          } else if (el.signId === 'repeat-both') {
            if (nearRight && idx + 1 < bars.length && bars[idx + 1].row === bar.row) {
              bars[idx].items.push({ ...el, _repeatEnd: true });
              bars[idx + 1].items.push({ ...el, _repeatStart: true });
            } else if (nearLeft && idx > 0 && bars[idx - 1].row === bar.row) {
              bars[idx - 1].items.push({ ...el, _repeatEnd: true });
              bars[idx].items.push({ ...el, _repeatStart: true });
            } else {
              bars[idx].items.push({ ...el, _repeatStart: true, _repeatEnd: true });
            }
          } else {
            bars[idx].items.push(el);
          }
          continue;
        }

        if (el.type === 'volta') {
          bar.voltaStart = {
            label: String(el.label || '1.').trim(),
            spanBars: Math.max(1, Math.min(6, Number(el.spanBars) || 1)),
          };
        }
        bar.items.push(el);
      }

      let lastNonEmpty = -1;
      for (let i = 0; i < bars.length; i++) {
        if (bars[i].items.length > 0) lastNonEmpty = i;
      }

      if (lastNonEmpty === -1 || startBarIndex > lastNonEmpty) {
        // Preview 1 bar of the song's key chord/drums starting immediately
        const rootSemi = parseKeyRootSemitone(song.key || 'C');
        const midis = parseChordToMidis('1', rootSemi);
        const inst = selectedInstrument === 'auto' ? 'piano' : selectedInstrument;
        const t0 = ctx.currentTime + 0.015;
        this.isPlaying = true;
        this.onBarChange?.(bars[startBarIndex]);
        for (let beat = 0; beat < 4; beat++) {
          const bt = t0 + beat * secPerQuarter;
          if (withMetronome) this.playMetronome(beat === 0, bt);
          if (inst === 'drum' || withDrums) {
            this.playDrum(beat % 2 === 0 ? 'kick' : 'snare', bt);
            this.playDrum('hihatClosed', bt);
            this.playDrum('hihatClosed', bt + secPerQuarter * 0.5);
          }
        }
        if (inst !== 'drum') {
          this.playChord(midis, t0, secPerQuarter * 3.8, inst);
        }
        this.timers.push(setTimeout(() => this.stop(), secPerQuarter * 4 * 1000 + 80));
        return;
      }

      // Compute running key, time signature, and last chord up to startBarIndex
      let runningKeySemi = parseKeyRootSemitone(song.key || 'C');
      let runningBeats = 4;
      let runningDenom = 4;
      let lastChordMidis = parseChordToMidis('1', runningKeySemi);

      for (let i = 0; i < startBarIndex; i++) {
        if (bars[i].skipped) continue;
        const sorted = [...bars[i].items].sort((a, b) => a.x - b.x);
        for (const it of sorted) {
          if (it.type === 'modulation') runningKeySemi = parseKeyRootSemitone(it.keyText);
          else if (it.type === 'timesig') {
            runningBeats = Math.max(1, Math.min(12, Number(it.numerator) || 4));
            runningDenom = Math.max(2, Number(it.denominator) || 4);
          } else if (it.type === 'chord') {
            const m = parseChordToMidis(it.text, runningKeySemi);
            if (m) lastChordMidis = m;
          }
        }
      }

      const activeBars = this.buildPlaybackBarSequence(bars, startBarIndex, lastNonEmpty);
      if (activeBars.length === 0) return;

      this.isPlaying = true;
      let cursorTime = ctx.currentTime + 0.04;
      const totalStart = cursorTime;

      activeBars.forEach((barObj) => {
        const sortedItems = [...barObj.items].sort((a, b) => a.x - b.x);
        const tState = timeline[barObj.index];

        for (const it of sortedItems) {
          if (it.type === 'modulation') {
            runningKeySemi = parseKeyRootSemitone(it.keyText);
          } else if (it.type === 'timesig') {
            runningBeats = Math.max(1, Math.min(12, Number(it.numerator) || 4));
            runningDenom = Math.max(2, Number(it.denominator) || 4);
          }
        }

        const beatSec = runningDenom === 8 ? secPerQuarter * 0.5 : secPerQuarter;
        const barDuration = runningBeats * beatSec;
        const barStartTime = cursorTime;
        const sub16Sec = beatSec / 4;
        const sub32Sec = beatSec / 8;

        const uiDelayMs = Math.max(0, (barStartTime - ctx.currentTime) * 1000);
        this.timers.push(
          setTimeout(() => {
            if (!this.isPlaying) return;
            this.onBarChange?.(barObj);
          }, uiDelayMs)
        );

        // Metronome
        if (withMetronome) {
          for (let beat = 0; beat < runningBeats; beat++) {
            this.playMetronome(beat === 0, barStartTime + beat * beatSec);
          }
        }

        const playSustainChordComp = (pattern32, instKind, compChords, originT, totalSteps32) => {
          const spans = this.extractChordCompSpans(pattern32, totalSteps32);
          for (let idx = 0; idx < spans.length; idx++) {
            const sp = spans[idx];
            const nextSt32 = idx + 1 < spans.length ? spans[idx + 1].startStep32 : totalSteps32;
            const beatF = sp.startStep32 / 8;
            let chosen = compChords[0];
            for (const ce of compChords) {
              if (ce.beatPos <= beatF + 0.15) chosen = ce;
            }
            const midis = chosen ? chosen.midis : lastChordMidis;
            if (!midis) continue;
            const dur = sp.hasHold
              ? Math.max(sub32Sec * 2.0, sp.spanSteps32 * sub32Sec * 0.96)
              : sp.legacyOnly
              ? Math.max(sub32Sec * 2.2, (nextSt32 - sp.startStep32) * sub32Sec * 0.92)
              : sub32Sec * 2.2;
            this.playChord(midis, originT + sp.startStep32 * sub32Sec, dur, instKind);
          }
        };

        // Resolve sustained / inherited active instruments for this bar
        let playDrumsNow = false;
        let playRollCymbalNow = false;
        let activeDrumPattern = null;
        let activeCrossstickCue = false;
        let activeCrossstickBeat3Only = false;
        const barMelodies = [];
        const barChordComps = [];
        const activeCompInsts = [];

        const checkDrumLabelCue = (entry) => {
          if (!entry) return;
          const t = String(entry.text || '').toLowerCase();
          if (entry.drumPattern) activeDrumPattern = entry.drumPattern;
          if (/cross\s*stick|stick\s*3|stick\s*2/i.test(t)) {
            activeCrossstickCue = true;
            if (/stick\s*3\b/i.test(t) && !/2/.test(t)) activeCrossstickBeat3Only = true;
          }
        };

        if (selectedInstrument === 'auto') {
          if (tState && tState.explicitlyActivated) {
            if (!tState.bandMuted) {
              for (const entry of tState.activeMap.values()) {
                if (entry.kind === 'roll-cymbal') {
                  if (!entry.inherited) playRollCymbalNow = true;
                } else if (entry.kind === 'drum') {
                  playDrumsNow = true;
                  checkDrumLabelCue(entry);
                } else {
                  const instKind = entry.kind || 'piano';
                  if (entry.melodyMode === 'chord' && Array.isArray(entry.chordCompPattern) && entry.chordCompPattern.some(Boolean)) {
                    barChordComps.push({ pattern: entry.chordCompPattern, inst: instKind });
                  } else if (Array.isArray(entry.melodyPattern) && entry.melodyPattern.some(Boolean)) {
                    barMelodies.push({ pattern: entry.melodyPattern, inst: instKind });
                  } else if (!activeCompInsts.includes(instKind)) {
                    activeCompInsts.push(instKind);
                  }
                }
              }
            }
            if (withDrums && !tState.bandMuted && (!tState.onlyKey || tState.onlyKey === 'dr' || tState.onlyKey === 'drum')) {
              playDrumsNow = true;
            }
          } else {
            playDrumsNow = withDrums;
            activeCompInsts.push('piano');
          }
        } else if (selectedInstrument === 'drum') {
          playDrumsNow = true;
          checkDrumLabelCue(tState?.activeMap.get('dr') || tState?.activeMap.get('drum') || tState?.activeMap.get('crossstick'));
        } else {
          playDrumsNow = withDrums;
          checkDrumLabelCue(tState?.activeMap.get('dr') || tState?.activeMap.get('drum') || tState?.activeMap.get('crossstick'));
          activeCompInsts.push(selectedInstrument);
        }

        if (playRollCymbalNow) {
          this.playCymbalRoll(barStartTime, barDuration * 0.92, 0.55);
        }

        // Drum groove (custom 12-track 16/32-step pattern inherited across bars until Out / re-edited)
        if (playDrumsNow) {
          if (activeDrumPattern) {
            const maxSteps32 = Math.min(32, runningBeats * 8);
            for (const piece of BandChart.DRUM_KIT_PIECES) {
              const arr = activeDrumPattern[piece.id];
              if (!Array.isArray(arr)) continue;
              const mult = arr.length >= 32 ? 1 : 2;
              for (let s = 0; s < arr.length; s++) {
                const step32 = s * mult;
                if (step32 >= maxSteps32) break;
                if (arr[s]) {
                  this.playDrum(piece.id, barStartTime + step32 * sub32Sec, 0.65, drumKitMode);
                }
              }
            }
          } else {
            const backbeatKind = activeCrossstickCue ? 'crossstick' : 'snare';
            for (let beat = 0; beat < runningBeats; beat++) {
              const bt = barStartTime + beat * beatSec;
              if (beat === 0) this.playDrum('kick', bt, 0.72, drumKitMode);
              else if (runningBeats === 4 && beat === 2) {
                this.playDrum('kick', bt, 0.65, drumKitMode);
                if (activeCrossstickBeat3Only) this.playDrum('crossstick', bt, 0.68, drumKitMode);
              } else if (!activeCrossstickBeat3Only && runningBeats === 4 && (beat === 1 || beat === 3)) {
                this.playDrum(backbeatKind, bt, 0.62, drumKitMode);
              } else if (!activeCrossstickBeat3Only && runningBeats === 3 && beat > 0) {
                this.playDrum(backbeatKind, bt, 0.45, drumKitMode);
              } else if (!activeCrossstickBeat3Only && runningBeats === 6 && beat === 3) {
                this.playDrum(backbeatKind, bt, 0.6, drumKitMode);
              }
              this.playDrum('hihatClosed', bt, 0.42, drumKitMode);
              this.playDrum('hihatClosed', bt + beatSec * 0.5, 0.3, drumKitMode);
            }
          }
        }

        // Custom instrument melodies (persisted across subsequent bars until Out or edited)
        for (const mel of barMelodies) {
          const maxSteps32 = Math.min(32, runningBeats * 8);
          const events = this.extractMelodySpans(mel.pattern, maxSteps32);
          for (const ev of events) {
            const midi = jianpuToMidi(ev.token, runningKeySemi, 60);
            if (midi !== null) {
              this.playVoice(midi, barStartTime + ev.startStep32 * sub32Sec, ev.spanSteps32 * sub32Sec * 0.94, mel.inst, 0.64);
            }
          }
        }

        const chords = sortedItems.filter((i) => i.type === 'chord');
        const sixteenths = sortedItems.filter((i) => i.type === 'sixteenth');
        const jianpus = sortedItems.filter((i) => i.type === 'jianpu');
        const beatW = (barObj.width || G.barWidth) / runningBeats;
        const primaryInst = activeCompInsts[0] || 'piano';

        const playChordLayer = (midis, startT, dur) => {
          for (const instKind of activeCompInsts) {
            this.playChord(midis, startT, dur, instKind);
          }
        };

        const chordEvents = chords
          .map((c) => {
            const barW = barObj.width || G.barWidth;
            const slotsPerBar = Math.max(2, runningBeats * 2);
            const rawSlot = ((c.x - barObj.left) / barW) * slotsPerBar;
            // Quantize to visual 8th-note grid slot so chord playback locks onto metronome/drum beats
            const slotIdx = Math.max(0, Math.min(slotsPerBar - 1, Math.floor(Math.max(0, rawSlot + 0.08))));
            const beatPos = slotIdx * 0.5;
            const midis = parseChordToMidis(c.text, runningKeySemi);
            return { beatPos, midis, el: c };
          })
          .filter((e) => e.midis);

        for (const cc of barChordComps) {
          const maxSteps32 = Math.min(32, runningBeats * 8);
          playSustainChordComp(cc.pattern, cc.inst, chordEvents, barStartTime, maxSteps32);
        }

        if (chordEvents.length > 0 && activeCompInsts.length > 0) {
          const customRhythmOwner = chordEvents.find((ce) => Array.isArray(ce.el.chordRhythm) && ce.el.chordRhythm.some(Boolean));
          if (customRhythmOwner) {
            const rArr = customRhythmOwner.el.chordRhythm;
            const mult = rArr.length >= 32 ? 1 : 2;
            const maxSteps32 = Math.min(32, runningBeats * 8);
            for (let s = 0; s < rArr.length; s++) {
              const step32 = s * mult;
              if (step32 >= maxSteps32) break;
              if (!rArr[s]) continue;
              const beatF = step32 / 8;
              let chosen = chordEvents[0];
              for (const ce of chordEvents) {
                if (ce.beatPos <= beatF + 0.15) chosen = ce;
              }
              lastChordMidis = chosen.midis;
              playChordLayer(chosen.midis, barStartTime + step32 * sub32Sec, sub32Sec * 3.2);
            }
          } else {
            chordEvents.forEach((ce, idx) => {
              lastChordMidis = ce.midis;
              const nextBeat = idx + 1 < chordEvents.length ? chordEvents[idx + 1].beatPos : runningBeats;
              const dur = Math.max(0.18, (nextBeat - ce.beatPos) * beatSec * 0.92);
              const evTime = barStartTime + ce.beatPos * beatSec;
              const matching16 = sixteenths.find((s) => Math.abs((s.x - barObj.left) / beatW - Math.floor(ce.beatPos) - 0.5) < 0.6);
              if (matching16 && matching16.patternId !== '0' && (!matching16.scales || !matching16.scales.some(Boolean))) {
                const slots = BandChart.SVG.getPatternNoteSlots(matching16.patternId);
                const beatAnchorTime =
                  ce.beatPos % 1 === 0 ? evTime : barStartTime + Math.floor(ce.beatPos) * beatSec;
                slots.forEach((slotIdx) => {
                  playChordLayer(ce.midis, beatAnchorTime + slotIdx * sub16Sec, sub16Sec * 1.6);
                });
              } else {
                playChordLayer(ce.midis, evTime, dur);
              }
            });
          }
        } else if (sixteenths.length === 0 && jianpus.length === 0 && song.defaultWholeRest === false && activeCompInsts.length > 0 && lastChordMidis) {
          playChordLayer(lastChordMidis, barStartTime, barDuration * 0.92);
        }

        for (const sx of sixteenths) {
          if (sx.patternId === '0') continue;
          const beatIdx = Math.max(0, Math.min(runningBeats - 1, Math.floor((sx.x - barObj.left) / beatW)));
          const slots = BandChart.SVG.getPatternNoteSlots(sx.patternId);
          const scales = Array.isArray(sx.scales) ? sx.scales : [];
          const hasScales = scales.some((t) => String(t || '').trim() !== '');
          const beatTime = barStartTime + beatIdx * beatSec;

          if (hasScales) {
            slots.forEach((slotIdx, i) => {
              const token = scales[i];
              const midi = jianpuToMidi(token, runningKeySemi, 60);
              if (midi !== null) {
                this.playVoice(midi, beatTime + slotIdx * sub16Sec, sub16Sec * 1.8, primaryInst, 0.65);
              }
            });
          } else if (chordEvents.length === 0 && lastChordMidis && activeCompInsts.length > 0) {
            slots.forEach((slotIdx) => {
              playChordLayer(lastChordMidis, beatTime + slotIdx * sub16Sec, sub16Sec * 1.4);
            });
          }
        }

        for (const jp of jianpus) {
          const fracBeat = Math.max(0, Math.min(runningBeats - 0.1, (jp.x - barObj.left) / beatW));
          const midi = jianpuToMidi(jp.text, runningKeySemi, 60);
          if (midi !== null) {
            this.playVoice(midi, barStartTime + fracBeat * beatSec, beatSec * 0.75, primaryInst, 0.68);
          }
        }

        cursorTime += barDuration;
      });

      const totalMs = Math.max(100, (cursorTime - totalStart + 0.15) * 1000);
      this.timers.push(
        setTimeout(() => {
          this.stop();
        }, totalMs)
      );
    }

    /**
     * Expands bars from startBarIndex..lastNonEmpty into exact playback order,
     * honoring skip-bar, repeat-start (||:), repeat-end (:||), repeat-both (:||:),
     * 1./2. volta endings, Segno / D.S. al Coda / To Coda / Coda, and D.C. al Fine / Fine.
     */
    buildPlaybackBarSequence(bars, startBarIndex = 0, lastNonEmpty = bars.length - 1) {
      if (!Array.isArray(bars) || lastNonEmpty < startBarIndex) return [];

      let segnoBarIdx = null;
      let codaBarIdx = null;
      let repeatStartBar = 0;

      for (let i = 0; i <= lastNonEmpty; i++) {
        const items = bars[i].items || [];
        for (const it of items) {
          if (it.type === 'repeat') {
            if (it.signId === 'segno' && segnoBarIdx === null) segnoBarIdx = i;
            if (it.signId === 'coda' && codaBarIdx === null) codaBarIdx = i;
            if (i < startBarIndex && (it._repeatStart || it.signId === 'repeat-start')) {
              repeatStartBar = i;
            }
          }
        }
      }

      const seq = [];
      const repeatedEnds = new Set();
      const jumpedDS = new Set();
      let voltaPass = 1;
      let alCodaActive = false;
      let alFineActive = false;
      let cur = startBarIndex;
      const maxSteps = Math.max(64, (lastNonEmpty + 1) * 6);

      while (cur >= 0 && cur <= lastNonEmpty && seq.length < maxSteps) {
        const bar = bars[cur];
        if (!bar || bar.skipped) {
          cur++;
          continue;
        }

        // Skip earlier volta ending (e.g. 1.) when on pass >= 2
        if (bar.voltaStart) {
          const vLbl = bar.voltaStart.label || '';
          const matchNum = vLbl.match(/^(\d+)/);
          const vPass = matchNum ? Number(matchNum[1]) : 1;
          if (voltaPass > vPass && cur + bar.voltaStart.spanBars <= lastNonEmpty) {
            cur += bar.voltaStart.spanBars;
            continue;
          }
          if (vPass >= 2 && voltaPass >= 2) {
            voltaPass = 1; // exited repeat loop onto final ending
          }
        }

        const items = bar.items || [];
        let hasRepeatStart = false;
        let hasRepeatEnd = false;
        let hasDS = false;
        let hasDC = false;
        let hasToCoda = false;
        let hasFine = false;

        for (const it of items) {
          if (it.type !== 'repeat') continue;
          if (it._repeatStart || it.signId === 'repeat-start') hasRepeatStart = true;
          if (it._repeatEnd || it.signId === 'repeat-end') hasRepeatEnd = true;
          if (it.signId === 'ds') hasDS = true;
          if (it.signId === 'dc') hasDC = true;
          if (it.signId === 'to-coda') hasToCoda = true;
          if (it.signId === 'fine') hasFine = true;
        }

        if (hasRepeatStart) {
          repeatStartBar = cur;
        }

        seq.push(bar);

        if (alFineActive && hasFine) {
          break;
        }
        if (alCodaActive && hasToCoda && codaBarIdx !== null) {
          alCodaActive = false;
          cur = codaBarIdx;
          continue;
        }
        if (hasRepeatEnd && !repeatedEnds.has(cur)) {
          repeatedEnds.add(cur);
          voltaPass = 2;
          cur = repeatStartBar;
          continue;
        }
        if (hasDS && !jumpedDS.has(cur)) {
          jumpedDS.add(cur);
          repeatedEnds.clear();
          voltaPass = 1;
          alCodaActive = true;
          alFineActive = true;
          cur = segnoBarIdx !== null ? segnoBarIdx : 0;
          continue;
        }
        if (hasDC && !jumpedDS.has(cur)) {
          jumpedDS.add(cur);
          repeatedEnds.clear();
          voltaPass = 1;
          alCodaActive = true;
          alFineActive = true;
          cur = 0;
          continue;
        }

        cur++;
      }

      return seq;
    }

    auditionJianpu(token, keyStr, instrument = 'piano') {
      const semi = parseKeyRootSemitone(keyStr || 'C');
      const midi = jianpuToMidi(token, semi, 60);
      if (midi !== null) {
        const ctx = this.ensureContext();
        if (!ctx) return;
        const inst = instrument === 'auto' || instrument === 'drum' ? 'piano' : instrument;
        this.playVoice(midi, ctx.currentTime + 0.005, 0.3, inst, 0.6);
      }
    }
  }

  BandChart.Audio = {
    AudioEngine,
    normalizeInstrumentKind,
    parseKeyRootSemitone,
    jianpuToMidi,
    parseChordToMidis,
  };
})(window);
