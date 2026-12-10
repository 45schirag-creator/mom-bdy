(() => {
  const C = window.BIRTHDAY_CONFIG;
  if (!C) return;

  /* ------------------------------------------------------------------------
   * 1. Editorial Botanical & Geometric SVG Artwork
   * --------------------------------------------------------------------- */
  function buildEditorialSVG(theme) {
    const palettes = {
      "sienna-sun": ["#efe2d1", "#b4532a", "#c69749"],
      "botanical-press": ["#e8e2d5", "#4c5c4b", "#b4532a"],
      "terracotta-arch": ["#f0dfd0", "#9c4421", "#c69749"],
      "golden-horizon": ["#f3e9d6", "#c69749", "#78572b"],
    };
    const [paper, primary, accent] = palettes[theme] || palettes["sienna-sun"];
    return `
      <svg viewBox="0 0 360 320" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="320" fill="${paper}"/>
        <circle cx="180" cy="128" r="56" fill="${accent}" fill-opacity="0.28"/>
        <path d="M90 280 C90 165, 270 165, 270 280" fill="none" stroke="${primary}" stroke-width="1.6" stroke-opacity="0.72"/>
        <path d="M122 280 C122 195, 238 195, 238 280" fill="${primary}" fill-opacity="0.14"/>
        <line x1="180" y1="68" x2="180" y2="255" stroke="${primary}" stroke-width="1.2" stroke-opacity="0.5"/>
        <ellipse cx="155" cy="146" rx="22" ry="9" transform="rotate(-26 155 146)" fill="${primary}" fill-opacity="0.45"/>
        <ellipse cx="205" cy="176" rx="22" ry="9" transform="rotate(26 205 176)" fill="${accent}" fill-opacity="0.55"/>
        <circle cx="180" cy="96" r="14" fill="${primary}" fill-opacity="0.78"/>
      </svg>`;
  }

  function renderVisual(el, photoPath, artTheme) {
    if (photoPath) {
      const img = document.createElement("img");
      img.src = photoPath;
      img.alt = "Polaroid memory";
      img.onerror = () => (el.innerHTML = buildEditorialSVG(artTheme));
      el.innerHTML = "";
      el.appendChild(img);
    } else {
      el.innerHTML = buildEditorialSVG(artTheme);
    }
  }

  /* ------------------------------------------------------------------------
   * 2. Web Audio Ambient Score + Ducking + Subtle Chime
   * --------------------------------------------------------------------- */
  const AudioEngine = (() => {
    let ctx = null;
    let masterGain = null;
    let isPlaying = false;
    let audioEl = null;
    let padReady = false;
    const baseVol = 0.22;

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
        const src = ctx.createMediaElementSource(audioEl);
        src.connect(masterGain);
        audioEl.addEventListener("error", buildPad);
      } else {
        buildPad();
      }
    }

    function buildPad() {
      if (!ctx || padReady) return;
      padReady = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 540;
      filter.connect(masterGain);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 160;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      // Warm Cmaj9 chord
      [130.81, 196.0, 246.94, 293.66, 329.63].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = f;
        g.gain.value = 0.032;
        osc.connect(g);
        g.connect(filter);
        osc.start();
      });
    }

    async function start() {
      init();
      if (!ctx) return;
      if (ctx.state === "suspended") await ctx.resume();
      if (audioEl) audioEl.play().catch(buildPad);
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(baseVol, ctx.currentTime + 0.8);
      isPlaying = true;
      syncIcons();
    }

    function stop() {
      if (!ctx || !masterGain) return;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      isPlaying = false;
      syncIcons();
    }

    function toggle() {
      if (isPlaying) stop();
      else start();
    }

    function duck(ratio = 0.25) {
      if (!ctx || !masterGain || !isPlaying) return;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(baseVol * ratio, ctx.currentTime + 0.6);
    }

    function unduck() {
      if (!ctx || !masterGain || !isPlaying) return;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(baseVol, ctx.currentTime + 0.7);
    }

    function playChime() {
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.28);
        g.gain.setValueAtTime(0.08, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.95);
      } catch (_) {}
    }

    function syncIcons() {
      document.getElementById("audio-icon-on").classList.toggle("hidden", !isPlaying);
      document.getElementById("audio-icon-off").classList.toggle("hidden", isPlaying);
    }

    return { start, toggle, duck, unduck, playChime };
  })();

  /* ------------------------------------------------------------------------
   * 3. Hydrate DOM from config.js
   * --------------------------------------------------------------------- */
  function hydrate() {
    document.getElementById("issue-label").textContent = C.issueLabel;
    document.getElementById("cover-eyebrow").textContent = C.cover.eyebrow;
    document.getElementById("cover-headline").textContent = C.cover.headline;
    document.getElementById("cover-date").textContent = C.dateLabel;
    document.getElementById("cover-subtitle").textContent = C.cover.subtitle;
    document.getElementById("cover-monogram").textContent = C.monogram || "M";
    document.getElementById("cover-hold-label").textContent = C.cover.holdLabel;
    document.getElementById("cover-hold-hint").textContent = C.cover.holdHint;

    document.getElementById("polaroid-eyebrow").textContent = C.polaroids.eyebrow;
    document.getElementById("polaroid-title").textContent = C.polaroids.title;
    document.getElementById("polaroid-instruction").textContent = C.polaroids.instruction;

    document.getElementById("slips-eyebrow").textContent = C.editorialSlips.eyebrow;
    document.getElementById("slips-title").textContent = C.editorialSlips.title;
    document.getElementById("slips-quote").textContent = C.editorialSlips.quote;
    const slipsGrid = document.getElementById("slips-grid");
    C.editorialSlips.slips.forEach((s) => {
      const card = document.createElement("article");
      card.className = "slip-card";
      card.innerHTML = `
        <span class="slip-num">${s.num}</span>
        <h3 class="slip-heading">${s.heading}</h3>
        <p class="slip-text">${s.text}</p>
      `;
      slipsGrid.appendChild(card);
    });

    document.getElementById("candle-eyebrow").textContent = C.candle.eyebrow;
    document.getElementById("candle-title").textContent = C.candle.title;
    document.getElementById("candle-subtitle").textContent = C.candle.subtitle;
    document.getElementById("mic-btn-text").textContent = C.candle.micButtonLabel;
    document.getElementById("wish-quote").textContent = C.candle.wishMessage;

    document.getElementById("scratch-eyebrow").textContent = C.scratchPass.eyebrow;
    document.getElementById("scratch-title").textContent = C.scratchPass.title;
    document.getElementById("scratch-instruction").textContent = C.scratchPass.instruction;
    document.getElementById("scratch-badge").textContent = C.scratchPass.revealBadge;
    document.getElementById("scratch-reveal-title").textContent = C.scratchPass.revealTitle;
    document.getElementById("scratch-reveal-detail").textContent = C.scratchPass.revealDetail;
    document.getElementById("scratch-code").textContent = C.scratchPass.code;

    document.getElementById("letter-eyebrow").textContent = C.letter.eyebrow;
    document.getElementById("letter-title").textContent = C.letter.title;
    document.getElementById("letter-instruction").textContent = C.letter.instruction;
    document.getElementById("wax-initial").textContent = C.letter.sealInitial || C.monogram;

    const p0 = C.letter.pages[0];
    const p1 = C.letter.pages[1];
    document.getElementById("p0-label").textContent = p0.pageLabel;
    document.getElementById("p0-date").textContent = p0.date;
    document.getElementById("p0-heading").textContent = p0.heading;
    p0.paragraphs.forEach((t) => {
      const p = document.createElement("p");
      p.textContent = t;
      document.getElementById("p0-body").appendChild(p);
    });
    document.getElementById("to-page-1").textContent = p0.ctaNext;

    document.getElementById("p1-label").textContent = p1.pageLabel;
    document.getElementById("p1-date").textContent = p1.date;
    document.getElementById("p1-heading").textContent = p1.heading;
    p1.paragraphs.forEach((t) => {
      const p = document.createElement("p");
      p.textContent = t;
      document.getElementById("p1-body").appendChild(p);
    });
    document.getElementById("p1-closing").textContent = p1.closing;
    document.getElementById("p1-signature").textContent = p1.signature;
    document.getElementById("to-page-0").textContent = p1.ctaPrev;

    document.getElementById("export-eyebrow").textContent = C.exportStage.eyebrow;
    document.getElementById("export-title").textContent = C.exportStage.title;
    document.getElementById("export-subtitle").textContent = C.exportStage.subtitle;
    document.getElementById("download-btn-text").textContent = C.exportStage.downloadLabel;
    document.getElementById("share-card-btn").textContent = C.exportStage.shareLabel;

    document.getElementById("colophon-eyebrow").textContent = C.colophon.eyebrow;
    document.getElementById("colophon-title").textContent = C.colophon.title;
    document.getElementById("colophon-dedication").textContent = C.colophon.dedication;
    document.getElementById("replay-btn").textContent = C.colophon.replayLabel;
    const metaEl = document.getElementById("colophon-meta");
    C.colophon.meta.forEach((m) => {
      const row = document.createElement("div");
      row.className = "colophon-row";
      row.innerHTML = `<span class="colophon-label">${m.label}</span><span class="colophon-val">${m.value}</span>`;
      metaEl.appendChild(row);
    });
  }

  /* ------------------------------------------------------------------------
   * 4. Interrupt-Safe GSAP 3 Stage Controller
   * --------------------------------------------------------------------- */
  const stages = Array.from(document.querySelectorAll(".stage"));
  const dotsWrap = document.getElementById("progress-dots");
  const prevBtn = document.getElementById("prev-stage-btn");
  const nextBtn = document.getElementById("next-stage-btn");
  const counterEl = document.getElementById("stage-counter");

  let currentIdx = 0;
  let scratchReady = false;
  let scratchCompleted = false;
  let letterOpened = false;

  stages.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "progress-dot" + (idx === 0 ? " is-active" : "");
    dot.setAttribute("aria-label", `Chapter ${idx + 1}`);
    dot.addEventListener("click", () => goToStage(idx));
    dotsWrap.appendChild(dot);
  });

  function updateChrome() {
    counterEl.textContent = `0${currentIdx + 1} / 0${stages.length}`;
    prevBtn.disabled = currentIdx === 0;
    nextBtn.disabled = currentIdx === stages.length - 1;
    Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle("is-active", i === currentIdx));
  }

  function goToStage(targetIdx) {
    if (targetIdx === currentIdx || targetIdx < 0 || targetIdx >= stages.length) return;
    gsap.killTweensOf(stages);

    const dir = targetIdx > currentIdx ? 1 : -1;
    const outgoing = stages[currentIdx];
    const incoming = stages[targetIdx];

    if (currentIdx === 5 && letterOpened) AudioEngine.unduck();
    if (targetIdx === 5 && letterOpened) AudioEngine.duck(0.24);

    currentIdx = targetIdx;
    updateChrome();

    stages.forEach((s) => {
      if (s !== outgoing && s !== incoming) {
        s.classList.remove("is-active");
        gsap.set(s, { autoAlpha: 0, clearProps: "transform" });
      }
    });

    incoming.classList.add("is-active");
    gsap.set(incoming, { autoAlpha: 0, y: 20 * dir });

    gsap.to(outgoing, {
      autoAlpha: 0,
      y: -16 * dir,
      duration: 0.26,
      ease: "power2.in",
      onComplete: () => {
        outgoing.classList.remove("is-active");
        gsap.set(outgoing, { clearProps: "transform" });
      },
    });

    gsap.to(incoming, {
      autoAlpha: 1,
      y: 0,
      duration: 0.42,
      delay: 0.06,
      ease: "power3.out",
    });

    if (targetIdx === 4 && !scratchReady) initScratchCanvas();
    if (targetIdx === 6) renderEditorialCard();
  }

  document.getElementById("audio-toggle").addEventListener("click", () => AudioEngine.toggle());
  prevBtn.addEventListener("click", () => goToStage(currentIdx - 1));
  nextBtn.addEventListener("click", () => goToStage(currentIdx + 1));
  document.getElementById("replay-btn").addEventListener("click", () => goToStage(0));
  document.getElementById("cover-skip-btn").addEventListener("click", () => {
    AudioEngine.start();
    goToStage(1);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") goToStage(currentIdx + 1);
    if (e.key === "ArrowLeft") goToStage(currentIdx - 1);
  });

  const viewport = document.getElementById("stage-viewport");
  let swipeX = 0;
  let swipeY = 0;
  let swipeLocked = false;
  viewport.addEventListener("pointerdown", (e) => {
    swipeLocked = Boolean(e.target.closest("[data-no-swipe]"));
    swipeX = e.clientX;
    swipeY = e.clientY;
  });
  viewport.addEventListener("pointerup", (e) => {
    if (swipeLocked) return;
    const dx = e.clientX - swipeX;
    const dy = e.clientY - swipeY;
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goToStage(currentIdx + 1);
      else goToStage(currentIdx - 1);
    }
  });

  /* ------------------------------------------------------------------------
   * 5. Stage 1: Cover Hold-to-Unseal Ring (with Pointer Capture)
   * --------------------------------------------------------------------- */
  const coverHoldTarget = document.getElementById("cover-hold-target");
  const coverHoldRing = document.getElementById("cover-hold-ring");
  const coverCirc = 402.12;
  let coverRAF = null;
  let coverStart = 0;
  let coverDone = false;

  function tickCoverHold() {
    if (!coverStart) coverStart = performance.now();
    const p = Math.min((performance.now() - coverStart) / 1100, 1);
    coverHoldRing.style.strokeDashoffset = String(coverCirc * (1 - p));
    if (p >= 1) {
      coverDone = true;
      coverHoldTarget.classList.remove("is-holding");
      AudioEngine.playChime();
      setTimeout(() => goToStage(1), 180);
      return;
    }
    coverRAF = requestAnimationFrame(tickCoverHold);
  }

  coverHoldTarget.addEventListener("pointerdown", (e) => {
    if (coverDone) return;
    e.preventDefault();
    try {
      coverHoldTarget.setPointerCapture(e.pointerId);
    } catch (_) {}
    AudioEngine.start();
    coverHoldTarget.classList.add("is-holding");
    coverStart = performance.now();
    coverRAF = requestAnimationFrame(tickCoverHold);
  });

  function cancelCoverHold() {
    if (coverDone) return;
    cancelAnimationFrame(coverRAF);
    coverHoldTarget.classList.remove("is-holding");
    gsap.to(coverHoldRing, { strokeDashoffset: coverCirc, duration: 0.25 });
  }

  coverHoldTarget.addEventListener("pointerup", cancelCoverHold);
  coverHoldTarget.addEventListener("pointercancel", cancelCoverHold);

  /* ------------------------------------------------------------------------
   * 6. Stage 2: Draggable & Flippable 3D Polaroid Stack
   * --------------------------------------------------------------------- */
  const deckEl = document.getElementById("polaroid-deck");
  const deckCounter = document.getElementById("deck-counter");
  const totalPolaroids = C.polaroids.cards.length;
  let cardOrder = C.polaroids.cards.map((card, i) => ({ ...card, origIdx: i, flipped: false }));

  function buildPolaroidDeck() {
    deckEl.innerHTML = "";
    cardOrder.forEach((card, stackPos) => {
      const item = document.createElement("div");
      item.className = "polaroid-item";
      item.dataset.origIdx = String(card.origIdx);

      const inner = document.createElement("div");
      inner.className = "polaroid-card-inner";
      inner.innerHTML = `
        <div class="polaroid-face polaroid-front">
          <div class="polaroid-photo-box"></div>
          <div class="polaroid-caption-bar">
            <span class="polaroid-caption">${card.caption}</span>
            <span class="polaroid-date">${card.date}</span>
          </div>
        </div>
        <div class="polaroid-face polaroid-back">
          <span class="eyebrow">${card.date}</span>
          <p class="polaroid-back-note">${card.backNote}</p>
          <span class="micro-hint">Tap to turn front · Drag to pass</span>
        </div>
      `;
      renderVisual(inner.querySelector(".polaroid-photo-box"), card.photo, card.artTheme);
      item.appendChild(inner);
      deckEl.appendChild(item);
      attachPolaroidGestures(item, inner, card);
    });
    layoutDeck(false);
  }

  function layoutDeck(animate = true) {
    const items = Array.from(deckEl.children);
    const tilts = [0, -3.5, 2.8, -1.8];
    items.forEach((item, idx) => {
      // Top card is the last DOM child so it sits visually on top
      const depth = items.length - 1 - idx;
      const zIndex = idx + 1;
      const scale = Math.max(0.88, 1 - depth * 0.04);
      const yOffset = depth * 7;
      const rot = depth === 0 ? 0 : tilts[depth % tilts.length];
      item.style.zIndex = String(zIndex);
      item.style.pointerEvents = depth === 0 ? "auto" : "none";

      if (animate) {
        gsap.to(item, { x: 0, y: yOffset, scale, rotation: rot, duration: 0.42, ease: "power3.out" });
      } else {
        gsap.set(item, { x: 0, y: yOffset, scale, rotation: rot });
      }
    });

    const topItem = items[items.length - 1];
    const activeNum = Number(topItem.dataset.origIdx) + 1;
    deckCounter.textContent = `0${activeNum} / 0${totalPolaroids}`;
  }

  function cycleTopCard(direction = 1) {
    const topItem = deckEl.lastElementChild;
    if (!topItem) return;
    const inner = topItem.querySelector(".polaroid-card-inner");
    const cardData = cardOrder.find((c) => String(c.origIdx) === topItem.dataset.origIdx);
    if (cardData) cardData.flipped = false;
    gsap.set(inner, { rotateY: 0 });

    gsap.to(topItem, {
      x: direction * 240,
      rotation: direction * 16,
      opacity: 0,
      duration: 0.28,
      ease: "power2.in",
      onComplete: () => {
        if (direction > 0) {
          deckEl.insertBefore(topItem, deckEl.firstElementChild);
        } else {
          const bottomItem = deckEl.firstElementChild;
          deckEl.appendChild(bottomItem);
        }
        gsap.set(topItem, { x: 0, opacity: 1 });
        layoutDeck(true);
      },
    });
  }

  function attachPolaroidGestures(item, inner, cardObj) {
    let startX = 0;
    let startY = 0;
    let dragging = false;
    let moved = false;

    item.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      item.setPointerCapture(e.pointerId);
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
    });

    item.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 8) moved = true;
      if (moved) {
        gsap.set(item, { x: dx, y: dy * 0.25, rotation: dx * 0.08 });
      }
    });

    item.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - startX;
      if (!moved) {
        cardObj.flipped = !cardObj.flipped;
        gsap.to(inner, { rotateY: cardObj.flipped ? 180 : 0, duration: 0.62, ease: "back.out(1.25)" });
        return;
      }
      if (Math.abs(dx) > 68) {
        cycleTopCard(dx > 0 ? 1 : -1);
      } else {
        gsap.to(item, { x: 0, y: 0, rotation: 0, duration: 0.4, ease: "elastic.out(1, 0.7)" });
      }
    });
  }

  document.getElementById("deck-next").addEventListener("click", () => cycleTopCard(1));
  document.getElementById("deck-prev").addEventListener("click", () => {
    const bottomItem = deckEl.firstElementChild;
    if (!bottomItem) return;
    deckEl.appendChild(bottomItem);
    layoutDeck(true);
  });

  /* ------------------------------------------------------------------------
   * 7. Stage 4: Real Mic Candle Blow + Live Radial Breath Meter + 2s Hold
   * --------------------------------------------------------------------- */
  const micBtn = document.getElementById("mic-enable-btn");
  const flameWrap = document.getElementById("flame-wrap");
  const arcLive = document.getElementById("arc-live");
  const arcSustain = document.getElementById("arc-sustain");
  const candleStatus = document.getElementById("candle-status-text");
  const candleZone = document.getElementById("candle-hold-zone");
  const smokeGroup = document.getElementById("smoke-group");
  const wishQuote = document.getElementById("wish-quote");

  const liveCirc = 603.19;
  const sustainCirc = 540.35;
  let extinguished = false;
  let micStream = null;
  let micCtx = null;
  let micRAF = null;
  let holdRAF = null;
  let holdStart = 0;

  function setMeters(liveRatio, sustainRatio) {
    arcLive.style.strokeDashoffset = String(liveCirc * (1 - Math.min(1, Math.max(0, liveRatio))));
    arcSustain.style.strokeDashoffset = String(sustainCirc * (1 - Math.min(1, Math.max(0, sustainRatio))));
  }

  function extinguishCandle() {
    if (extinguished) return;
    extinguished = true;
    cancelAnimationFrame(micRAF);
    cancelAnimationFrame(holdRAF);
    if (micStream) micStream.getTracks().forEach((t) => t.stop());
    if (micCtx && micCtx.state !== "closed") micCtx.close().catch(() => {});

    setMeters(1, 1);
    candleStatus.textContent = C.candle.postBlowTitle;
    micBtn.classList.add("hidden");
    wishQuote.classList.remove("hidden");
    AudioEngine.playChime();

    gsap.to(flameWrap, { scale: 0, opacity: 0, duration: 0.32, ease: "power2.in" });
    gsap.set(smokeGroup, { opacity: 1 });
    gsap.fromTo(
      ".smoke-wisp",
      { y: 0, opacity: 0.72, scale: 0.6 },
      { y: -68, opacity: 0, scale: 1.85, duration: 2.0, stagger: 0.16, ease: "power1.out" }
    );

    if (typeof confetti === "function") {
      confetti({
        particleCount: 72,
        spread: 66,
        origin: { y: 0.54 },
        colors: ["#b4532a", "#c69749", "#f6f1ea", "#5c534c"],
      });
    }
  }

  async function enableLiveBreathMic() {
    if (extinguished) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      candleStatus.textContent = `Mic unavailable — ${C.candle.holdHint}`;
      return;
    }

    try {
      try {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        });
      } catch (_) {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      micCtx = new AudioCtx();
      const src = micCtx.createMediaStreamSource(micStream);
      const analyser = micCtx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);

      const bins = new Uint8Array(analyser.frequencyBinCount);
      const calib = [];
      let baseline = 26;
      let calibrated = false;
      let sustainedMs = 0;
      const startTime = performance.now();
      let lastTs = startTime;

      candleStatus.textContent = "Calibrating room floor…";
      micBtn.textContent = "Calibrating…";

      function tick(ts) {
        if (extinguished) return;
        const dt = ts - lastTs;
        lastTs = ts;
        analyser.getByteFrequencyData(bins);

        let sum = 0;
        for (let i = 2; i < 30; i++) sum += bins[i];
        const energy = sum / 28;

        if (!calibrated) {
          calib.push(energy);
          if (ts - startTime >= 450) {
            baseline = calib.reduce((a, b) => a + b, 0) / Math.max(1, calib.length);
            calibrated = true;
            candleStatus.textContent = "Live breath meter active — blow steadily";
            micBtn.textContent = "Listening…";
          }
          micRAF = requestAnimationFrame(tick);
          return;
        }

        const delta = Math.max(0, energy - baseline);
        const liveIntensity = Math.min(delta / 45, 1);

        if (delta > 16) {
          sustainedMs += dt;
          gsap.set(flameWrap, {
            skewX: (Math.random() - 0.5) * 26 * liveIntensity,
            scaleY: 1 - 0.36 * liveIntensity,
          });
        } else {
          sustainedMs = Math.max(0, sustainedMs - dt * 0.65);
          gsap.set(flameWrap, { skewX: 0, scaleY: 1 });
        }

        setMeters(liveIntensity, sustainedMs / 620);
        if (sustainedMs >= 620) {
          extinguishCandle();
          return;
        }
        micRAF = requestAnimationFrame(tick);
      }

      micRAF = requestAnimationFrame(tick);
    } catch (_) {
      candleStatus.textContent = `Mic unavailable — ${C.candle.holdHint}`;
      micBtn.textContent = "Use 2s Hold Fallback";
    }
  }

  micBtn.addEventListener("click", enableLiveBreathMic);

  function tickHoldBlow(ts) {
    if (!holdStart) holdStart = ts;
    const p = Math.min((ts - holdStart) / 2000, 1);
    setMeters(0.75, p);
    gsap.set(flameWrap, { skewX: Math.sin(ts * 0.04) * 12, scaleY: 1 - p * 0.4 });
    if (p >= 1) {
      extinguishCandle();
      return;
    }
    holdRAF = requestAnimationFrame(tickHoldBlow);
  }

  candleZone.addEventListener("pointerdown", (e) => {
    if (extinguished) return;
    e.preventDefault();
    candleZone.setPointerCapture(e.pointerId);
    holdStart = 0;
    candleStatus.textContent = "Blowing out candle…";
    holdRAF = requestAnimationFrame(tickHoldBlow);
  });

  function cancelHoldBlow() {
    if (extinguished) return;
    cancelAnimationFrame(holdRAF);
    setMeters(0, 0);
    gsap.to(flameWrap, { skewX: 0, scaleY: 1, duration: 0.2 });
    candleStatus.textContent = "Hold flame 2s or enable live breath meter";
  }

  candleZone.addEventListener("pointerup", cancelHoldBlow);
  candleZone.addEventListener("pointercancel", cancelHoldBlow);

  /* ------------------------------------------------------------------------
   * 8. Stage 5: Scratch-Off Gift Pass (Terracotta & Gold Foil + Chime)
   * --------------------------------------------------------------------- */
  function paintEditorialFoil(canvas, rect) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const g = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    g.addColorStop(0, "#994624");
    g.addColorStop(0.42, "#d8a85b");
    g.addColorStop(0.72, "#b4532a");
    g.addColorStop(1, "#7d3618");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.strokeStyle = "rgba(255, 250, 240, 0.14)";
    for (let y = 0; y < rect.height; y += 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(rect.width, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#fdfaf5";
    ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SCRATCH TO UNCOVER GIFT PASS", rect.width / 2, rect.height / 2 + 4);
    return ctx;
  }

  function initScratchCanvas() {
    scratchReady = true;
    const frame = document.getElementById("scratch-frame");
    const canvas = document.getElementById("scratch-canvas");
    const label = document.getElementById("scratch-progress-label");
    let ctx = paintEditorialFoil(canvas, frame.getBoundingClientRect());

    window.addEventListener("resize", () => {
      if (!scratchCompleted && currentIdx === 4) {
        ctx = paintEditorialFoil(canvas, frame.getBoundingClientRect());
      }
    });

    let active = false;
    let last = null;
    let ticks = 0;

    const pt = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const erase = (p) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "#000000";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 40;
      ctx.beginPath();
      ctx.moveTo(last ? last.x : p.x, last ? last.y : p.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last = p;
    };

    const measure = () => {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const step = 16;
      for (let i = 3; i < data.length; i += 4 * step) {
        if (data[i] < 40) cleared++;
      }
      const pct = Math.min(100, Math.round((cleared / Math.ceil(data.length / (4 * step))) * 100));
      label.textContent = `${pct}% uncovered`;

      if (pct >= 52 && !scratchCompleted) {
        scratchCompleted = true;
        label.textContent = "Gift pass uncovered";
        AudioEngine.playChime();
        gsap.to(canvas, { opacity: 0, duration: 0.5, onComplete: () => (canvas.style.pointerEvents = "none") });
        if (typeof confetti === "function") {
          confetti({
            particleCount: 42,
            spread: 55,
            origin: { y: 0.58 },
            colors: ["#b4532a", "#c69749", "#f6f1ea"],
          });
        }
      }
    };

    canvas.addEventListener("pointerdown", (e) => {
      if (scratchCompleted) return;
      active = true;
      canvas.setPointerCapture(e.pointerId);
      last = pt(e);
      erase(last);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!active || scratchCompleted) return;
      erase(pt(e));
      ticks++;
      if (ticks % 6 === 0) measure();
    });
    canvas.addEventListener("pointerup", () => {
      active = false;
      last = null;
      if (!scratchCompleted) measure();
    });
  }

  /* ------------------------------------------------------------------------
   * 9. Stage 6: Multi-Page Unfolding Wax-Seal Letter + Audio Ducking
   * --------------------------------------------------------------------- */
  const sealBtn = document.getElementById("wax-seal-btn");
  const envelope = document.getElementById("wax-envelope");
  const folioBook = document.getElementById("folio-book");
  const page0El = document.getElementById("letter-page-0");
  const page1El = document.getElementById("letter-page-1");

  sealBtn.addEventListener("click", () => {
    if (letterOpened) return;
    letterOpened = true;
    AudioEngine.duck(0.24);
    AudioEngine.playChime();

    gsap
      .timeline()
      .to(sealBtn, { scale: 1.16, opacity: 0, duration: 0.3, ease: "power2.in" })
      .to(envelope, { opacity: 0, scale: 0.94, duration: 0.28, onComplete: () => envelope.classList.add("hidden") })
      .call(() => folioBook.classList.remove("hidden"))
      .fromTo(folioBook, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.56, ease: "power3.out" });
  });

  function turnLetterPage(toIndex) {
    const outPage = toIndex === 1 ? page0El : page1El;
    const inPage = toIndex === 1 ? page1El : page0El;
    gsap.to(outPage, {
      rotateY: toIndex === 1 ? -16 : 16,
      opacity: 0,
      duration: 0.24,
      ease: "power2.in",
      onComplete: () => {
        outPage.classList.add("hidden");
        gsap.set(outPage, { rotateY: 0, opacity: 1 });
        inPage.classList.remove("hidden");
        gsap.fromTo(
          inPage,
          { rotateY: toIndex === 1 ? 16 : -16, opacity: 0 },
          { rotateY: 0, opacity: 1, duration: 0.38, ease: "power3.out" }
        );
      },
    });
  }

  document.getElementById("to-page-1").addEventListener("click", () => turnLetterPage(1));
  document.getElementById("to-page-0").addEventListener("click", () => turnLetterPage(0));

  /* ------------------------------------------------------------------------
   * 10. Stage 7: 9:16 Editorial Keepsake Card (Awaits document.fonts.ready)
   * --------------------------------------------------------------------- */
  function paintEditorialCard(canvas, w, h) {
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f6f1ea";
    ctx.fillRect(0, 0, w, h);

    // Subtle warm sun wash
    const wash = ctx.createRadialGradient(w * 0.78, h * 0.16, 10, w * 0.78, h * 0.16, w * 0.7);
    wash.addColorStop(0, "rgba(198, 151, 73, 0.24)");
    wash.addColorStop(1, "rgba(246, 241, 234, 0)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);

    const pad = w * 0.07;
    ctx.strokeStyle = "rgba(28, 25, 23, 0.22)";
    ctx.lineWidth = Math.max(1.5, w * 0.0025);
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    ctx.textAlign = "center";
    ctx.fillStyle = "#b4532a";
    ctx.font = `600 ${Math.round(w * 0.026)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillText(C.issueLabel.toUpperCase(), w / 2, h * 0.14);

    // Minimalist Polaroid frame graphic on card
    const pw = w * 0.56;
    const ph = h * 0.34;
    const px = (w - pw) / 2;
    const py = h * 0.2;
    ctx.fillStyle = "#fdfaf5";
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = "rgba(28, 25, 23, 0.14)";
    ctx.strokeRect(px, py, pw, ph);

    ctx.fillStyle = "#efe2d1";
    ctx.fillRect(px + w * 0.03, py + w * 0.03, pw - w * 0.06, ph - w * 0.13);

    // Sun & arch illustration inside Polaroid
    ctx.beginPath();
    ctx.arc(w / 2, py + ph * 0.36, w * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(180, 83, 42, 0.75)";
    ctx.fill();

    ctx.fillStyle = "#1c1917";
    ctx.font = `400 ${Math.round(w * 0.078)}px 'Fraunces', Georgia, serif`;
    ctx.fillText(`Happy Birthday, ${C.recipientName}`, w / 2, h * 0.63);

    ctx.fillStyle = "#b4532a";
    ctx.font = `italic 500 ${Math.round(w * 0.04)}px 'Cormorant Garamond', Georgia, serif`;
    ctx.fillText(C.dateLabel, w / 2, h * 0.685);

    ctx.fillStyle = "#5c534c";
    ctx.font = `italic 400 ${Math.round(w * 0.038)}px 'Cormorant Garamond', Georgia, serif`;
    ctx.fillText("“Home was the unmistakable calm of knowing you were there.”", w / 2, h * 0.76, w * 0.74);

    ctx.fillStyle = "#1c1917";
    ctx.font = `500 ${Math.round(w * 0.026)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillText(C.letter.pages[1].signature.toUpperCase(), w / 2, h * 0.88);
  }

  async function renderEditorialCard() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    paintEditorialCard(document.getElementById("editorial-card-canvas"), 540, 960);
  }

  async function exportEditorialBlob(cb) {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const off = document.createElement("canvas");
    off.width = 1080;
    off.height = 1920;
    paintEditorialCard(off, 1080, 1920);
    off.toBlob(cb, "image/png");
  }

  document.getElementById("download-card-btn").addEventListener("click", () => {
    exportEditorialBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${C.recipientName.toLowerCase().replace(/\s+/g, "-")}-editorial-keepsake.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  });

  document.getElementById("share-card-btn").addEventListener("click", () => {
    exportEditorialBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], "editorial-keepsake.png", { type: "image/png" });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ title: `Happy Birthday, ${C.recipientName}`, files: [file] });
          return;
        } catch (_) {}
      }
      document.getElementById("download-card-btn").click();
    });
  });

  hydrate();
  buildPolaroidDeck();
  renderEditorialCard();
  updateChrome();
})();
