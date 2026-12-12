/**
 * ============================================================================
 * AUDIO ENGINE — Warm Instrumental BG Music & Web Audio Micro-SFX
 * ============================================================================
 */

class AudioEngine {
  constructor(config) {
    this.audioUrl = (config && config.audioUrl) || "";
    this.balloonPopUrl = (config && config.balloonPopUrl) || "";
    this.cakeCutUrl = (config && config.cakeCutUrl) || "";
    this.maxVolume = 0.48;
    this.bgAudio = null;
    this.audioAvailable = false;
    this.hasStarted = false;
    this.isMuted = false;
    this.fadeRafId = null;
    this.sfxCtx = null;
    this.popBuffer = null;
    this.cakeBuffer = null;
    this.onMuteChange = null;

    this._initBgAudio();
    this._preloadSfx(this.balloonPopUrl, "popBuffer");
    this._preloadSfx(this.cakeCutUrl, "cakeBuffer");
    this._bindUnlockGesture();
    this._bindVisibility();
  }

  _bindUnlockGesture() {
    const unlock = () => {
      this._getSfxContext(true);
    };
    document.addEventListener("pointerdown", unlock, { passive: true, once: true });
    document.addEventListener("keydown", unlock, { passive: true, once: true });
  }

  async _preloadSfx(url, targetProp) {
    if (!url) return;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const arr = await res.arrayBuffer();
      const ctx = this._getSfxContext(true);
      if (ctx) {
        this[targetProp] = await ctx.decodeAudioData(arr);
      }
    } catch (_) {
      this[targetProp] = null;
    }
  }

  _initBgAudio() {
    if (!this.audioUrl) return;
    try {
      const audio = new Audio();
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0;

      audio.addEventListener("canplay", () => {
        this.audioAvailable = true;
      });
      audio.addEventListener("error", () => {
        if (!this._triedMp3Fallback && /\.wav$/i.test(audio.src)) {
          this._triedMp3Fallback = true;
          audio.src = "assets/audio/song.mp3";
          return;
        }
        this.audioAvailable = false;
      });

      audio.src = this.audioUrl;
      this.bgAudio = audio;
      this.audioAvailable = true;
    } catch (_) {
      this.audioAvailable = false;
    }
  }

  _bindVisibility() {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (this.bgAudio && !this.bgAudio.paused) {
          this.bgAudio.pause();
        }
      } else if (this.hasStarted && !this.isMuted) {
        this._safePlayBg().then((ok) => {
          if (ok) this.fadeVolume(this.maxVolume, 700);
        });
      }
    });
  }

  async _safePlayBg() {
    if (!this.bgAudio || !this.audioAvailable) return false;
    try {
      const p = this.bgAudio.play();
      if (p && typeof p.then === "function") await p;
      return true;
    } catch (_) {
      return false;
    }
  }

  async startFromGesture() {
    this._getSfxContext(); // Unlock Web Audio context on initial click

    if (this.hasStarted) {
      if (!this.isMuted && this.bgAudio && this.bgAudio.paused) {
        const ok = await this._safePlayBg();
        if (ok) this.fadeVolume(this.maxVolume, 900);
      }
      return;
    }

    this.hasStarted = true;
    if (!this.bgAudio || !this.audioAvailable) return;

    try {
      this.bgAudio.currentTime = 0;
      this.bgAudio.volume = 0;
    } catch (_) {}

    const ok = await this._safePlayBg();
    if (ok && !this.isMuted) {
      this.fadeVolume(this.maxVolume, 1400);
    }
  }

  fadeVolume(targetVol, durationMs = 700, onComplete = null) {
    if (this.fadeRafId) {
      cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }

    if (!this.bgAudio || !this.audioAvailable) {
      if (typeof onComplete === "function") onComplete();
      return;
    }

    let startVol = 0;
    try {
      startVol = this.bgAudio.volume;
    } catch (_) {
      startVol = targetVol;
    }

    const clamped = Math.max(0, Math.min(1, targetVol));
    if (durationMs <= 0) {
      try {
        this.bgAudio.volume = clamped;
      } catch (_) {}
      if (typeof onComplete === "function") onComplete();
      return;
    }

    const startTime = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 2);
      try {
        this.bgAudio.volume = Math.max(0, Math.min(1, startVol + (clamped - startVol) * eased));
      } catch (_) {}

      if (t < 1) {
        this.fadeRafId = requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        if (typeof onComplete === "function") onComplete();
      }
    };

    this.fadeRafId = requestAnimationFrame(step);
  }

  async toggleMute() {
    this.isMuted = !this.isMuted;

    if (typeof this.onMuteChange === "function") {
      this.onMuteChange(this.isMuted);
    }

    if (!this.hasStarted || !this.bgAudio || !this.audioAvailable) {
      return this.isMuted;
    }

    if (this.isMuted) {
      this.fadeVolume(0, 350, () => {
        if (this.isMuted && this.bgAudio) {
          this.bgAudio.pause();
        }
      });
    } else {
      const ok = await this._safePlayBg();
      if (ok) this.fadeVolume(this.maxVolume, 600);
    }

    return this.isMuted;
  }

  softDuck(targetVol = 0.12) {
    if (!this.hasStarted || this.isMuted || !this.bgAudio || !this.audioAvailable || this.bgAudio.paused) return;
    this.fadeVolume(targetVol, 500);
  }

  restoreVolume() {
    if (!this.hasStarted || this.isMuted || !this.bgAudio || !this.audioAvailable || this.bgAudio.paused) return;
    this.fadeVolume(this.maxVolume, 750);
  }

  /* ==========================================================================
   * WEB AUDIO MICRO-SFX (All respect isMuted)
   * ========================================================================== */

  _getSfxContext(allowWhenMuted = false) {
    if (this.isMuted && !allowWhenMuted) return null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.sfxCtx) {
        this.sfxCtx = new AudioCtx();
      }
      if (this.sfxCtx.state === "suspended") {
        this.sfxCtx.resume().catch(() => {});
      }
      return this.sfxCtx;
    } catch (_) {
      return null;
    }
  }

  playTapSfx() {
    const ctx = this._getSfxContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.045);
      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch (_) {}
  }

  async playPopSfx(stepIndex = 0) {
    const ctx = this._getSfxContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch (_) {}
    }

    if (this.popBuffer) {
      try {
        const src = ctx.createBufferSource();
        src.buffer = this.popBuffer;
        const g = ctx.createGain();
        g.gain.value = 0.95;
        src.connect(g);
        g.connect(ctx.destination);
        src.start();
        return;
      } catch (_) {}
    }

    if (this.balloonPopUrl) {
      try {
        const el = new Audio(this.balloonPopUrl);
        el.volume = 0.95;
        await el.play();
        return;
      } catch (_) {}
    }

    try {
      const now = ctx.currentTime;
      const pitchShift = [1.0, 1.12, 1.25][stepIndex % 3];

      // 1. Crisp, punchy balloon burst air-crack transient
      const len = Math.floor(ctx.sampleRate * 0.14);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.16));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.setValueAtTime(1700 * pitchShift, now);
      hp.Q.setValueAtTime(0.65, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.68, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);

      // 2. Low-end rubber membrane "thump-pop"
      const popOsc = ctx.createOscillator();
      const popGain = ctx.createGain();
      popOsc.type = "triangle";
      popOsc.frequency.setValueAtTime(340 * pitchShift, now);
      popOsc.frequency.exponentialRampToValueAtTime(75, now + 0.085);

      popGain.gain.setValueAtTime(0.58, now);
      popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

      popOsc.connect(popGain);
      popGain.connect(ctx.destination);
      popOsc.start(now);
      popOsc.stop(now + 0.1);

      // 3. Subtle celebratory chime sparkle after pop
      const chimeFreq = [523.25, 659.25, 783.99][stepIndex % 3];
      const chimeOsc = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chimeOsc.type = "sine";
      chimeOsc.frequency.setValueAtTime(chimeFreq, now + 0.03);
      chimeGain.gain.setValueAtTime(0.0001, now + 0.03);
      chimeGain.gain.linearRampToValueAtTime(0.18, now + 0.045);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

      chimeOsc.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chimeOsc.start(now + 0.03);
      chimeOsc.stop(now + 0.36);
    } catch (_) {}
  }

  async playCakeCutSfx() {
    if (this.isMuted) return;
    this.softDuck(0.14);

    const ctx = this._getSfxContext();
    if (ctx && ctx.state === "suspended") {
      try { await ctx.resume(); } catch (_) {}
    }

    if (ctx && this.cakeBuffer) {
      try {
        const src = ctx.createBufferSource();
        src.buffer = this.cakeBuffer;
        const g = ctx.createGain();
        g.gain.value = 0.85;
        src.connect(g);
        g.connect(ctx.destination);
        src.onended = () => this.restoreVolume();
        src.start();
        return;
      } catch (_) {}
    }

    if (this.cakeCutUrl) {
      try {
        const el = new Audio(this.cakeCutUrl);
        el.volume = 0.85;
        el.addEventListener("ended", () => this.restoreVolume(), { once: true });
        await el.play();
        return;
      } catch (_) {}
    }

    this.playChimeSfx();
    setTimeout(() => this.restoreVolume(), 1400);
  }

  async playChimeSfx() {
    const ctx = this._getSfxContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch (_) {}
    }

    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.07;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.95);
      });
    } catch (_) {}
  }

  async playStampSfx() {
    const ctx = this._getSfxContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch (_) {}
    }

    try {
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(160, now);
      thud.frequency.exponentialRampToValueAtTime(62, now + 0.09);
      thudGain.gain.setValueAtTime(0.28, now);
      thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      thud.connect(thudGain);
      thudGain.connect(ctx.destination);
      thud.start(now);
      thud.stop(now + 0.12);

      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      ping.type = "triangle";
      ping.frequency.setValueAtTime(880, now + 0.04);
      pingGain.gain.setValueAtTime(0.0001, now + 0.04);
      pingGain.gain.linearRampToValueAtTime(0.14, now + 0.055);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      ping.connect(pingGain);
      pingGain.connect(ctx.destination);
      ping.start(now + 0.04);
      ping.stop(now + 0.38);
    } catch (_) {}
  }

  async playCrackSfx() {
    const ctx = this._getSfxContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch (_) {}
    }

    try {
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.14);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1650, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } catch (_) {}
  }
}

window.AudioEngine = AudioEngine;
