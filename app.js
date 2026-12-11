(() => {
  const C = window.BIRTHDAY_CONFIG;
  if (!C) return;
  const U = C.ui || {};

  function haptic(ms = 12) {
    if (navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch (_) {}
    }
  }

  /* ------------------------------------------------------------------------
   * 1. Sleek SVG Fallback Artwork (Zero broken <img> tags)
   * --------------------------------------------------------------------- */
  function buildArtworkSVG(theme) {
    const palettes = {
      "dawn-lamp": ["#241217", "#e6a95b", "#7e1f29"],
      "horizon-moon": ["#16101a", "#d9a76a", "#4b2c3b"],
      "velvet-table": ["#210e13", "#eab76e", "#5b1922"],
      "botanical-gold": ["#191114", "#dfac64", "#3b2820"],
    };
    const [bg, gold, accent] = palettes[theme] || palettes["dawn-lamp"];
    return `
      <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="g-${theme}" cx="50%" cy="38%" r="60%">
            <stop offset="0%" stop-color="${gold}" stop-opacity="0.48"/>
            <stop offset="55%" stop-color="${accent}" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="${bg}" stop-opacity="1"/>
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="${bg}"/>
        <rect width="400" height="300" fill="url(#g-${theme})"/>
        <circle cx="200" cy="118" r="52" fill="none" stroke="${gold}" stroke-opacity="0.45" stroke-width="1.2"/>
        <circle cx="200" cy="118" r="78" fill="none" stroke="${gold}" stroke-opacity="0.2" stroke-dasharray="4 6"/>
        <path d="M90 245 Q200 170 310 245" fill="none" stroke="${gold}" stroke-opacity="0.55" stroke-width="1.4"/>
        <path d="M135 245 Q200 198 265 245" fill="none" stroke="#f3ece4" stroke-opacity="0.3" stroke-width="1"/>
        <circle cx="200" cy="118" r="14" fill="${gold}" fill-opacity="0.82"/>
      </svg>`;
  }

  function renderVisual(container, photoPath, artTheme) {
    if (photoPath) {
      const img = document.createElement("img");
      img.src = photoPath;
      img.alt = "Keepsake moment";
      img.onerror = () => {
        container.innerHTML = buildArtworkSVG(artTheme);
      };
      container.innerHTML = "";
      container.appendChild(img);
    } else {
      container.innerHTML = buildArtworkSVG(artTheme);
    }
  }

  /* ------------------------------------------------------------------------
   * 2. Ambient Projector Dust Motes + Interactive 3D Tilt & Spotlight
   * --------------------------------------------------------------------- */
  function initDustMotes() {
    const canvas = document.getElementById("dust-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const motes = Array.from({ length: 22 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.12 - Math.random() * 0.25,
      alpha: 0.14 + Math.random() * 0.36,
    }));

    function draw() {
      ctx.clearRect(0, 0, w, h);
      motes.forEach((m) => {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(243, 210, 150, ${m.alpha})`;
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  function init3DTiltAndSpotlight() {
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
      return;
    }
    const root = document.documentElement;
    window.addEventListener("pointermove", (e) => {
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = e.clientY / Math.max(1, window.innerHeight);
      root.style.setProperty("--spot-x", `${(42 + nx * 16).toFixed(2)}%`);
      root.style.setProperty("--spot-y", `${((ny - 0.5) * 34).toFixed(1)}px`);
    });

    document.querySelectorAll("[data-tilt]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / Math.max(1, r.width);
        const py = (e.clientY - r.top) / Math.max(1, r.height);
        const rx = (0.5 - py) * 9;
        const ry = (px - 0.5) * 11;
        el.classList.add("is-tilting");
        el.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
        gsap.to(el, {
          rotateX: rx,
          rotateY: ry,
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto",
        });
      });

      const resetTilt = () => {
        el.classList.remove("is-tilting");
        gsap.to(el, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.6,
          ease: "power3.out",
          overwrite: "auto",
        });
      };

      el.addEventListener("pointerleave", resetTilt);
      el.addEventListener("pointerup", resetTilt);
      el.addEventListener("pointercancel", resetTilt);
    });
  }

  /* ------------------------------------------------------------------------
   * 3. Web Audio Ambient Score + Ducking + Cinema Encore Resolution
   * --------------------------------------------------------------------- */
  const AudioEngine = (() => {
    let ctx = null;
    let masterGain = null;
    let isPlaying = false;
    let audioEl = null;
    let mediaSource = null;
    let padBuilt = false;
    const baseVolume = 0.24;

    function init() {
      if (ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      masterGain.connect(ctx.destination);

      if (C.musicPath) {
        audioEl = new Audio(C.musicPath);
        audioEl.loop = true;
        audioEl.crossOrigin = "anonymous";
        mediaSource = ctx.createMediaElementSource(audioEl);
        mediaSource.connect(masterGain);
        audioEl.addEventListener("error", buildWarmPad);
      } else {
        buildWarmPad();
      }
    }

    function buildWarmPad() {
      if (!ctx || padBuilt) return;
      padBuilt = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 500;
      filter.connect(masterGain);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.13;
      lfoGain.gain.value = 160;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      // Warm Fmaj9 ambient chord frequencies
      const freqs = [174.61, 220.0, 261.63, 329.63, 392.0];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = f;
        g.gain.value = 0.14 / freqs.length;
        osc.connect(g);
        g.connect(filter);
        osc.start();
      });
    }

    async function start() {
      init();
      if (!ctx) return;
      if (ctx.state === "suspended") await ctx.resume();
      if (audioEl) {
        audioEl.play().catch(() => buildWarmPad());
      }
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(baseVolume, ctx.currentTime + 0.9);
      isPlaying = true;
      updateToggleUI();
    }

    function stop() {
      if (!ctx || !masterGain) return;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      if (audioEl && !audioEl.paused) {
        setTimeout(() => {
          if (!isPlaying && audioEl) audioEl.pause();
        }, 420);
      }
      isPlaying = false;
      updateToggleUI();
    }

    document.addEventListener("visibilitychange", () => {
      if (!ctx || !isPlaying) return;
      if (document.hidden) {
        if (audioEl && !audioEl.paused) audioEl.pause();
        if (ctx.state === "running") ctx.suspend().catch(() => {});
      } else {
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        if (audioEl && audioEl.paused) audioEl.play().catch(() => {});
      }
    });

    function toggle() {
      if (isPlaying) stop();
      else start();
    }

    function duck(ratio = 0.26) {
      if (!ctx || !masterGain || !isPlaying) return;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(baseVolume * ratio, ctx.currentTime + 0.65);
    }

    function unduck() {
      if (!ctx || !masterGain || !isPlaying) return;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(baseVolume, ctx.currentTime + 0.8);
    }

    function playBreathExtinguishChime() {
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        // Soft air puff (filtered noise burst)
        const bufSize = Math.floor(ctx.sampleRate * 0.22);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 600;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.08, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        noise.connect(bp);
        bp.connect(ng);
        ng.connect(ctx.destination);
        noise.start();

        // Warm chime note
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now + 0.05);
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.45);
        g.gain.setValueAtTime(0.06, now + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + 0.05);
        osc.stop(now + 1.25);
      } catch (_) {}
    }

    function playEncoreChord() {
      if (!ctx) init();
      if (!ctx) return;
      try {
        if (ctx.state === "suspended") ctx.resume();
        const now = ctx.currentTime;
        // Resolved warm Fmaj7 swell
        [174.61, 261.63, 329.63, 440.0, 523.25].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i % 2 === 0 ? "sine" : "triangle";
          osc.frequency.value = freq;
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.032, now + 0.45 + i * 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 3.5);
        });
      } catch (_) {}
    }

    function updateToggleUI() {
      document.getElementById("audio-icon-on").classList.toggle("hidden", !isPlaying);
      document.getElementById("audio-icon-off").classList.toggle("hidden", isPlaying);
    }

    return { start, toggle, duck, unduck, playBreathExtinguishChime, playEncoreChord };
  })();

  /* ------------------------------------------------------------------------
   * 4. Populate DOM from config.js
   * --------------------------------------------------------------------- */
  function hydrateConfig() {
    const initial = (C.recipientName || "M").trim().charAt(0).toUpperCase();
    document.getElementById("edition-label").textContent = C.editionLabel;
    document.getElementById("intro-eyebrow").textContent = C.intro.eyebrow;
    document.getElementById("intro-monogram").textContent = initial;
    document.getElementById("intro-headline").textContent = C.intro.headline;
    document.getElementById("intro-milestone").textContent = `${C.milestoneLabel} · ${C.dateLabel}`;
    document.getElementById("intro-subtitle").textContent = C.intro.subtitle;
    document.getElementById("intro-cta").textContent = C.intro.ctaLabel;

    const audioBtn = document.getElementById("audio-toggle");
    if (U.audioToggleLabel) {
      audioBtn.setAttribute("aria-label", U.audioToggleLabel);
      audioBtn.setAttribute("title", U.audioToggleLabel);
    }
    document.getElementById("prev-stage-btn").textContent = U.prevLabel || "Prev";
    document.getElementById("next-stage-btn").textContent = U.nextLabel || "Next";
    document.getElementById("reel-prev").textContent = U.prevLabel || "Prev";
    document.getElementById("reel-next").textContent = U.nextLabel || "Next";

    document.getElementById("hold-eyebrow").textContent = C.holdStage.eyebrow;
    document.getElementById("hold-title").textContent = C.holdStage.title;
    document.getElementById("hold-instruction").textContent = C.holdStage.instruction;
    document.getElementById("aura-status").textContent = U.holdBadge || "HOLD";
    document.getElementById("hold-feedback").textContent = U.holdIdleHint || "1.2s hold";

    document.getElementById("reel-eyebrow").textContent = C.filmReel.eyebrow;
    document.getElementById("reel-title").textContent = C.filmReel.title;
    document.getElementById("reel-subtitle").textContent = C.filmReel.subtitle;

    const track = document.getElementById("film-track");
    C.filmReel.frames.forEach((frame) => {
      const card = document.createElement("article");
      card.className = "film-frame";
      const vis = document.createElement("div");
      vis.className = "frame-visual";
      renderVisual(vis, frame.photo, frame.artTheme);
      const codeTag = document.createElement("span");
      codeTag.className = "frame-code";
      codeTag.textContent = frame.code;
      vis.appendChild(codeTag);

      const copy = document.createElement("div");
      copy.className = "frame-copy";
      const yearEl = document.createElement("span");
      yearEl.className = "frame-year";
      yearEl.textContent = frame.year;
      const titleEl = document.createElement("h3");
      titleEl.className = "frame-title";
      titleEl.textContent = frame.title;
      const capEl = document.createElement("p");
      capEl.className = "frame-caption";
      capEl.textContent = frame.caption;
      copy.appendChild(yearEl);
      copy.appendChild(titleEl);
      copy.appendChild(capEl);

      card.appendChild(vis);
      card.appendChild(copy);
      track.appendChild(card);
    });

    document.getElementById("flip-eyebrow").textContent = C.flipCard.eyebrow;
    document.getElementById("flip-title").textContent = C.flipCard.title;
    document.getElementById("flip-instruction").textContent = C.flipCard.instruction;
    document.getElementById("flip-front-label").textContent = C.flipCard.frontLabel;
    document.getElementById("flip-front-title").textContent = C.flipCard.frontTitle;
    document.getElementById("flip-back-heading").textContent = C.flipCard.backHeading;
    document.getElementById("flip-back-quote").textContent = C.flipCard.backQuote;
    document.getElementById("flip-back-footer").textContent = C.flipCard.backFooter;
    renderVisual(document.getElementById("flip-art"), C.flipCard.frontPhoto, "velvet-table");

    document.getElementById("candle-eyebrow").textContent = C.candle.eyebrow;
    document.getElementById("candle-title").textContent = C.candle.title;
    document.getElementById("candle-subtitle").textContent = C.candle.subtitle;
    document.getElementById("mic-btn-text").textContent = C.candle.micButtonLabel;
    document.getElementById("candle-status-text").textContent = U.candleIdleStatus || C.candle.holdHint;
    document.getElementById("wish-quote").textContent = C.candle.wishPrompt;

    document.getElementById("scratch-eyebrow").textContent = C.scratchCard.eyebrow;
    document.getElementById("scratch-title").textContent = C.scratchCard.title;
    document.getElementById("scratch-instruction").textContent = C.scratchCard.instruction;
    document.getElementById("scratch-badge").textContent = C.scratchCard.revealBadge;
    document.getElementById("scratch-reveal-title").textContent = C.scratchCard.revealTitle;
    document.getElementById("scratch-reveal-detail").textContent = C.scratchCard.revealDetail;
    document.getElementById("scratch-code").textContent = C.scratchCard.code;
    document.getElementById("scratch-progress-label").textContent = `0${U.scratchProgressSuffix || "% revealed"}`;

    document.getElementById("letter-eyebrow").textContent = C.letter.eyebrow;
    document.getElementById("letter-title").textContent = C.letter.title;
    document.getElementById("letter-instruction").textContent = C.letter.instruction;
    document.getElementById("wax-initial").textContent = C.letter.sealInitial || initial;
    document.getElementById("letter-heading").textContent = C.letter.heading;
    document.getElementById("letter-date").textContent = C.letter.date;
    const bodyEl = document.getElementById("letter-paragraphs");
    C.letter.paragraphs.forEach((pText) => {
      const p = document.createElement("p");
      p.textContent = pText;
      bodyEl.appendChild(p);
    });
    document.getElementById("letter-closing").textContent = C.letter.closing;
    document.getElementById("letter-signature").textContent = C.letter.signature;

    document.getElementById("finale-eyebrow").textContent = C.finale.eyebrow;
    document.getElementById("finale-title").textContent = C.finale.title;
    document.getElementById("finale-subtitle").textContent = C.finale.subtitle;
    if (C.finale.cakeHint) {
      document.getElementById("cake-hint").textContent = C.finale.cakeHint;
    }
    document.getElementById("encore-btn-label").textContent = C.finale.encoreButtonLabel;
    document.getElementById("finale-postscript-label").textContent = C.finale.postscriptLabel;
    document.getElementById("finale-postscript").textContent = C.finale.postscript;
    document.getElementById("save-card-label").textContent = C.finale.saveCardLabel;
    document.getElementById("replay-btn").textContent = C.finale.replayLabel;
    const creditsEl = document.getElementById("credits-list");
    C.finale.credits.forEach((c) => {
      const row = document.createElement("div");
      row.className = "credit-row";
      const roleSpan = document.createElement("span");
      roleSpan.className = "credit-role";
      roleSpan.textContent = c.role;
      const nameSpan = document.createElement("span");
      nameSpan.className = "credit-name";
      nameSpan.textContent = c.name;
      row.appendChild(roleSpan);
      row.appendChild(nameSpan);
      creditsEl.appendChild(row);
    });
  }

  /* ------------------------------------------------------------------------
   * 5. Interrupt-Safe 3D Perspective GSAP Stage Controller
   * --------------------------------------------------------------------- */
  const stages = Array.from(document.querySelectorAll(".stage"));
  const dotsContainer = document.getElementById("progress-dots");
  const prevBtn = document.getElementById("prev-stage-btn");
  const nextBtn = document.getElementById("next-stage-btn");
  const stageCounter = document.getElementById("stage-counter");

  let currentIndex = 0;
  let scratchInitialized = false;
  let letterOpened = false;

  stages.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "progress-dot" + (idx === 0 ? " is-active" : "");
    dot.setAttribute("aria-label", `Go to scene ${idx + 1}`);
    dot.addEventListener("click", () => goToStage(idx));
    dotsContainer.appendChild(dot);
  });

  function updateChrome() {
    stageCounter.textContent = `0${currentIndex + 1} / 0${stages.length}`;
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === stages.length - 1;
    Array.from(dotsContainer.children).forEach((d, idx) => {
      d.classList.toggle("is-active", idx === currentIndex);
    });
  }

  function goToStage(targetIdx) {
    if (targetIdx === currentIndex || targetIdx < 0 || targetIdx >= stages.length) return;
    gsap.killTweensOf(stages);

    const dir = targetIdx > currentIndex ? 1 : -1;
    const outgoing = stages[currentIndex];
    const incoming = stages[targetIdx];

    if (currentIndex === 6 && letterOpened) AudioEngine.unduck();
    if (targetIdx === 6 && letterOpened) AudioEngine.duck(0.25);

    currentIndex = targetIdx;
    updateChrome();

    stages.forEach((s) => {
      if (s !== outgoing && s !== incoming) {
        s.classList.remove("is-active");
        s.style.zIndex = "0";
        gsap.set(s, { autoAlpha: 0, clearProps: "transform" });
      }
    });

    outgoing.classList.remove("is-active");
    outgoing.style.zIndex = "1";
    incoming.classList.add("is-active");
    incoming.style.zIndex = "2";
    gsap.set(incoming, {
      autoAlpha: 0,
      y: 24 * dir,
      z: -70,
      rotateX: 6 * dir,
      scale: 0.96,
    });

    gsap.to(outgoing, {
      autoAlpha: 0,
      y: -20 * dir,
      z: 45,
      rotateX: -5 * dir,
      duration: 0.24,
      ease: "power2.in",
      onComplete: () => {
        outgoing.style.zIndex = "0";
        gsap.set(outgoing, { autoAlpha: 0, clearProps: "transform" });
      },
    });

    gsap.to(incoming, {
      autoAlpha: 1,
      y: 0,
      z: 0,
      rotateX: 0,
      scale: 1,
      duration: 0.46,
      delay: 0.06,
      ease: "power3.out",
    });

    if (targetIdx === 2) updateReel(reelIndex, false);
    if (targetIdx === 5 && !scratchInitialized) initScratchCanvas();
  }

  document.getElementById("start-btn").addEventListener("click", () => {
    AudioEngine.start();
    goToStage(1);
  });
  document.getElementById("audio-toggle").addEventListener("click", () => AudioEngine.toggle());
  prevBtn.addEventListener("click", () => goToStage(currentIndex - 1));
  nextBtn.addEventListener("click", () => goToStage(currentIndex + 1));
  document.getElementById("replay-btn").addEventListener("click", () => {
    resetExperience();
    goToStage(0);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") goToStage(currentIndex + 1);
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") goToStage(currentIndex - 1);
  });

  // Swipe navigation (respects interactive elements marked data-no-swipe)
  let swipeStartX = 0;
  let swipeStartY = 0;
  let swipeBlocked = false;
  const viewport = document.getElementById("stage-viewport");

  viewport.addEventListener("pointerdown", (e) => {
    swipeBlocked = Boolean(e.target.closest("[data-no-swipe]"));
    swipeStartX = e.clientX;
    swipeStartY = e.clientY;
  });

  viewport.addEventListener("pointerup", (e) => {
    if (swipeBlocked) return;
    const dx = e.clientX - swipeStartX;
    const dy = e.clientY - swipeStartY;
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goToStage(currentIndex + 1);
      else goToStage(currentIndex - 1);
    }
  });

  /* ------------------------------------------------------------------------
   * 6. Stage 2: Hold-to-Unlock Aura Ring (Pointer-Captured)
   * --------------------------------------------------------------------- */
  const auraTarget = document.getElementById("aura-hold-target");
  const auraCircle = document.getElementById("aura-progress");
  const auraStatus = document.getElementById("aura-status");
  const holdFeedback = document.getElementById("hold-feedback");
  const circumference = 452.39;
  let holdRAF = null;
  let holdStart = 0;
  let holdDone = false;

  function updateHold() {
    if (!holdStart) holdStart = performance.now();
    const elapsed = performance.now() - holdStart;
    const progress = Math.min(elapsed / 1200, 1);
    auraCircle.style.strokeDashoffset = String(circumference * (1 - progress));

    if (progress >= 1) {
      holdDone = true;
      haptic(18);
      auraTarget.classList.remove("is-holding");
      auraStatus.textContent = U.holdReadyBadge || "READY";
      holdFeedback.textContent = C.holdStage.unlockedLabel;
      gsap.to("#spotlight-main", { opacity: 0.7, scale: 0.94, duration: 0.8 });
      setTimeout(() => goToStage(2), 400);
      return;
    }
    holdRAF = requestAnimationFrame(updateHold);
  }

  function startHold(e) {
    if (holdDone) return;
    e.preventDefault();
    try {
      auraTarget.setPointerCapture(e.pointerId);
    } catch (_) {}
    AudioEngine.start();
    auraTarget.classList.add("is-holding");
    auraStatus.textContent = U.holdingBadge || "DIMMING";
    holdFeedback.textContent = C.holdStage.holdingLabel;
    holdStart = performance.now();
    holdRAF = requestAnimationFrame(updateHold);
  }

  function cancelHold() {
    if (holdDone) return;
    cancelAnimationFrame(holdRAF);
    auraTarget.classList.remove("is-holding");
    auraStatus.textContent = U.holdBadge || "HOLD";
    holdFeedback.textContent = U.holdIdleHint || "1.2s hold";
    gsap.to(auraCircle, { strokeDashoffset: circumference, duration: 0.25 });
  }

  auraTarget.addEventListener("contextmenu", (e) => e.preventDefault());
  auraTarget.addEventListener("pointerdown", startHold);
  auraTarget.addEventListener("pointerup", cancelHold);
  auraTarget.addEventListener("pointercancel", cancelHold);

  /* ------------------------------------------------------------------------
   * 7. Stage 3: 35mm Film Strip Scrubber + Drag Gesture + Resize Alignment
   * --------------------------------------------------------------------- */
  const filmTrack = document.getElementById("film-track");
  const filmViewport = document.getElementById("film-viewport");
  const reelReadout = document.getElementById("reel-readout");
  let reelIndex = 0;

  function updateReel(idx, animate = true) {
    const total = C.filmReel.frames.length;
    reelIndex = Math.max(0, Math.min(total - 1, idx));
    const frameWidth = filmTrack.children[0].offsetWidth || filmViewport.clientWidth;
    const offset = reelIndex * (frameWidth + 14);
    if (animate) {
      gsap.to(filmTrack, { x: -offset, duration: 0.52, ease: "power3.out" });
    } else {
      gsap.set(filmTrack, { x: -offset });
    }
    reelReadout.textContent = `0${reelIndex + 1} / 0${total}`;
    document.getElementById("reel-prev").disabled = reelIndex === 0;
    document.getElementById("reel-next").disabled = reelIndex === total - 1;
  }

  document.getElementById("reel-prev").addEventListener("click", () => updateReel(reelIndex - 1));
  document.getElementById("reel-next").addEventListener("click", () => updateReel(reelIndex + 1));
  window.addEventListener("resize", () => {
    if (currentIndex === 2) updateReel(reelIndex, false);
  });

  let reelDragX = 0;
  let reelDragging = false;
  filmViewport.addEventListener("pointerdown", (e) => {
    reelDragging = true;
    reelDragX = e.clientX;
  });
  filmViewport.addEventListener("pointerup", (e) => {
    if (!reelDragging) return;
    reelDragging = false;
    const dx = e.clientX - reelDragX;
    if (dx < -45) updateReel(reelIndex + 1);
    else if (dx > 45) updateReel(reelIndex - 1);
  });

  /* ------------------------------------------------------------------------
   * 8. Stage 4: 3D Flippable Card
   * --------------------------------------------------------------------- */
  const flipTrigger = document.getElementById("flip-card-trigger");
  const flipCardEl = document.getElementById("flip-card");
  let isFlipped = false;

  function toggleFlip() {
    isFlipped = !isFlipped;
    gsap.to(flipCardEl, {
      rotateY: isFlipped ? 180 : 0,
      duration: 0.72,
      ease: "back.out(1.3)",
    });
  }

  flipTrigger.addEventListener("click", toggleFlip);
  flipTrigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleFlip();
    }
  });

  /* ------------------------------------------------------------------------
   * 9. Stage 5: Realistic Light-Blow Candle Physics + Glowing Ember Wick
   * --------------------------------------------------------------------- */
  const micBtn = document.getElementById("mic-enable-btn");
  const micBtnText = document.getElementById("mic-btn-text");
  const flameWrap = document.getElementById("flame-wrap");
  const candleAura = document.getElementById("candle-aura");
  const candleWick = document.getElementById("candle-wick");
  const spotlightMain = document.getElementById("spotlight-main");
  const breathFill = document.getElementById("breath-fill");
  const candleStatus = document.getElementById("candle-status-text");
  const candleHoldZone = document.getElementById("candle-hold-zone");
  const smokeGroup = document.getElementById("smoke-group");
  const wishQuote = document.getElementById("wish-quote");

  let candleExtinguished = false;
  let micStream = null;
  let micCtx = null;
  let micRAF = null;
  let micActive = false;
  let holdBlowRAF = null;
  let holdBlowStart = 0;
  let holdDelayTimer = null;

  function applyFlamePhysics(intensity, ts) {
    // Organic flutter & sideways lean proportional to gentle/strong breath
    const flutter = Math.sin(ts * 0.055) * (9 + intensity * 26) + (Math.random() - 0.5) * 14 * intensity;
    const leanDeg = (Math.sin(ts * 0.025) * 0.4 + 0.6) * intensity * 24;
    const squishY = Math.max(0.44, 1 - intensity * 0.48 + Math.sin(ts * 0.09) * 0.08 * intensity);
    const stretchX = 1 + intensity * 0.22;

    gsap.set(flameWrap, {
      skewX: flutter,
      rotation: leanDeg,
      scaleY: squishY,
      scaleX: stretchX,
      opacity: Math.max(0.45, 1 - intensity * 0.35),
    });

    // Live room aura & spotlight flicker response
    const auraPulse = Math.max(0.25, 1 - intensity * 0.55 + Math.sin(ts * 0.07) * 0.16 * intensity);
    candleAura.style.opacity = String(auraPulse);
    candleAura.style.transform = `scale(${1 - intensity * 0.18})`;
    spotlightMain.style.opacity = String(0.75 + auraPulse * 0.25);
  }

  function resetFlamePhysics() {
    gsap.to(flameWrap, {
      skewX: 0,
      rotation: 0,
      scaleY: 1,
      scaleX: 1,
      opacity: 1,
      duration: 0.28,
      ease: "power2.out",
    });
    candleAura.style.opacity = "1";
    candleAura.style.transform = "scale(1)";
    spotlightMain.style.opacity = "1";
  }

  function extinguishCandle() {
    if (candleExtinguished) return;
    candleExtinguished = true;
    micActive = false;
    haptic(22);
    clearTimeout(holdDelayTimer);
    cancelAnimationFrame(micRAF);
    cancelAnimationFrame(holdBlowRAF);
    if (micStream) micStream.getTracks().forEach((t) => t.stop());
    if (micCtx && micCtx.state !== "closed") micCtx.close().catch(() => {});
    AudioEngine.unduck();

    breathFill.style.width = "100%";
    candleStatus.textContent = C.candle.postBlowTitle;
    micBtn.classList.add("hidden");
    wishQuote.classList.remove("hidden");
    AudioEngine.playBreathExtinguishChime();

    // Flame bends hard and snuffs out
    gsap.to(flameWrap, {
      skewX: 38,
      rotation: 26,
      scaleY: 0.05,
      scaleX: 1.4,
      opacity: 0,
      duration: 0.24,
      ease: "power2.in",
    });
    gsap.to(candleAura, { opacity: 0, duration: 0.55 });
    spotlightMain.style.opacity = "0.78";

    // Hot orange-red ember wick afterglow that cools down
    candleWick.classList.add("is-ember");
    setTimeout(() => candleWick.classList.remove("is-ember"), 1700);

    // 5 curling smoke wisps
    gsap.set(smokeGroup, { opacity: 1 });
    gsap.fromTo(
      ".smoke-wisp",
      { y: 0, x: 0, opacity: 0.78, scale: 0.5 },
      {
        y: -92,
        x: (i) => (i % 2 === 0 ? 16 : -14) + (Math.random() - 0.5) * 12,
        opacity: 0,
        scale: 2.1,
        duration: 2.6,
        stagger: 0.14,
        ease: "power1.out",
      }
    );

    if (typeof confetti === "function") {
      confetti({
        particleCount: 72,
        spread: 66,
        origin: { y: 0.55 },
        colors: ["#e6a95b", "#f3ece4", "#b5693c", "#9c2f3b"],
      });
    }
  }

  async function enableCandleMic() {
    if (candleExtinguished || micActive) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      candleStatus.textContent = C.candle.holdHint;
      return;
    }
    micActive = true;
    try {
      // Disable noiseSuppression & AGC so light blowing is NOT stripped out
      try {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        });
      } catch (_) {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      micCtx = new AudioCtx();
      if (micCtx.state === "suspended") {
        await micCtx.resume();
      }
      AudioEngine.duck(0.15);

      const source = micCtx.createMediaStreamSource(micStream);
      const analyser = micCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.4;
      source.connect(analyser);

      const bins = new Uint8Array(analyser.frequencyBinCount);
      const timeData = new Uint8Array(analyser.fftSize);
      const calibSamples = [];
      let baseline = 14;
      let calibrated = false;
      let emaDelta = 0;
      let chargeMs = 0;
      const targetChargeMs = 300;
      const startTime = performance.now();
      let lastTs = startTime;

      candleStatus.textContent = U.micCalibratingStatus || "Calibrating…";
      micBtnText.textContent = U.micCalibratingBtn || "Listening…";

      function monitor(ts) {
        if (candleExtinguished || !micActive) return;
        const dt = Math.min(50, ts - lastTs);
        lastTs = ts;
        analyser.getByteFrequencyData(bins);
        analyser.getByteTimeDomainData(timeData);

        // Low-band breath pressure (1..16) + broadband air hiss peak-weighted (20..84) + time RMS
        let low = 0;
        for (let i = 1; i < 16; i++) low += bins[i];
        let hiss = 0;
        for (let i = 20; i < 84; i++) hiss += bins[i];
        let sqSum = 0;
        for (let i = 0; i < timeData.length; i += 2) {
          const d = timeData[i] - 128;
          sqSum += d * d;
        }
        const rms = Math.sqrt(sqSum / (timeData.length / 2));
        const combinedEnergy = (low / 15) * 0.55 + (hiss / 64) * 0.5 + rms * 0.9;

        if (!calibrated) {
          if (combinedEnergy > 0.4) {
            calibSamples.push(combinedEnergy);
          }
          const elapsed = ts - startTime;
          if ((calibSamples.length >= 16 && elapsed >= 450) || elapsed >= 1200) {
            if (calibSamples.length > 0) {
              const sorted = calibSamples.slice().sort((a, b) => a - b);
              const p60Index = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.6));
              baseline = Math.max(8, sorted[p60Index]);
            } else {
              baseline = 14;
            }
            calibrated = true;
            candleStatus.textContent = U.micReadyStatus || "Blow gently near the mic";
            micBtnText.textContent = U.micReadyBtn || "Blow Gently";
          }
          micRAF = requestAnimationFrame(monitor);
          return;
        }

        const rawDelta = Math.max(0, combinedEnergy - baseline);
        emaDelta = emaDelta * 0.45 + rawDelta * 0.55;

        const flickerThreshold = Math.max(7, baseline * 0.25);
        const blowThreshold = Math.max(11, baseline * 0.38);

        if (emaDelta < flickerThreshold * 0.55 && combinedEnergy > 0.4) {
          baseline = baseline * 0.985 + combinedEnergy * 0.015;
        }

        if (emaDelta > flickerThreshold) {
          const visualIntensity = Math.min((emaDelta - flickerThreshold * 0.7) / 24, 1);
          applyFlamePhysics(visualIntensity, ts);

          if (emaDelta > blowThreshold) {
            const speedFactor = Math.min(2.2, 1.0 + (emaDelta - blowThreshold) / 14);
            chargeMs += dt * speedFactor;
          } else {
            chargeMs = Math.max(0, chargeMs - dt * 0.2);
          }
        } else {
          chargeMs = Math.max(0, chargeMs - dt * 0.3);
          resetFlamePhysics();
        }

        const pct = Math.min((chargeMs / targetChargeMs) * 100, 100);
        breathFill.style.width = `${pct}%`;

        if (chargeMs >= targetChargeMs) {
          extinguishCandle();
          return;
        }
        micRAF = requestAnimationFrame(monitor);
      }

      micRAF = requestAnimationFrame(monitor);
    } catch (_) {
      micActive = false;
      AudioEngine.unduck();
      candleStatus.textContent = `${U.micFallbackStatusPrefix || ""}${C.candle.holdHint}`;
      micBtnText.textContent = U.micFallbackBtn || C.candle.holdHint;
    }
  }

  micBtn.addEventListener("click", enableCandleMic);

  // Pointer-captured 1s hold fallback with matching physical flame flicker
  function holdBlowTick() {
    if (!holdBlowStart) holdBlowStart = performance.now();
    const now = performance.now();
    const progress = Math.min((now - holdBlowStart) / 1000, 1);
    breathFill.style.width = `${progress * 100}%`;
    applyFlamePhysics(0.35 + progress * 0.65, now);
    if (progress >= 1) {
      extinguishCandle();
      return;
    }
    holdBlowRAF = requestAnimationFrame(holdBlowTick);
  }

  candleHoldZone.addEventListener("contextmenu", (e) => e.preventDefault());
  candleHoldZone.addEventListener("pointerdown", (e) => {
    if (candleExtinguished) return;
    e.preventDefault();
    try {
      candleHoldZone.setPointerCapture(e.pointerId);
    } catch (_) {}
    clearTimeout(holdDelayTimer);
    holdDelayTimer = setTimeout(() => {
      if (candleExtinguished) return;
      holdBlowStart = performance.now();
      candleStatus.textContent = U.candleHoldStatus || "Making your wish…";
      holdBlowRAF = requestAnimationFrame(holdBlowTick);
    }, 120);
  });

  function cancelHoldBlow() {
    if (candleExtinguished) return;
    clearTimeout(holdDelayTimer);
    cancelAnimationFrame(holdBlowRAF);
    holdBlowStart = 0;
    resetFlamePhysics();
    gsap.to(breathFill, { width: "0%", duration: 0.25 });
    candleStatus.textContent = micActive
      ? (U.micReadyStatus || "Blow gently near the mic")
      : (U.candleIdleStatus || C.candle.holdHint);
  }

  candleHoldZone.addEventListener("pointerup", cancelHoldBlow);
  candleHoldZone.addEventListener("pointercancel", cancelHoldBlow);
  candleHoldZone.addEventListener("lostpointercapture", cancelHoldBlow);

  /* ------------------------------------------------------------------------
   * 10. Stage 6: Tactile Scratch-Off Canvas (destination-out)
   * --------------------------------------------------------------------- */
  function paintBronzeFoil(canvas, rect) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, "#7a5330");
    grad.addColorStop(0.35, "#e6a95b");
    grad.addColorStop(0.65, "#9c6d3b");
    grad.addColorStop(1, "#5c3b21");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let y = 0; y < rect.height; y += 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(rect.width, y);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(18, 11, 13, 0.72)";
    ctx.font = "600 13px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(U.scratchCanvasHint || "SCRATCH TO REVEAL", rect.width / 2, rect.height / 2 + 5);
    return ctx;
  }

  let resetScratchCardFn = null;

  function initScratchCanvas() {
    scratchInitialized = true;
    const frame = document.getElementById("scratch-frame");
    const canvas = document.getElementById("scratch-canvas");
    const progressLabel = document.getElementById("scratch-progress-label");
    let ctx = paintBronzeFoil(canvas, frame.getBoundingClientRect());
    let completed = false;

    resetScratchCardFn = () => {
      completed = false;
      scratching = false;
      lastPt = null;
      strokeCount = 0;
      canvas.style.opacity = "1";
      canvas.style.pointerEvents = "auto";
      progressLabel.textContent = `0${U.scratchProgressSuffix || "% revealed"}`;
      ctx = paintBronzeFoil(canvas, frame.getBoundingClientRect());
    };

    window.addEventListener("resize", () => {
      if (!completed && currentIndex === 5) {
        ctx = paintBronzeFoil(canvas, frame.getBoundingClientRect());
      }
    });

    let scratching = false;
    let lastPt = null;
    let strokeCount = 0;

    function getLocalPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function scratchTo(pt) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "#000000";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 38;
      ctx.beginPath();
      ctx.moveTo(lastPt ? lastPt.x : pt.x, lastPt ? lastPt.y : pt.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      lastPt = pt;
    }

    function measureCleared() {
      const sample = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const step = 16;
      for (let i = 3; i < sample.length; i += 4 * step) {
        if (sample[i] < 40) cleared++;
      }
      const totalSamples = Math.ceil(sample.length / (4 * step));
      const pct = Math.min(100, Math.round((cleared / totalSamples) * 100));
      progressLabel.textContent = `${pct}${U.scratchProgressSuffix || "% revealed"}`;

      if (pct >= 50 && !completed) {
        completed = true;
        haptic(16);
        progressLabel.textContent = U.scratchCompletedLabel || "Unlocked";
        gsap.to(canvas, { opacity: 0, duration: 0.55, onComplete: () => (canvas.style.pointerEvents = "none") });
      }
    }

    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.addEventListener("pointerdown", (e) => {
      if (completed) return;
      scratching = true;
      canvas.setPointerCapture(e.pointerId);
      lastPt = getLocalPt(e);
      scratchTo(lastPt);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!scratching || completed) return;
      scratchTo(getLocalPt(e));
      strokeCount++;
      if (strokeCount % 6 === 0) measureCleared();
    });

    canvas.addEventListener("pointerup", () => {
      scratching = false;
      lastPt = null;
      if (!completed) measureCleared();
    });
  }

  /* ------------------------------------------------------------------------
   * 11. Stage 7: Wax-Seal Letter Reveal + Audio Ducking
   * --------------------------------------------------------------------- */
  const waxSealBtn = document.getElementById("wax-seal-btn");
  const waxEnvelope = document.getElementById("wax-envelope");
  const linenLetter = document.getElementById("linen-letter");

  waxSealBtn.addEventListener("click", () => {
    if (letterOpened) return;
    letterOpened = true;
    haptic(15);
    AudioEngine.duck(0.25);

    const tl = gsap.timeline();
    tl.to(waxSealBtn, { scale: 1.18, rotation: -12, opacity: 0, duration: 0.35, ease: "power2.in" })
      .to(waxEnvelope, { scale: 0.94, opacity: 0, duration: 0.32, onComplete: () => waxEnvelope.classList.add("hidden") })
      .call(() => linenLetter.classList.remove("hidden"))
      .fromTo(
        linenLetter,
        { opacity: 0, y: 26, rotateX: -12 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.65, ease: "power3.out" }
      );
  });

  /* ------------------------------------------------------------------------
   * 12. Stage 8: Psychological Peak-End Encore + 9:16 Keepsake PNG Export
   * --------------------------------------------------------------------- */
  const cakeStage = document.getElementById("cake-stage");
  const cakeSlice = document.getElementById("cake-slice");
  const cakeKnife = document.getElementById("cake-knife");
  const cakeHint = document.getElementById("cake-hint");
  const encoreBtn = document.getElementById("encore-reveal-btn");
  const finalePlaque = document.getElementById("finale-plaque");
  const saveKeepsakeBtn = document.getElementById("save-keepsake-btn");
  let cakeCut = false;
  let encoreRevealed = false;

  function triggerCakeCut() {
    if (cakeCut) return;
    cakeCut = true;
    haptic(18);
    AudioEngine.playEncoreChord();

    const tl = gsap.timeline();
    tl.set(cakeKnife, { opacity: 1, y: -18 })
      .to(cakeKnife, { y: 24, duration: 0.42, ease: "power2.inOut" })
      .to(cakeKnife, { opacity: 0, duration: 0.25 })
      .to(cakeSlice, { x: 22, y: 10, rotation: 8, duration: 0.65, ease: "power3.out" }, "-=0.15")
      .to(cakeHint, { opacity: 0, duration: 0.25 }, "<")
      .call(() => {
        cakeHint.classList.add("hidden");
        encoreBtn.classList.remove("hidden");
        gsap.fromTo(encoreBtn, { opacity: 0, y: 10, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power2.out" });
      });

    if (typeof confetti === "function") {
      confetti({
        particleCount: 38,
        spread: 65,
        startVelocity: 22,
        gravity: 0.5,
        scalar: 0.8,
        origin: { y: 0.48 },
        colors: ["#e6a95b", "#f3ece4", "#c88642"],
      });
    }
  }

  cakeStage.addEventListener("click", triggerCakeCut);
  cakeStage.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerCakeCut();
    }
  });

  encoreBtn.addEventListener("click", () => {
    if (encoreRevealed) return;
    encoreRevealed = true;
    haptic(18);
    AudioEngine.playEncoreChord();

    gsap.to(encoreBtn, {
      scale: 0.9,
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
      onComplete: () => {
        encoreBtn.classList.add("hidden");
        finalePlaque.classList.remove("hidden");
        saveKeepsakeBtn.classList.remove("hidden");
        gsap.fromTo(
          finalePlaque,
          { opacity: 0, y: 24, rotateX: -10, scale: 0.95 },
          { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 0.72, ease: "power3.out" }
        );
        gsap.fromTo(
          saveKeepsakeBtn,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, delay: 0.25, ease: "power2.out" }
        );
      },
    });

    // Serene slow-falling warm golden ember shower (low gravity, warm tones)
    if (typeof confetti === "function") {
      confetti({
        particleCount: 55,
        spread: 85,
        startVelocity: 24,
        gravity: 0.45,
        scalar: 0.85,
        ticks: 240,
        origin: { y: 0.35 },
        colors: ["#e6a95b", "#f3ece4", "#c88642"],
      });
    }
  });

  saveKeepsakeBtn.addEventListener("click", async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const canvas = document.createElement("canvas");
    const w = 1080;
    const h = 1920;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    // Deep velvet cinema gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#120b0d");
    bg.addColorStop(0.5, "#1f1116");
    bg.addColorStop(1, "#0d0709");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Warm spotlight glow
    const spot = ctx.createRadialGradient(w / 2, h * 0.28, 10, w / 2, h * 0.28, w * 0.72);
    spot.addColorStop(0, "rgba(230, 169, 91, 0.28)");
    spot.addColorStop(1, "rgba(18, 11, 13, 0)");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    // Double cinema frame border
    ctx.strokeStyle = "rgba(230, 169, 91, 0.52)";
    ctx.lineWidth = 3;
    ctx.strokeRect(72, 72, w - 144, h - 144);
    ctx.strokeStyle = "rgba(243, 236, 228, 0.16)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(92, 92, w - 184, h - 184);

    ctx.textAlign = "center";
    ctx.fillStyle = "#e6a95b";
    ctx.font = "500 28px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(C.editionLabel.toUpperCase(), w / 2, 220);

    ctx.fillStyle = "#f3ece4";
    ctx.font = "500 84px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(C.finale.title, w / 2, 410);

    ctx.fillStyle = "rgba(230, 169, 91, 0.9)";
    ctx.font = "italic 400 44px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(C.dateOfBirth || C.dateLabel, w / 2, 492);

    // Postscript wrap
    ctx.fillStyle = "rgba(243, 236, 228, 0.9)";
    ctx.font = "italic 400 46px 'Cormorant Garamond', Georgia, serif";
    const words = C.finale.postscript.split(" ");
    let line = "";
    let y = 780;
    words.forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > w - 260) {
        ctx.fillText(line, w / 2, y);
        line = word;
        y += 64;
      } else {
        line = test;
      }
    });
    if (line) ctx.fillText(line, w / 2, y);

    ctx.fillStyle = "#e6a95b";
    ctx.font = "600 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(C.scratchCard.code, w / 2, 1480);

    ctx.fillStyle = "rgba(243, 236, 228, 0.62)";
    ctx.font = "400 30px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(C.letter.signature, w / 2, 1660);

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const filename = `${C.recipientName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-velvet-cinema-keepsake.png`;
      const file = new File([blob], filename, { type: "image/png" });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: C.finale.title,
            text: C.finale.postscript,
            files: [file],
          });
          return;
        } catch (_) {
          // Fall back to direct download if cancelled/unsupported
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  });

  function resetExperience() {
    // Stage 2: Aura Ring
    holdDone = false;
    cancelAnimationFrame(holdRAF);
    auraTarget.classList.remove("is-holding");
    auraCircle.style.strokeDashoffset = String(circumference);
    auraStatus.textContent = U.holdBadge || "HOLD";
    holdFeedback.textContent = U.holdIdleHint || "1.2s hold";
    gsap.set("#spotlight-main", { opacity: 1, scale: 1 });

    // Stage 3: Film Reel
    updateReel(0, false);

    // Stage 4: Flip Card
    isFlipped = false;
    gsap.set(flipCardEl, { rotateY: 0 });

    // Stage 5: Candle
    candleExtinguished = false;
    micActive = false;
    clearTimeout(holdDelayTimer);
    cancelAnimationFrame(micRAF);
    cancelAnimationFrame(holdBlowRAF);
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (micCtx && micCtx.state !== "closed") micCtx.close().catch(() => {});
    micBtn.classList.remove("hidden");
    micBtnText.textContent = C.candle.micButtonLabel;
    breathFill.style.width = "0%";
    candleStatus.textContent = U.candleIdleStatus || C.candle.holdHint;
    wishQuote.classList.add("hidden");
    candleWick.classList.remove("is-ember");
    gsap.set(flameWrap, { skewX: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1 });
    gsap.set(candleAura, { opacity: 1, scale: 1 });
    gsap.set(smokeGroup, { opacity: 0 });

    // Stage 6: Scratch Card
    if (resetScratchCardFn) resetScratchCardFn();

    // Stage 7: Letter
    letterOpened = false;
    waxEnvelope.classList.remove("hidden");
    gsap.set(waxEnvelope, { scale: 1, opacity: 1 });
    gsap.set(waxSealBtn, { scale: 1, rotation: 0, opacity: 1 });
    linenLetter.classList.add("hidden");
    AudioEngine.unduck();

    // Stage 8: Cake & Encore Finale
    cakeCut = false;
    gsap.set(cakeSlice, { x: 0, y: 0, rotation: 0 });
    gsap.set(cakeKnife, { opacity: 0, y: 0 });
    cakeHint.classList.remove("hidden");
    gsap.set(cakeHint, { opacity: 1 });
    encoreRevealed = false;
    encoreBtn.classList.add("hidden");
    gsap.set(encoreBtn, { scale: 1, opacity: 1 });
    finalePlaque.classList.add("hidden");
    saveKeepsakeBtn.classList.add("hidden");
  }

  hydrateConfig();
  initDustMotes();
  init3DTiltAndSpotlight();
  updateChrome();
})();
