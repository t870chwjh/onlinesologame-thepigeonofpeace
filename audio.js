/* ============================================================================
 * 《和平鴿》Peace Pigeon — Procedural Web Audio Engine
 * Zero external assets: synthesizes atmospheric BGM & crisp SFX per scene.
 * Works smoothly on Desktop & Mobile (handles autoplay unlock cleanly).
 * ============================================================================ */
(function (global) {
  'use strict';

  const PP = (global.PeacePigeon = global.PeacePigeon || {});

  const BGM_LABELS = {
    title: 'NOIR RAIN',
    morning: 'MORNING HUM',
    hq: 'BRIEFING ROOM',
    convoy: 'CONVOY ALERT',
    garage: 'COLD GARAGE',
    hospital: 'STERILE WARD',
    library: 'QUIET ARCHIVE',
    bar: 'JAZZ LOUNGE',
    rooftop: 'ROOFTOP WIND',
    hijack: 'WHITE PIGEON',
    explosion: 'RED SIREN',
    office411: 'SECTOR 411',
    uv: 'ULTRAVIOLET',
    chiba: 'RURAL NIGHT',
    yamagi: 'FINAL STAND',
    silence: 'DEAD SILENCE'
  };

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;

      this.bgmVolume = 0.65;
      this.sfxVolume = 0.85;
      this.muted = false;
      this.unlocked = false;

      this.currentTrack = null;
      this.bgmNodes = [];
      this.bgmTimers = [];
      this.onUnlockCallbacks = [];
      this.onTrackChange = null;
    }

    init() {
      if (this.ctx) return this.ctx;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.bgmGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyVolumes();
      this.noiseBuffer = this.createNoiseBuffer(2.5);
      return this.ctx;
    }

    unlock() {
      const ctx = this.init();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => {
          this.unlocked = true;
          this.onUnlockCallbacks.forEach(fn => fn());
          this.onUnlockCallbacks = [];
          if (this.currentTrack && this.bgmNodes.length === 0 && this.bgmTimers.length === 0) {
            const t = this.currentTrack;
            this.currentTrack = null;
            this.playBgm(t);
          }
        }).catch(() => {});
      } else {
        this.unlocked = true;
        this.onUnlockCallbacks.forEach(fn => fn());
        this.onUnlockCallbacks = [];
      }
      return this.unlocked;
    }

    isUnlocked() {
      return this.ctx && this.ctx.state === 'running';
    }

    setVolumes({ bgm, sfx, muted }) {
      if (typeof bgm === 'number') this.bgmVolume = Math.max(0, Math.min(1, bgm));
      if (typeof sfx === 'number') this.sfxVolume = Math.max(0, Math.min(1, sfx));
      if (typeof muted === 'boolean') this.muted = muted;
      this.applyVolumes();
    }

    applyVolumes() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.04);
      this.bgmGain.gain.setTargetAtTime(this.bgmVolume * 0.52, now, 0.08);
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume * 0.72, now, 0.04);
    }

    createNoiseBuffer(seconds) {
      const sr = this.ctx.sampleRate;
      const length = Math.floor(sr * seconds);
      const buffer = this.ctx.createBuffer(1, length, sr);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    stopBgm(fadeSec = 0.6) {
      this.bgmTimers.forEach(id => clearInterval(id));
      this.bgmTimers = [];
      if (!this.ctx) {
        this.bgmNodes = [];
        return;
      }
      const now = this.ctx.currentTime;
      const old = this.bgmNodes;
      this.bgmNodes = [];
      old.forEach(item => {
        try {
          if (item.gain) {
            item.gain.gain.cancelScheduledValues(now);
            item.gain.gain.setTargetAtTime(0.0001, now, Math.max(0.08, fadeSec * 0.35));
          }
          if (item.node && typeof item.node.stop === 'function') {
            item.node.stop(now + fadeSec + 0.15);
          }
        } catch (e) {}
      });
    }

    playBgm(track) {
      const target = track || 'title';
      if (this.currentTrack === target && (this.bgmNodes.length > 0 || this.bgmTimers.length > 0 || target === 'silence')) {
        return;
      }
      this.currentTrack = target;
      if (typeof this.onTrackChange === 'function') {
        this.onTrackChange(target, BGM_LABELS[target] || target.toUpperCase());
      }

      if (!this.ctx) this.init();
      if (!this.ctx || this.ctx.state !== 'running') {
        this.stopBgm(0.1);
        return;
      }

      this.stopBgm(0.55);
      if (target === 'silence') return;

      const ctx = this.ctx;
      const now = ctx.currentTime;

      const addDrone = (freq, type, level, filterFreq = 800, detune = 0) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detune, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(level, now + 1.1);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);
        osc.start(now);
        this.bgmNodes.push({ node: osc, gain });
        return { osc, filter, gain };
      };

      const addNoiseLoop = (filterType, freq, q, level) => {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(freq, now);
        filter.Q.setValueAtTime(q, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(level, now + 0.9);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);
        src.start(now);
        this.bgmNodes.push({ node: src, gain });
      };

      const playNote = (freq, duration, level, type = 'triangle', filterFreq = 1800) => {
        if (!this.ctx || this.ctx.state !== 'running') return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(level, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);
        osc.start(t);
        osc.stop(t + duration + 0.05);
      };

      const startSeq = (notes, intervalMs, duration, level, type = 'triangle', filterFreq = 1500) => {
        let idx = 0;
        const step = () => {
          const item = notes[idx % notes.length];
          if (Array.isArray(item)) {
            item.forEach(f => playNote(f, duration, level / item.length * 1.4, type, filterFreq));
          } else if (item) {
            playNote(item, duration, level, type, filterFreq);
          }
          idx++;
        };
        step();
        const id = setInterval(step, intervalMs);
        this.bgmTimers.push(id);
      };

      switch (target) {
        case 'title':
          addNoiseLoop('bandpass', 1400, 0.7, 0.07);
          addDrone(55, 'sine', 0.14, 220);
          addDrone(110, 'triangle', 0.06, 380, -4);
          startSeq([
            [110, 164.8, 261.6],
            [87.3, 130.8, 220],
            [98, 146.8, 246.9],
            [82.4, 123.5, 196]
          ], 3800, 3.6, 0.11, 'sine', 900);
          break;

        case 'morning':
          addDrone(130.8, 'sine', 0.05, 500);
          startSeq([261.6, 329.6, 392.0, 493.9, 392.0, 329.6], 900, 1.3, 0.075, 'sine', 2200);
          break;

        case 'hq':
          addDrone(65.4, 'sawtooth', 0.055, 220);
          addDrone(130.8, 'sine', 0.08, 420);
          startSeq([196, 0, 261.6, 0, 233.1, 0, 196, 0], 750, 0.55, 0.05, 'triangle', 950);
          break;

        case 'convoy': {
          addNoiseLoop('lowpass', 420, 0.9, 0.07);
          addDrone(55, 'sawtooth', 0.09, 260);
          let step = 0;
          const id = setInterval(() => {
            playNote(step % 2 === 0 ? 55 : 82.4, 0.2, 0.16, 'sawtooth', 320);
            if (step % 8 === 0) playNote(640, 0.45, 0.032, 'sine', 1600);
            if (step % 8 === 4) playNote(490, 0.45, 0.032, 'sine', 1600);
            step++;
          }, 260);
          this.bgmTimers.push(id);
          break;
        }

        case 'garage':
          addDrone(49, 'sine', 0.12, 160);
          addNoiseLoop('bandpass', 180, 2.0, 0.05);
          startSeq([146.8, 0, 0, 138.6, 0, 0], 1800, 1.9, 0.055, 'sine', 600);
          break;

        case 'hospital': {
          addDrone(110, 'sine', 0.05, 360);
          addDrone(164.8, 'sine', 0.04, 420);
          let tick = 0;
          const id = setInterval(() => {
            if (tick % 4 === 0) playNote(880, 0.11, 0.022, 'sine', 2000);
            tick++;
          }, 700);
          this.bgmTimers.push(id);
          break;
        }

        case 'library':
          addDrone(98, 'sine', 0.045, 320);
          startSeq([
            [196, 293.7, 370],
            [164.8, 246.9, 329.6],
            [174.6, 261.6, 329.6],
            [146.8, 220, 293.7]
          ], 3400, 3.2, 0.085, 'triangle', 1000);
          break;

        case 'bar':
          addNoiseLoop('highpass', 3200, 0.8, 0.014);
          startSeq([
            [130.8, 196, 246.9, 329.6], // Cmaj7
            [110, 164.8, 220, 261.6],   // Am7
            [146.8, 174.6, 220, 261.6], // Dm7
            [98, 146.8, 174.6, 246.9]   // G7
          ], 2900, 2.7, 0.095, 'sine', 1200);
          startSeq([261.6, 0, 329.6, 293.7, 0, 246.9, 220, 0], 725, 0.55, 0.045, 'triangle', 1400);
          break;

        case 'rooftop':
          addNoiseLoop('bandpass', 650, 0.8, 0.09);
          addDrone(82.4, 'sine', 0.09, 260);
          startSeq([246.9, 0, 220, 0, 196, 0], 2400, 2.3, 0.055, 'sine', 850);
          break;

        case 'hijack': {
          addNoiseLoop('bandpass', 2200, 1.4, 0.05);
          addDrone(58, 'sawtooth', 0.075, 420, -14);
          addDrone(61.5, 'sawtooth', 0.06, 480, 14);
          const id = setInterval(() => {
            if (Math.random() < 0.45) {
              playNote(180 + Math.random() * 900, 0.08, 0.045, 'square', 1400);
            }
          }, 420);
          this.bgmTimers.push(id);
          break;
        }

        case 'explosion': {
          addNoiseLoop('lowpass', 300, 0.7, 0.14);
          addDrone(42, 'sawtooth', 0.14, 190);
          let beat = 0;
          const id = setInterval(() => {
            playNote(beat % 2 === 0 ? 52 : 49, 0.35, 0.18, 'triangle', 200);
            if (beat % 4 === 0) playNote(587, 0.5, 0.025, 'sine', 1200);
            beat++;
          }, 420);
          this.bgmTimers.push(id);
          break;
        }

        case 'office411':
          addDrone(51.9, 'sawtooth', 0.08, 220);
          startSeq([207.7, 0, 246.9, 207.7, 196, 0, 155.6, 0], 460, 0.4, 0.065, 'triangle', 1000);
          break;

        case 'uv':
          addDrone(73.4, 'sine', 0.09, 280);
          startSeq([293.7, 370, 440, 587.3, 440, 370, 329.6, 440], 580, 0.9, 0.055, 'sine', 2400);
          break;

        case 'chiba': {
          addDrone(82.4, 'sine', 0.07, 240);
          addNoiseLoop('bandpass', 500, 0.9, 0.04);
          // gentle rural cricket pulse
          const id = setInterval(() => {
            if (Math.random() < 0.7) {
              playNote(4100 + Math.random() * 250, 0.04, 0.018, 'sine', 6000);
              setTimeout(() => playNote(4150, 0.04, 0.015, 'sine', 6000), 75);
            }
          }, 1350);
          this.bgmTimers.push(id);
          break;
        }

        case 'yamagi': {
          addDrone(46.2, 'sawtooth', 0.11, 240);
          addDrone(69.3, 'sawtooth', 0.07, 320, 7);
          let b = 0;
          const id = setInterval(() => {
            playNote(b % 2 === 0 ? 46.2 : 49, 0.25, 0.18, 'sine', 180);
            b++;
          }, 520);
          this.bgmTimers.push(id);
          break;
        }

        default:
          addDrone(65.4, 'sine', 0.09, 240);
          break;
      }
    }

    sfx(name, opts = {}) {
      if (this.muted) return;
      if (!this.ctx) this.init();
      if (!this.ctx || this.ctx.state !== 'running') return;

      const ctx = this.ctx;
      const now = ctx.currentTime;

      const envTone = (freq, endFreq, dur, vol, type = 'sine', delay = 0) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        const t = now + delay;
        osc.frequency.setValueAtTime(freq, t);
        if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(vol, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + dur + 0.04);
      };

      const envNoise = (dur, vol, filterType, freq, endFreq = null, delay = 0) => {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        const t = now + delay;
        filter.frequency.setValueAtTime(freq, t);
        if (endFreq !== null) filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(vol, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        src.start(t);
        src.stop(t + dur + 0.05);
      };

      switch (name) {
        case 'click':
          envTone(680, 420, 0.06, 0.14, 'triangle');
          break;
        case 'advance':
          envTone(520, 620, 0.05, 0.08, 'sine');
          break;
        case 'type': {
          const pitch = opts.pitch || 520;
          envTone(pitch + Math.random() * 60, null, 0.032, 0.035, 'triangle');
          break;
        }
        case 'chime':
          envTone(1046.5, null, 0.25, 0.22, 'sine', 0);
          envTone(1318.5, null, 0.42, 0.2, 'sine', 0.14);
          break;
        case 'doorSlide':
          envNoise(0.45, 0.14, 'bandpass', 420, 920);
          envTone(190, 140, 0.28, 0.06, 'sine');
          break;
        case 'radioStatic':
          envNoise(0.32, 0.22, 'bandpass', 2400, 1600);
          envTone(1200, 880, 0.09, 0.08, 'square', 0.04);
          break;
        case 'siren':
          envTone(660, 920, 0.38, 0.12, 'sawtooth', 0);
          envTone(920, 660, 0.38, 0.12, 'sawtooth', 0.38);
          envTone(660, 920, 0.38, 0.1, 'sawtooth', 0.76);
          break;
        case 'alert':
          envTone(920, null, 0.12, 0.16, 'square', 0);
          envTone(920, null, 0.12, 0.16, 'square', 0.18);
          break;
        case 'phoneBuzz':
          envTone(165, 155, 0.22, 0.12, 'sawtooth', 0);
          envTone(165, 155, 0.22, 0.12, 'sawtooth', 0.3);
          break;
        case 'glitch':
          envNoise(0.18, 0.28, 'highpass', 1800, 4200, 0);
          envTone(140, 840, 0.12, 0.18, 'sawtooth', 0.02);
          envTone(720, 95, 0.18, 0.16, 'square', 0.08);
          break;
        case 'explosion':
          envNoise(1.6, 0.52, 'lowpass', 950, 70, 0);
          envTone(115, 28, 1.35, 0.55, 'sawtooth', 0);
          envNoise(0.8, 0.22, 'bandpass', 2400, 500, 0.22);
          break;
        case 'gunshot':
          envNoise(0.28, 0.65, 'lowpass', 4800, 260, 0);
          envTone(210, 42, 0.22, 0.58, 'sawtooth', 0);
          envNoise(0.55, 0.18, 'bandpass', 900, 240, 0.12);
          break;
        case 'heartbeat':
          envTone(76, 42, 0.14, 0.42, 'sine', 0);
          envTone(66, 38, 0.16, 0.3, 'sine', 0.22);
          break;
        case 'lighter':
          envNoise(0.08, 0.22, 'highpass', 3000, 5000, 0);
          envNoise(0.18, 0.1, 'bandpass', 900, 300, 0.09);
          break;
        case 'uvClick':
          envTone(1800, 2400, 0.08, 0.1, 'sine');
          break;
        case 'clue':
          envTone(587.3, null, 0.22, 0.18, 'triangle', 0);
          envTone(880, null, 0.35, 0.2, 'triangle', 0.12);
          break;
        case 'achievement':
          envTone(523.3, null, 0.18, 0.22, 'triangle', 0);
          envTone(659.3, null, 0.18, 0.22, 'triangle', 0.1);
          envTone(784.0, null, 0.2, 0.22, 'triangle', 0.2);
          envTone(1046.5, null, 0.55, 0.26, 'triangle', 0.32);
          break;
        case 'correct':
          envTone(659.3, null, 0.14, 0.18, 'sine', 0);
          envTone(987.8, null, 0.32, 0.2, 'sine', 0.11);
          break;
        case 'wrong':
          envTone(220, 165, 0.22, 0.2, 'sawtooth', 0);
          envTone(165, 130, 0.26, 0.16, 'sawtooth', 0.14);
          break;
        case 'footsteps':
          envNoise(0.09, 0.14, 'lowpass', 520, 240, 0);
          envNoise(0.09, 0.12, 'lowpass', 480, 220, 0.32);
          envNoise(0.09, 0.14, 'lowpass', 540, 240, 0.64);
          break;
        default:
          envTone(440, 440, 0.08, 0.1, 'sine');
      }
    }
  }

  PP.audio = new AudioEngine();
  PP.BGM_LABELS = BGM_LABELS;
})(window);
