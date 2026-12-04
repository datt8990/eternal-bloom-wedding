// Multi-Instrument Polyphonic Wedding Audio Engine
// Supports Custom Uploaded/URL MP3 Tracks + 10 Unmistakably Distinct Instrument & Rhythm Arrangements

const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function noteToFreq(note) {
  if (!note) return 0;
  if (typeof note === 'number') return note;
  const m = String(note).match(/^([A-G])([#b]?)(-?\d)$/);
  if (!m) return 440;
  let semi = SEMITONES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  const octave = parseInt(m[3], 10);
  const midi = (octave + 1) * 12 + semi;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Each track runs on an 8th-note or Waltz 6-step bar grid with distinct tempo, meter, swing & instrument voices
const TRACK_ARRANGEMENTS = [
  // 0: Thiên Đường Với Người Thương — Expressive V-Pop Romantic Piano & Warm Strings (F Major, 4/4 Ballad)
  {
    name: 'vpop-ballad-piano',
    tempoMs: 255,
    leadVoice: 'piano',
    arpVoice: 'piano',
    bassVoice: 'pad',
    padVoice: 'pad',
    arpMode: 'alberti',
    bars: [
      { bass: 'F2', triad: ['F3', 'A3', 'C4', 'G4'], melody: ['A4', 'C5', 'F5', null, 'E5', 'C5', 'D5', null] },
      { bass: 'C2', triad: ['G3', 'C4', 'E4', 'G4'], melody: ['C5', null, 'G4', 'A4', 'C5', 'D5', 'E5', null] },
      { bass: 'D2', triad: ['F3', 'A3', 'D4', 'F4'], melody: ['D5', 'F5', 'A5', null, 'G5', 'F5', 'D5', null] },
      { bass: 'Bb1', triad: ['F3', 'Bb3', 'D4', 'F4'], melody: ['D5', 'C5', 'Bb4', null, 'A4', 'G4', 'F4', null] },
    ],
  },
  // 1: Bản Tình Ca Ánh Trăng — Viennese 3/4 Orchestral Waltz ("Boom - Ching - Ching", D Major)
  {
    name: 'viennese-waltz-3-4',
    tempoMs: 270,
    leadVoice: 'piano',
    arpVoice: 'celesta',
    bassVoice: 'cello',
    padVoice: 'pad',
    arpMode: 'waltz-34', // 6 eighth-steps per bar: 1 & 2 & 3 &
    bars: [
      { bass: 'D2', triad: ['F#4', 'A4', 'D5'], melody: ['A5', null, 'F#5', null, 'D5', null] },
      { bass: 'A1', triad: ['E4', 'A4', 'C#5'], melody: ['E5', null, 'C#5', null, 'A4', null] },
      { bass: 'B1', triad: ['D4', 'F#4', 'B4'], melody: ['F#5', null, 'D5', null, 'B4', 'C#5'] },
      { bass: 'G1', triad: ['D4', 'G4', 'B4'], melody: ['D5', null, 'B4', 'A4', 'G4', null] },
      { bass: 'A1', triad: ['E4', 'G4', 'C#5'], melody: ['A4', 'B4', 'C#5', 'D5', 'E5', null] },
      { bass: 'D2', triad: ['F#4', 'A4', 'D5'], melody: ['F#5', null, 'D5', null, null, null] },
    ],
  },
  // 2: 50 Năm Về Sau — Warm Plucked Acoustic Guitar Fingerstyle (Travis Picking, G Major)
  {
    name: 'acoustic-guitar-fingerstyle',
    tempoMs: 235,
    leadVoice: 'guitar',
    arpVoice: 'guitar',
    bassVoice: 'guitar',
    padVoice: null,
    arpMode: 'fingerpick',
    bars: [
      { bass: 'G2', triad: ['D3', 'G3', 'B3', 'D4'], melody: [null, 'B4', null, 'D5', null, 'B4', 'A4', null] },
      { bass: 'D2', triad: ['A3', 'D4', 'F#4', 'A4'], melody: [null, 'A4', null, 'F#4', null, 'D4', 'E4', null] },
      { bass: 'E2', triad: ['B3', 'E4', 'G4', 'B4'], melody: [null, 'G4', null, 'B4', null, 'E5', 'D5', null] },
      { bass: 'C2', triad: ['G3', 'C4', 'E4', 'G4'], melody: [null, 'E4', 'G4', 'C5', null, 'B4', 'A4', 'G4'] },
    ],
  },
  // 3: Ngày Đầu Tiên — Radiant Celesta Music Box & Bright Processional Piano (Bb Major)
  {
    name: 'radiant-celesta-bells',
    tempoMs: 245,
    leadVoice: 'celesta',
    arpVoice: 'piano',
    bassVoice: 'pad',
    padVoice: 'pad',
    arpMode: 'broken-up',
    bars: [
      { bass: 'Bb2', triad: ['F3', 'Bb3', 'D4', 'F4'], melody: ['F5', 'G5', 'Bb5', null, 'D6', 'C6', 'Bb5', null] },
      { bass: 'F2', triad: ['F3', 'A3', 'C4', 'F4'], melody: ['A5', null, 'F5', 'G5', 'A5', 'Bb5', 'C6', null] },
      { bass: 'G2', triad: ['G3', 'Bb3', 'D4', 'G4'], melody: ['Bb5', null, 'G5', 'A5', 'Bb5', null, 'G5', null] },
      { bass: 'Eb2', triad: ['G3', 'Bb3', 'Eb4', 'G4'], melody: ['G5', 'Bb5', 'Eb6', null, 'D6', 'C6', 'Bb5', null] },
    ],
  },
  // 4: Cưới Hồng Chốt Nhà — Cheerful Joyful Marimba & Staccato Ceremony Bounce (G Major, Fast Upbeat)
  {
    name: 'joyful-marimba-march',
    tempoMs: 182,
    leadVoice: 'marimba',
    arpVoice: 'marimba',
    bassVoice: 'piano',
    padVoice: null,
    brushPerc: true,
    arpMode: 'staccato-bounce',
    bars: [
      { bass: 'G2', triad: ['G3', 'B3', 'D4', 'G4'], melody: ['D5', 'E5', 'G5', null, 'B5', 'G5', 'E5', 'D5'] },
      { bass: 'C3', triad: ['G3', 'C4', 'E4', 'G4'], melody: ['E5', null, 'C5', 'D5', 'E5', 'G5', 'A5', null] },
      { bass: 'A2', triad: ['A3', 'C4', 'E4', 'G4'], melody: ['G5', 'E5', 'C5', null, 'D5', 'E5', 'G5', null] },
      { bass: 'D2', triad: ['A3', 'D4', 'F#4', 'A4'], melody: ['F#5', null, 'D5', 'E5', 'F#5', 'A5', 'G5', null] },
    ],
  },
  // 5: Beautiful In White — Classic Pachelbel's Canon in C (Cathedral Organ + Grand Piano)
  {
    name: 'bridal-canon-organ',
    tempoMs: 268,
    leadVoice: 'piano',
    arpVoice: 'piano',
    bassVoice: 'organ',
    padVoice: 'organ',
    arpMode: 'canon',
    bars: [
      { bass: 'C2', triad: ['C4', 'E4', 'G4', 'C5'], melody: ['E5', null, null, null, 'D5', null, null, null] },
      { bass: 'G1', triad: ['B3', 'D4', 'G4', 'B4'], melody: ['B4', null, null, null, null, null, null, null] },
      { bass: 'A1', triad: ['A3', 'C4', 'E4', 'A4'], melody: ['C5', null, null, null, null, null, null, null] },
      { bass: 'E2', triad: ['G3', 'B3', 'E4', 'G4'], melody: ['G4', null, null, null, null, null, null, null] },
      { bass: 'F2', triad: ['F3', 'A3', 'C4', 'F4'], melody: ['A4', null, null, null, 'C5', null, null, null] },
      { bass: 'C2', triad: ['G3', 'C4', 'E4', 'G4'], melody: ['G4', null, null, null, 'E5', 'D5', 'C5', 'B4'] },
      { bass: 'F2', triad: ['A3', 'C4', 'F4', 'A4'], melody: ['A4', null, 'F4', 'G4', 'A4', null, 'F5', 'E5'] },
      { bass: 'G2', triad: ['B3', 'D4', 'G4', 'B4'], melody: ['D5', null, 'G5', 'F5', 'D5', null, 'B4', null] },
    ],
  },
  // 6: Hẹn Ước Trăm Năm — Deep Cinema Cello Score & Echoing Piano (Eb Major, Slow Dramatic)
  {
    name: 'cinema-cello-strings',
    tempoMs: 365,
    leadVoice: 'piano',
    arpVoice: null,
    bassVoice: 'cello',
    padVoice: 'pad',
    arpMode: 'cinema-swell',
    bars: [
      { bass: 'Eb2', triad: ['Bb3', 'Eb4', 'G4'], melody: ['G5', null, null, 'Bb5', null, null, 'Eb5', null] },
      { bass: 'C2', triad: ['G3', 'C4', 'Eb4'], melody: [null, null, 'Eb5', 'F5', 'G5', null, null, null] },
      { bass: 'Ab1', triad: ['Ab3', 'C4', 'Eb4'], melody: ['C5', null, 'Eb5', 'Ab5', null, null, 'G5', null] },
      { bass: 'Bb1', triad: ['F3', 'Bb3', 'D4'], melody: ['F5', null, null, 'D5', null, null, 'Bb4', null] },
    ],
  },
  // 7: Sakura Promise — Kyoto Plucked Koto / Eastern Harp Pentatonic (D Pentatonic)
  {
    name: 'kyoto-koto-pentatonic',
    tempoMs: 225,
    leadVoice: 'koto',
    arpVoice: 'koto',
    bassVoice: 'pad',
    padVoice: null,
    arpMode: 'koto-gliss',
    bars: [
      { bass: 'D2', triad: ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5'], melody: ['A5', null, 'F#5', 'E5', 'D5', null, 'E5', 'F#5'] },
      { bass: 'B1', triad: ['B3', 'D4', 'E4', 'F#4', 'A4', 'B4'], melody: ['F#5', null, 'D5', null, 'B4', 'D5', 'E5', null] },
      { bass: 'G1', triad: ['G3', 'A3', 'B3', 'D4', 'E4', 'G4'], melody: ['D5', 'E5', 'F#5', null, 'A5', null, 'F#5', null] },
      { bass: 'A1', triad: ['A3', 'B3', 'D4', 'E4', 'F#4', 'A4'], melody: ['E5', null, 'D5', 'B4', 'A4', null, null, null] },
    ],
  },
  // 8: Candlelight Nocturne — Late-Night Swung Jazz Lounge Felt Piano (A Minor 9th)
  {
    name: 'midnight-jazz-felt',
    tempoMs: 295,
    swingRatio: 0.24,
    leadVoice: 'piano-felt',
    arpVoice: 'piano-felt',
    bassVoice: 'cello',
    padVoice: null,
    brushPerc: true,
    arpMode: 'jazz-comp',
    bars: [
      { bass: 'A2', triad: ['G3', 'B3', 'C4', 'E4'], melody: [null, 'E5', null, 'C5', 'B4', null, 'A4', null] },
      { bass: 'D2', triad: ['F3', 'A3', 'C4', 'E4'], melody: ['F5', null, 'E5', 'D5', null, 'C5', 'A4', null] },
      { bass: 'G2', triad: ['F3', 'A3', 'B3', 'E4'], melody: [null, 'B4', 'D5', 'E5', null, 'D5', 'B4', null] },
      { bass: 'C2', triad: ['E3', 'G3', 'B3', 'D4'], melody: ['E5', null, 'D5', null, 'B4', null, 'G4', null] },
    ],
  },
  // 9: Ordinary Morning — Minimalist Vintage Rhodes Electric Piano & Chill Groove (Fmaj7)
  {
    name: 'ordinary-rhodes-cafe',
    tempoMs: 250,
    leadVoice: 'rhodes',
    arpVoice: 'rhodes',
    bassVoice: 'guitar',
    padVoice: null,
    arpMode: 'rhodes-chill',
    bars: [
      { bass: 'F2', triad: ['A3', 'C4', 'E4', 'G4'], melody: ['E5', null, 'C5', null, 'A4', 'C5', null, null] },
      { bass: 'G2', triad: ['B3', 'D4', 'E4', 'G4'], melody: ['D5', null, 'B4', null, 'G4', 'A4', 'B4', null] },
      { bass: 'E2', triad: ['G3', 'B3', 'D4', 'F#4'], melody: ['D5', null, 'E5', 'B4', null, null, null, null] },
      { bass: 'A2', triad: ['G3', 'B3', 'C4', 'E4'], melody: ['C5', null, 'E5', null, 'G5', 'E5', 'C5', null] },
    ],
  },
];

class RomanticAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.reverbNode = null;
    this.analyser = null;
    this.dataArray = null;
    this.isPlaying = false;
    this.volume = 0.55;
    this.trackIndex = 0;
    this.tracks = [];
    this.timer = null;
    this.step = 0;
    this.activeStyle = TRACK_ARRANGEMENTS[0].name;

    this.htmlAudio = typeof Audio !== 'undefined' ? new Audio() : null;
    if (this.htmlAudio) {
      this.htmlAudio.loop = true;
      this.htmlAudio.crossOrigin = 'anonymous';
    }
    this.activeMode = 'synth';
  }

  setTracks(tracks = []) {
    this.tracks = tracks;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 32;
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createImpulseResponse(2.6, 2.5);

      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.72;
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.38;

      this.reverbInput = this.ctx.createGain();
      this.reverbInput.connect(dryGain);
      this.reverbInput.connect(this.reverbNode);
      this.reverbNode.connect(wetGain);

      dryGain.connect(this.masterGain);
      wetGain.connect(this.masterGain);

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  createImpulseResponse(duration, decay) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  }

  playBrush(velocity = 0.04) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.045);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.5);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(4200, now);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(velocity, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
  }

  playNote(noteOrFreq, duration = 1.6, velocity = 0.2, voice = 'piano', delaySec = 0) {
    const freq = noteToFreq(noteOrFreq);
    if (!this.ctx || !this.reverbInput || !freq) return;
    const start = this.ctx.currentTime + delaySec;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    if (voice === 'guitar') {
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq, start);
      filter.type = 'lowpass';
      filter.Q.value = 1.4;
      filter.frequency.setValueAtTime(Math.min(freq * 7, 4800), start);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.5, 280), start + 0.42);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity * 0.85, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(velocity * 0.28, start + 0.24);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(duration, 1.5));
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
    } else if (voice === 'koto') {
      osc1.type = 'sawtooth';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq * 0.99, start);
      osc1.frequency.exponentialRampToValueAtTime(freq, start + 0.035);
      osc2.frequency.setValueAtTime(freq * 2, start);
      filter.type = 'bandpass';
      filter.Q.value = 2.2;
      filter.frequency.setValueAtTime(Math.min(freq * 3.5, 5200), start);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.2, 340), start + 0.35);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity * 1.05, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
    } else if (voice === 'marimba') {
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 4, start);
      const h2 = this.ctx.createGain();
      h2.gain.setValueAtTime(0.24, start);
      h2.gain.exponentialRampToValueAtTime(0.001, start + 0.09);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity, start + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);
      osc1.connect(gain);
      osc2.connect(h2);
      h2.connect(gain);
    } else if (voice === 'rhodes') {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 7, start);
      const tine = this.ctx.createGain();
      tine.gain.setValueAtTime(0.14, start);
      tine.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity * 0.9, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(velocity * 0.45, start + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc1.connect(gain);
      osc2.connect(tine);
      tine.connect(gain);
    } else if (voice === 'celesta') {
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 2.756, start);
      const bell = this.ctx.createGain();
      bell.gain.setValueAtTime(0.16, start);
      bell.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity * 0.85, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(duration, 1.3));
      osc1.connect(gain);
      osc2.connect(bell);
      bell.connect(gain);
    } else if (voice === 'cello') {
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 1.004, start);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(640, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity * 0.6, start + 0.28);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration + 0.5);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
    } else if (voice === 'organ') {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 2, start);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, start);
      const o2g = this.ctx.createGain();
      o2g.gain.value = 0.22;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity * 0.42, start + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration + 0.6);
      osc1.connect(filter);
      osc2.connect(o2g);
      o2g.connect(filter);
      filter.connect(gain);
    } else if (voice === 'piano-felt') {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq, start);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(freq * 2.2, 1200), start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity * 0.9, start + 0.032);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
    } else if (voice === 'pad') {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 1.003, start);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(860, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity * 0.38, start + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration + 0.9);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
    } else {
      // Acoustic Grand Piano
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 2, start);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(freq * 4.2, 3400), start);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.3, 300), start + duration * 0.65);
      const g2 = this.ctx.createGain();
      g2.gain.value = 0.16;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(velocity * 0.4, start + 0.32);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(gain);
    }

    gain.connect(this.reverbInput);
    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + duration + 1.0);
    osc2.stop(start + duration + 1.0);
  }

  playWaxBreakSfx() {
    if (!this.ensureContext()) return;
    const notes = ['C5', 'E5', 'G5', 'B5', 'D6', 'E6'];
    notes.forEach((n, idx) => this.playNote(n, 1.4, 0.12, 'celesta', idx * 0.065));
  }

  playWishChime() {
    if (!this.ensureContext()) return;
    ['E5', 'A5', 'C6', 'E6'].forEach((n, idx) => this.playNote(n, 1.3, 0.1, 'celesta', idx * 0.075));
  }

  getTrackSequences() {
    return TRACK_ARRANGEMENTS;
  }

  start(trackIndex = this.trackIndex, tracksList = this.tracks) {
    if (tracksList?.length) this.tracks = tracksList;
    const len = Math.max(1, this.tracks.length);
    this.trackIndex = ((trackIndex % len) + len) % len;
    const currentTrack = this.tracks[this.trackIndex];

    this.stopAllAudioOnly();
    this.isPlaying = true;
    this.step = 0;

    // 1. Official YouTube Embed Stream Mode (controlled cleanly by MusicPlayerWidget iframe)
    if (currentTrack?.youtubeId) {
      this.activeMode = 'youtube';
      this.activeStyle = `youtube:${currentTrack.youtubeId}`;
      return;
    }

    // 2. Real Uploaded / MP3 / OGG File Mode
    if (currentTrack?.audioUrl && this.htmlAudio) {
      this.activeMode = 'html-audio';
      this.activeStyle = `real-audio:${currentTrack.id || 'custom'}`;
      if (currentTrack.audioUrl.startsWith('http')) {
        this.htmlAudio.crossOrigin = 'anonymous';
      } else {
        this.htmlAudio.removeAttribute('crossorigin');
      }
      this.htmlAudio.src = currentTrack.audioUrl;
      this.htmlAudio.currentTime = 0;
      this.htmlAudio.volume = this.volume;
      this.htmlAudio.play().catch(() => {
        this.startSynth(currentTrack?.synthPreset ?? this.trackIndex);
      });
      return;
    }

    this.startSynth(currentTrack?.synthPreset ?? this.trackIndex);
  }

  startSynth(presetIdx = 0) {
    if (!this.ensureContext()) return;
    this.activeMode = 'synth';
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.9);

    const arr = TRACK_ARRANGEMENTS[((presetIdx % TRACK_ARRANGEMENTS.length) + TRACK_ARRANGEMENTS.length) % TRACK_ARRANGEMENTS.length];
    this.activeStyle = arr.name;
    const stepsPerBar = arr.bars[0].melody.length;

    const scheduleStep = () => {
      if (!this.isPlaying || this.activeMode !== 'synth') return;

      const barIdx = Math.floor(this.step / stepsPerBar) % arr.bars.length;
      const subStep = this.step % stepsPerBar;
      const bar = arr.bars[barIdx];

      // 1. Bass & Pad on downbeats according to groove mode
      if (arr.arpMode === 'waltz-34') {
        if (subStep === 0) {
          this.playNote(bar.bass, 0.75, 0.24, arr.bassVoice);
        } else if (subStep === 2 || subStep === 4) {
          bar.triad.forEach((n) => this.playNote(n, 0.35, 0.08, arr.arpVoice));
        }
      } else if (arr.arpMode === 'staccato-bounce') {
        if (subStep % 4 === 0) this.playNote(bar.bass, 0.4, 0.22, arr.bassVoice);
        if (subStep % 2 === 1) {
          const n = bar.triad[(subStep + barIdx) % bar.triad.length];
          this.playNote(n, 0.35, 0.11, arr.arpVoice);
        }
      } else if (arr.arpMode === 'koto-gliss') {
        if (subStep === 0) {
          this.playNote(bar.bass, 2.2, 0.16, 'pad');
          bar.triad.forEach((n, idx) => this.playNote(n, 0.7, 0.08, 'koto', idx * 0.032));
        } else if (subStep % 2 === 0) {
          const n = bar.triad[subStep % bar.triad.length];
          this.playNote(n, 0.8, 0.09, 'koto');
        }
      } else if (arr.arpMode === 'jazz-comp') {
        if (subStep === 0 || subStep === 4) {
          this.playNote(bar.bass, 1.1, 0.2, arr.bassVoice);
        }
        if (subStep === 1 || subStep === 5) {
          bar.triad.forEach((n, idx) => this.playNote(n, 0.9, 0.07, arr.arpVoice, idx * 0.015));
        }
      } else if (arr.arpMode === 'cinema-swell') {
        if (subStep === 0) {
          this.playNote(bar.bass, 2.9, 0.26, arr.bassVoice);
          bar.triad.forEach((n) => this.playNote(n, 2.8, 0.08, arr.padVoice));
        }
      } else if (arr.arpMode === 'fingerpick') {
        if (subStep === 0 || subStep === 4) this.playNote(bar.bass, 0.85, 0.22, 'guitar');
        const pickOrder = [0, 2, 1, 3, 0, 2, 1, 2];
        const n = bar.triad[pickOrder[subStep] % bar.triad.length];
        this.playNote(n, 0.85, 0.12, 'guitar');
      } else {
        // Flowing 4/4 Ballad / Canon / Rhodes / Celesta
        if (subStep === 0) {
          this.playNote(bar.bass, 2.2, 0.22, arr.bassVoice);
          if (arr.padVoice) {
            bar.triad.slice(0, 3).forEach((n) => this.playNote(n, 2.2, 0.06, arr.padVoice));
          }
        }
        if (arr.arpVoice) {
          const pattern = arr.arpMode === 'alberti' ? [0, 2, 1, 3, 0, 2, 1, 3] : [0, 1, 2, 3, 2, 1, 2, 3];
          const n = bar.triad[pattern[subStep] % bar.triad.length];
          this.playNote(n, 1.25, 0.095, arr.arpVoice);
        }
      }

      // 2. Crisp rhythmic brush if groove uses subtle percussion
      if (arr.brushPerc && subStep % 2 === 1) {
        this.playBrush(subStep % 4 === 3 ? 0.032 : 0.016);
      }

      // 3. Lead Expressive Melody (only when step is non-null so phrasing breathes)
      const melNote = bar.melody[subStep];
      if (melNote) {
        this.playNote(melNote, arr.arpMode === 'staccato-bounce' ? 0.45 : 1.75, 0.19, arr.leadVoice);
      }

      // Swing delay on odd 8th-notes when track has swingRatio (Jazz Felt Piano)
      const swing = arr.swingRatio ? (subStep % 2 === 0 ? 1 + arr.swingRatio : 1 - arr.swingRatio) : 1;
      this.step = (this.step + 1) % (stepsPerBar * arr.bars.length);
      this.timer = setTimeout(scheduleStep, Math.round(arr.tempoMs * swing));
    };

    scheduleStep();
  }

  stopAllAudioOnly() {
    if (this.timer) {
      clearTimeout(this.timer);
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.suspendTimer) {
      clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
  }

  pause() {
    this.isPlaying = false;
    this.stopAllAudioOnly();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.22);
      this.suspendTimer = setTimeout(() => {
        if (!this.isPlaying && this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      }, 260);
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.volume;
    }
    if (this.ctx && this.masterGain && this.isPlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(Math.max(this.volume, 0.0001), now + 0.15);
    }
  }

  switchTrack(newIndex, tracksList = this.tracks) {
    this.trackIndex = newIndex;
    this.step = 0;
    if (this.isPlaying) {
      this.start(this.trackIndex, tracksList);
    }
  }

  getVisualizerBars(barCount = 5) {
    if (!this.isPlaying) {
      return new Array(barCount).fill(0.16);
    }
    if (this.activeMode === 'html-audio' || this.activeMode === 'youtube') {
      const t = performance.now() / 180;
      return Array.from({ length: barCount }, (_, i) => 0.35 + Math.abs(Math.sin(t + i * 0.9)) * 0.55);
    }
    if (!this.analyser || !this.dataArray) {
      return new Array(barCount).fill(0.16);
    }
    this.analyser.getByteFrequencyData(this.dataArray);
    const bars = [];
    for (let i = 0; i < barCount; i++) {
      const idx = Math.min(this.dataArray.length - 1, i * 2 + 1);
      const val = this.dataArray[idx] / 255;
      bars.push(Math.max(0.18, Math.min(1, val * 1.35 + 0.2)));
    }
    return bars;
  }

  getDebugState() {
    return {
      isPlaying: this.isPlaying,
      activeStyle: this.activeStyle,
      activeMode: this.activeMode,
      trackIndex: this.trackIndex,
      ctxState: this.ctx?.state || 'uninitialized',
    };
  }
}

export const audioEngine = new RomanticAudioEngine();
if (typeof window !== 'undefined') {
  window.__ebAudioState = () => audioEngine.getDebugState();
}
