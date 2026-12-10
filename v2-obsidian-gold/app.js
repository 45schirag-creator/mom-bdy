(() => {
  const C = window.BIRTHDAY_CONFIG;
  if (!C) return;

  /* ------------------------------------------------------------------------
   * 1. Bespoke Geometric Gold SVG Art
   * --------------------------------------------------------------------- */
  function buildGoldArtSVG(theme) {
    const configs = {
      "prism-gold": { c1: "#141418", c2: "#d4af37", shape: "diamond" },
      "eclipse-ring": { c1: "#0d0d11", c2: "#f3e5ab", shape: "rings" },
      "horizon-gold": { c1: "#121216", c2: "#e0be66", shape: "rays" },
    };
    const cfg = configs[theme] || configs["prism-gold"];
    return `
      <svg viewBox="0 0 400 320" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="og-${theme}" cx="50%" cy="42%" r="60%">
            <stop offset="0%" stop-color="${cfg.c2}" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="${cfg.c1}" stop-opacity="1"/>
          </radialGradient>
        </defs>
        <rect width="400" height="320" fill="${cfg.c1}"/>
        <rect width="400" height="320" fill="url(#og-${theme})"/>
        <circle cx="200" cy="140" r="68" fill="none" stroke="${cfg.c2}" stroke-opacity="0.45" stroke-width="1"/>
        <polygon points="200,56 264,140 200,224 136,140" fill="none" stroke="${cfg.c2}" stroke-opacity="0.55" stroke-width="1.2"/>
        <circle cx="200" cy="140" r="12" fill="${cfg.c2}" fill-opacity="0.82"/>
      </svg>`;
  }

  function renderVisual(el, photoPath, artTheme) {
    if (photoPath) {
      const img = document.createElement("img");
      img.src = photoPath;
      img.alt = "Memory card";
      img.onerror = () => (el.innerHTML = buildGoldArtSVG(artTheme));
      el.innerHTML = "";
      el.appendChild(img);
    } else {
      el.innerHTML = buildGoldArtSVG(artTheme);
    }
  }

  /* ------------------------------------------------------------------------
   * 2. Web Audio Ambient Score with LFO Breathing & Ducking
   * --------------------------------------------------------------------- */
  const AudioEngine = (() => {
    let ctx = null;
    let masterGain = null;
    let isPlaying = false;
    let audioEl = null;
    let padBuilt = false;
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
      if (!ctx || padBuilt) return;
      padBuilt = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 460;
      filter.connect(masterGain);

      // Gentle LFO breathing on filter cutoff (fixes static pad from v1)
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      // Dmaj9 chord
      [146.83, 220.0, 277.18, 329.63, 440.0].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        g.gain.value = 0.03;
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

    function syncIcons() {
      document.getElementById("audio-icon-on").classList.toggle("hidden", !isPlaying);
      document.getElementById("audio-icon-off").classList.toggle("hidden", isPlaying);
    }

    return { start, toggle, duck, unduck };
  })();

  /* ------------------------------------------------------------------------
   * 3. Hydrate UI from config.js
   * --------------------------------------------------------------------- */
  let chosenWish = C.lantern.defaultWish;

  function hydrate() {
    document.getElementById("edition-label").textContent = C.editionLabel;
    document.getElementById("intro-eyebrow").textContent = C.intro.eyebrow;
    document.getElementById("intro-monogram").textContent = C.monogram || "M";
    document.getElementById("intro-headline").textContent = C.intro.headline;
    document.getElementById("intro-date").textContent = C.dateLabel;
    document.getElementById("intro-subtitle").textContent = C.intro.subtitle;
    document.getElementById("intro-cta").textContent = C.intro.ctaLabel;

    document.getElementById("stats-eyebrow").textContent = C.bentoStats.eyebrow;
    document.getElementById("stats-title").textContent = C.bentoStats.title;
    const bentoGrid = document.getElementById("bento-grid");
    C.bentoStats.tiles.forEach((tile) => {
      const card = document.createElement("div");
      card.className = `bento-tile ${tile.accent === "gold" ? "accent-gold" : ""}`;
      card.innerHTML = `
        <div class="bento-value" data-target="${tile.value}" data-suffix="${tile.suffix}">0${tile.suffix}</div>
        <div class="bento-label">${tile.label}</div>
        <p class="bento-detail">${tile.detail}</p>
      `;
      bentoGrid.appendChild(card);
    });

    document.getElementById("vault-eyebrow").textContent = C.vaultDeck.eyebrow;
    document.getElementById("vault-title").textContent = C.vaultDeck.title;
    document.getElementById("vault-instruction").textContent = C.vaultDeck.instruction;

    document.getElementById("candle-eyebrow").textContent = C.candle.eyebrow;
    document.getElementById("candle-title").textContent = C.candle.title;
    document.getElementById("candle-subtitle").textContent = C.candle.subtitle;
    document.getElementById("mic-btn-text").textContent = C.candle.micButtonLabel;
    document.getElementById("wish-quote").textContent = C.candle.wishMessage;

    document.getElementById("lantern-eyebrow").textContent = C.lantern.eyebrow;
    document.getElementById("lantern-title").textContent = C.lantern.title;
    document.getElementById("lantern-subtitle").textContent = C.lantern.subtitle;
    const chipsWrap = document.getElementById("wish-chips");
    const wishInput = document.getElementById("wish-input");
    const wishPreview = document.getElementById("lantern-wish-preview");
    wishInput.value = chosenWish;
    wishPreview.textContent = chosenWish;

    C.lantern.presets.forEach((preset, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wish-chip" + (i === 0 ? " is-selected" : "");
      btn.textContent = preset;
      btn.addEventListener("click", () => {
        chosenWish = preset;
        wishInput.value = preset;
        wishPreview.textContent = preset;
        Array.from(chipsWrap.children).forEach((el) => el.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        renderKeepsakeCard();
      });
      chipsWrap.appendChild(btn);
    });

    wishInput.addEventListener("input", () => {
      chosenWish = wishInput.value.trim() || C.lantern.defaultWish;
      wishPreview.textContent = chosenWish;
      Array.from(chipsWrap.children).forEach((el) => el.classList.remove("is-selected"));
      renderKeepsakeCard();
    });

    document.getElementById("scratch-eyebrow").textContent = C.scratchCard.eyebrow;
    document.getElementById("scratch-title").textContent = C.scratchCard.title;
    document.getElementById("scratch-instruction").textContent = C.scratchCard.instruction;
    document.getElementById("scratch-badge").textContent = C.scratchCard.revealBadge;
    document.getElementById("scratch-reveal-title").textContent = C.scratchCard.revealTitle;
    document.getElementById("scratch-reveal-detail").textContent = C.scratchCard.revealDetail;
    document.getElementById("scratch-code").textContent = C.scratchCard.code;

    document.getElementById("letter-eyebrow").textContent = C.letter.eyebrow;
    document.getElementById("letter-title").textContent = C.letter.title;
    document.getElementById("letter-instruction").textContent = C.letter.instruction;
    document.getElementById("wax-initial").textContent = C.letter.sealInitial || C.monogram;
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

    document.getElementById("keepsake-eyebrow").textContent = C.keepsakeCard.eyebrow;
    document.getElementById("keepsake-title").textContent = C.keepsakeCard.title;
    document.getElementById("keepsake-subtitle").textContent = C.keepsakeCard.subtitle;
    document.getElementById("download-btn-text").textContent = C.keepsakeCard.downloadLabel;
    document.getElementById("share-card-btn").textContent = C.keepsakeCard.shareLabel;
    document.getElementById("replay-btn").textContent = C.keepsakeCard.replayLabel;
  }

  /* ------------------------------------------------------------------------
   * 4. Interrupt-Safe GSAP 3 Stage Controller (Fixes v1 Transition Lock)
   * --------------------------------------------------------------------- */
  const stages = Array.from(document.querySelectorAll(".stage"));
  const dotsWrap = document.getElementById("progress-dots");
  const prevBtn = document.getElementById("prev-stage-btn");
  const nextBtn = document.getElementById("next-stage-btn");
  const counterEl = document.getElementById("stage-counter");
  let currentIdx = 0;
  let bentoAnimated = false;
  let scratchReady = false;
  let scratchCompleted = false;
  let letterOpened = false;

  stages.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "progress-dot" + (idx === 0 ? " is-active" : "");
    dot.setAttribute("aria-label", `Scene ${idx + 1}`);
    dot.addEventListener("click", () => goToStage(idx));
    dotsWrap.appendChild(dot);
  });

  function updateChrome() {
    counterEl.textContent = `0${currentIdx + 1} / 0${stages.length}`;
    prevBtn.disabled = currentIdx === 0;
    nextBtn.disabled = currentIdx === stages.length - 1;
    Array.from(dotsWrap.children).forEach((d, idx) => d.classList.toggle("is-active", idx === currentIdx));
  }

  function animateBentoNumbers() {
    if (bentoAnimated) return;
    bentoAnimated = true;
    document.querySelectorAll(".bento-value").forEach((el) => {
      const target = Number(el.dataset.target || 0);
      const suffix = el.dataset.suffix || "";
      const proxy = { val: 0 };
      gsap.to(proxy, {
        val: target,
        duration: 1.15,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = `${Math.round(proxy.val)}${suffix}`;
        },
      });
    });
  }

  function goToStage(targetIdx) {
    if (targetIdx === currentIdx || targetIdx < 0 || targetIdx >= stages.length) return;

    // Kill any in-flight transitions cleanly so rapid navigation never stalls
    gsap.killTweensOf(stages);

    const dir = targetIdx > currentIdx ? 1 : -1;
    const outgoing = stages[currentIdx];
    const incoming = stages[targetIdx];

    if (currentIdx === 6 && letterOpened) AudioEngine.unduck();
    if (targetIdx === 6 && letterOpened) AudioEngine.duck(0.24);

    currentIdx = targetIdx;
    updateChrome();

    stages.forEach((s, i) => {
      if (s !== outgoing && s !== incoming) {
        s.classList.remove("is-active");
        gsap.set(s, { autoAlpha: 0, clearProps: "transform" });
      }
    });

    incoming.classList.add("is-active");
    gsap.set(incoming, { autoAlpha: 0, y: 22 * dir });

    gsap.to(outgoing, {
      autoAlpha: 0,
      y: -18 * dir,
      duration: 0.28,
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
      delay: 0.08,
      ease: "power3.out",
    });

    if (targetIdx === 1) animateBentoNumbers();
    if (targetIdx === 5 && !scratchReady) initScratchCanvas();
    if (targetIdx === 7) renderKeepsakeCard();
  }

  document.getElementById("start-btn").addEventListener("click", () => {
    AudioEngine.start();
    goToStage(1);
  });
  document.getElementById("audio-toggle").addEventListener("click", () => AudioEngine.toggle());
  prevBtn.addEventListener("click", () => goToStage(currentIdx - 1));
  nextBtn.addEventListener("click", () => goToStage(currentIdx + 1));
  document.getElementById("replay-btn").addEventListener("click", () => goToStage(0));

  window.addEventListener("keydown", (e) => {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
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
   * 5. Stage 3: 3D Vault Memory Deck
   * --------------------------------------------------------------------- */
  let vaultIdx = 0;
  let vaultFlipped = false;
  const vaultCard3D = document.getElementById("vault-card-3d");
  const vaultScene = document.getElementById("vault-card-scene");

  function renderVaultCard() {
    const card = C.vaultDeck.cards[vaultIdx];
    vaultFlipped = false;
    gsap.set(vaultCard3D, { rotateY: 0 });
    renderVisual(document.getElementById("vault-art"), card.photo, card.artTheme);
    document.getElementById("vault-tag").textContent = card.tag;
    document.getElementById("vault-card-title").textContent = card.title;
    document.getElementById("vault-back-heading").textContent = card.backHeading;
    document.getElementById("vault-back-text").textContent = card.backText;
    document.getElementById("vault-counter").textContent = `0${vaultIdx + 1} / 0${C.vaultDeck.cards.length}`;
    document.getElementById("vault-prev").disabled = vaultIdx === 0;
    document.getElementById("vault-next").disabled = vaultIdx === C.vaultDeck.cards.length - 1;
  }

  function flipVault() {
    vaultFlipped = !vaultFlipped;
    gsap.to(vaultCard3D, { rotateY: vaultFlipped ? 180 : 0, duration: 0.65, ease: "back.out(1.25)" });
  }

  vaultScene.addEventListener("click", flipVault);
  document.getElementById("vault-prev").addEventListener("click", () => {
    if (vaultIdx > 0) {
      vaultIdx--;
      renderVaultCard();
    }
  });
  document.getElementById("vault-next").addEventListener("click", () => {
    if (vaultIdx < C.vaultDeck.cards.length - 1) {
      vaultIdx++;
      renderVaultCard();
    }
  });

  /* ------------------------------------------------------------------------
   * 6. Stage 4: Calibrated Web Audio Mic Candle Blow + Pointer-Captured 2s Hold
   * --------------------------------------------------------------------- */
  const micBtn = document.getElementById("mic-enable-btn");
  const flameWrap = document.getElementById("flame-wrap");
  const candleGlow = document.getElementById("candle-glow");
  const breathFill = document.getElementById("breath-fill");
  const candleStatus = document.getElementById("candle-status-text");
  const candleZone = document.getElementById("candle-hold-zone");
  const smokeGroup = document.getElementById("smoke-group");
  const wishQuote = document.getElementById("wish-quote");

  let extinguished = false;
  let micStream = null;
  let micCtx = null;
  let micRAF = null;
  let holdRAF = null;
  let holdStart = 0;

  function extinguishCandle() {
    if (extinguished) return;
    extinguished = true;
    cancelAnimationFrame(micRAF);
    cancelAnimationFrame(holdRAF);
    if (micStream) micStream.getTracks().forEach((t) => t.stop());
    if (micCtx && micCtx.state !== "closed") micCtx.close().catch(() => {});

    breathFill.style.width = "100%";
    candleStatus.textContent = C.candle.postBlowTitle;
    micBtn.classList.add("hidden");
    wishQuote.classList.remove("hidden");

    gsap.to(flameWrap, { scale: 0, opacity: 0, duration: 0.32, ease: "power2.in" });
    gsap.to(candleGlow, { opacity: 0, duration: 0.55 });
    gsap.set(smokeGroup, { opacity: 1 });
    gsap.fromTo(
      ".smoke-wisp",
      { y: 0, opacity: 0.72, scale: 0.6 },
      { y: -72, opacity: 0, scale: 1.85, duration: 2.0, stagger: 0.16, ease: "power1.out" }
    );

    if (typeof confetti === "function") {
      confetti({
        particleCount: 75,
        spread: 64,
        origin: { y: 0.55 },
        colors: ["#d4af37", "#f3e5ab", "#fff8e4", "#9e7c24"],
      });
    }
  }

  async function startCalibratedMic() {
    if (extinguished) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      candleStatus.textContent = `Mic unavailable — ${C.candle.holdHint}`;
      return;
    }

    try {
      // Disable noiseSuppression/AGC so steady blowing is not filtered out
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
      const calibSamples = [];
      let baseline = 26;
      let calibrated = false;
      let sustainedMs = 0;
      const startTime = performance.now();
      let lastTs = startTime;

      candleStatus.textContent = "Calibrating room noise…";
      micBtn.textContent = "Calibrating…";

      function tick(ts) {
        if (extinguished) return;
        const dt = ts - lastTs;
        lastTs = ts;
        analyser.getByteFrequencyData(bins);

        let lowBand = 0;
        for (let i = 2; i < 30; i++) lowBand += bins[i];
        const energy = lowBand / 28;

        // 450ms ambient noise calibration
        if (!calibrated) {
          calibSamples.push(energy);
          if (ts - startTime >= 450) {
            const sum = calibSamples.reduce((a, b) => a + b, 0);
            baseline = sum / Math.max(1, calibSamples.length);
            calibrated = true;
            candleStatus.textContent = "Calibrated — blow steadily toward the flame";
            micBtn.textContent = "Listening…";
          }
          micRAF = requestAnimationFrame(tick);
          return;
        }

        const delta = energy - baseline;
        if (delta > 16) {
          sustainedMs += dt;
          const intensity = Math.min(delta / 55, 1);
          gsap.set(flameWrap, {
            skewX: (Math.random() - 0.5) * 26 * intensity,
            scaleY: 1 - 0.34 * intensity,
          });
        } else {
          sustainedMs = Math.max(0, sustainedMs - dt * 0.65);
          gsap.set(flameWrap, { skewX: 0, scaleY: 1 });
        }

        breathFill.style.width = `${Math.min((sustainedMs / 620) * 100, 100)}%`;
        if (sustainedMs >= 620) {
          extinguishCandle();
          return;
        }
        micRAF = requestAnimationFrame(tick);
      }

      micRAF = requestAnimationFrame(tick);
    } catch (_) {
      candleStatus.textContent = `Mic denied — ${C.candle.holdHint}`;
      micBtn.textContent = "Use 2s Hold Fallback";
    }
  }

  micBtn.addEventListener("click", startCalibratedMic);

  // Pointer-captured 2s hold fallback (fixes v1 finger drift cancellation)
  function holdTick(ts) {
    if (!holdStart) holdStart = ts;
    const p = Math.min((ts - holdStart) / 2000, 1);
    breathFill.style.width = `${p * 100}%`;
    gsap.set(flameWrap, { skewX: Math.sin(ts * 0.04) * 12, scaleY: 1 - p * 0.42 });
    if (p >= 1) {
      extinguishCandle();
      return;
    }
    holdRAF = requestAnimationFrame(holdTick);
  }

  candleZone.addEventListener("pointerdown", (e) => {
    if (extinguished) return;
    e.preventDefault();
    candleZone.setPointerCapture(e.pointerId);
    holdStart = 0;
    candleStatus.textContent = "Blowing out flame…";
    holdRAF = requestAnimationFrame(holdTick);
  });

  function releaseHold() {
    if (extinguished) return;
    cancelAnimationFrame(holdRAF);
    gsap.to(flameWrap, { skewX: 0, scaleY: 1, duration: 0.2 });
    gsap.to(breathFill, { width: "0%", duration: 0.25 });
    candleStatus.textContent = "Hold flame 2s or calibrate mic";
  }

  candleZone.addEventListener("pointerup", releaseHold);
  candleZone.addEventListener("pointercancel", releaseHold);

  /* ------------------------------------------------------------------------
   * 7. Stage 5: Floating Wish Lantern Release Gesture
   * --------------------------------------------------------------------- */
  const lanternObj = document.getElementById("lantern-object");
  const lanternHint = document.getElementById("lantern-hint");
  const lanternBtn = document.getElementById("lantern-release-btn");
  let lanternReleased = false;
  let dragStartY = 0;
  let draggingLantern = false;

  function launchLantern() {
    if (lanternReleased) return;
    lanternReleased = true;
    lanternHint.textContent = C.lantern.releasedLabel;
    lanternBtn.disabled = true;
    gsap.to(lanternObj, {
      y: -260,
      x: 18,
      scale: 0.55,
      opacity: 0,
      duration: 2.2,
      ease: "power1.in",
    });
  }

  lanternObj.addEventListener("pointerdown", (e) => {
    if (lanternReleased) return;
    e.preventDefault();
    lanternObj.setPointerCapture(e.pointerId);
    draggingLantern = true;
    dragStartY = e.clientY;
  });

  lanternObj.addEventListener("pointermove", (e) => {
    if (!draggingLantern || lanternReleased) return;
    const dy = Math.min(0, e.clientY - dragStartY);
    gsap.set(lanternObj, { y: dy });
    if (dy < -58) {
      draggingLantern = false;
      launchLantern();
    }
  });

  lanternObj.addEventListener("pointerup", () => {
    if (!draggingLantern || lanternReleased) return;
    draggingLantern = false;
    gsap.to(lanternObj, { y: 0, duration: 0.35, ease: "back.out(1.6)" });
  });

  lanternBtn.addEventListener("click", launchLantern);

  /* ------------------------------------------------------------------------
   * 8. Stage 6: Resize-Safe Champagne Gold Scratch Card
   * --------------------------------------------------------------------- */
  function drawScratchFoil(canvas, rect) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const g = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    g.addColorStop(0, "#7c6021");
    g.addColorStop(0.35, "#f3e5ab");
    g.addColorStop(0.65, "#c59d35");
    g.addColorStop(1, "#6d5218");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.11)";
    for (let y = 0; y < rect.height; y += 3) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(rect.width, y);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(18, 14, 6, 0.78)";
    ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("RUB FOIL TO REVEAL PASS", rect.width / 2, rect.height / 2 + 4);
    return ctx;
  }

  function initScratchCanvas() {
    scratchReady = true;
    const frame = document.getElementById("scratch-frame");
    const canvas = document.getElementById("scratch-canvas");
    const label = document.getElementById("scratch-progress-label");
    let ctx = drawScratchFoil(canvas, frame.getBoundingClientRect());

    window.addEventListener("resize", () => {
      if (!scratchCompleted && currentIdx === 5) {
        ctx = drawScratchFoil(canvas, frame.getBoundingClientRect());
      }
    });

    let active = false;
    let last = null;
    let ticks = 0;

    const pt = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const eraseTo = (p) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "#000000";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 38;
      ctx.beginPath();
      ctx.moveTo(last ? last.x : p.x, last ? last.y : p.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last = p;
    };

    const inspect = () => {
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
        label.textContent = "Gold pass unlocked";
        gsap.to(canvas, { opacity: 0, duration: 0.5, onComplete: () => (canvas.style.pointerEvents = "none") });
      }
    };

    canvas.addEventListener("pointerdown", (e) => {
      if (scratchCompleted) return;
      active = true;
      canvas.setPointerCapture(e.pointerId);
      last = pt(e);
      eraseTo(last);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!active || scratchCompleted) return;
      eraseTo(pt(e));
      ticks++;
      if (ticks % 6 === 0) inspect();
    });
    canvas.addEventListener("pointerup", () => {
      active = false;
      last = null;
      if (!scratchCompleted) inspect();
    });
  }

  /* ------------------------------------------------------------------------
   * 9. Stage 7: Gold Wax Seal Letter + Audio Ducking
   * --------------------------------------------------------------------- */
  const sealBtn = document.getElementById("wax-seal-btn");
  const envelope = document.getElementById("wax-envelope");
  const letterEl = document.getElementById("vellum-letter");

  sealBtn.addEventListener("click", () => {
    if (letterOpened) return;
    letterOpened = true;
    AudioEngine.duck(0.24);
    gsap
      .timeline()
      .to(sealBtn, { scale: 1.15, opacity: 0, duration: 0.3, ease: "power2.in" })
      .to(envelope, { opacity: 0, scale: 0.94, duration: 0.28, onComplete: () => envelope.classList.add("hidden") })
      .call(() => letterEl.classList.remove("hidden"))
      .fromTo(letterEl, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.58, ease: "power3.out" });
  });

  /* ------------------------------------------------------------------------
   * 10. Stage 8: Downloadable / Shareable 9:16 Keepsake Card
   * --------------------------------------------------------------------- */
  function drawCardToCanvas(canvas, w, h) {
    const ctx = canvas.getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#0a0a0c");
    bg.addColorStop(0.5, "#141318");
    bg.addColorStop(1, "#09090b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial gold halo
    const halo = ctx.createRadialGradient(w * 0.5, h * 0.36, 10, w * 0.5, h * 0.36, w * 0.65);
    halo.addColorStop(0, "rgba(212, 175, 55, 0.25)");
    halo.addColorStop(1, "rgba(212, 175, 55, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    // Outer & inner hairline gold borders
    const pad = w * 0.065;
    ctx.strokeStyle = "rgba(212, 175, 55, 0.55)";
    ctx.lineWidth = Math.max(1.5, w * 0.003);
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    ctx.strokeStyle = "rgba(243, 229, 171, 0.22)";
    ctx.lineWidth = 1;
    ctx.strokeRect(pad + 10, pad + 10, w - (pad + 10) * 2, h - (pad + 10) * 2);

    // Monogram Crest
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.24, w * 0.11, 0, Math.PI * 2);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = Math.max(2, w * 0.004);
    ctx.stroke();

    ctx.fillStyle = "#f3e5ab";
    ctx.textAlign = "center";
    ctx.font = `500 ${Math.round(w * 0.1)}px 'Cinzel', Georgia, serif`;
    ctx.fillText(C.monogram || "M", w / 2, h * 0.24 + w * 0.036);

    ctx.fillStyle = "#d4af37";
    ctx.font = `500 ${Math.round(w * 0.028)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillText("BIRTHDAY KEEPSAKE EDITION", w / 2, h * 0.39);

    ctx.fillStyle = "#f5f2eb";
    ctx.font = `500 ${Math.round(w * 0.082)}px 'Cinzel', Georgia, serif`;
    ctx.fillText(`Happy Birthday, ${C.recipientName}`, w / 2, h * 0.47);

    ctx.fillStyle = "rgba(243, 229, 171, 0.85)";
    ctx.font = `italic 400 ${Math.round(w * 0.04)}px 'Cormorant Garamond', Georgia, serif`;
    ctx.fillText(C.dateLabel, w / 2, h * 0.53);

    // Divider
    ctx.beginPath();
    ctx.moveTo(w * 0.3, h * 0.58);
    ctx.lineTo(w * 0.7, h * 0.58);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
    ctx.stroke();

    ctx.fillStyle = "rgba(245, 242, 235, 0.72)";
    ctx.font = `400 ${Math.round(w * 0.03)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillText("LANTERN WISH", w / 2, h * 0.65);

    ctx.fillStyle = "#f3e5ab";
    ctx.font = `italic 500 ${Math.round(w * 0.044)}px 'Cormorant Garamond', Georgia, serif`;
    ctx.fillText(`“${chosenWish}”`, w / 2, h * 0.71, w * 0.74);

    ctx.fillStyle = "rgba(245, 242, 235, 0.52)";
    ctx.font = `400 ${Math.round(w * 0.026)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillText(C.letter.signature, w / 2, h * 0.87);
  }

  function renderKeepsakeCard() {
    const preview = document.getElementById("keepsake-canvas");
    drawCardToCanvas(preview, 540, 960);
  }

  function exportHiResBlob(cb) {
    const offscreen = document.createElement("canvas");
    offscreen.width = 1080;
    offscreen.height = 1920;
    drawCardToCanvas(offscreen, 1080, 1920);
    offscreen.toBlob(cb, "image/png");
  }

  document.getElementById("download-card-btn").addEventListener("click", () => {
    exportHiResBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${C.recipientName.toLowerCase().replace(/\s+/g, "-")}-birthday-keepsake.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  });

  document.getElementById("share-card-btn").addEventListener("click", () => {
    exportHiResBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], "birthday-keepsake.png", { type: "image/png" });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: `Happy Birthday, ${C.recipientName}`,
            text: chosenWish,
            files: [file],
          });
          return;
        } catch (_) {
          // User cancelled or unsupported; fallback to download
        }
      }
      document.getElementById("download-card-btn").click();
    });
  });

  hydrate();
  renderVaultCard();
  renderKeepsakeCard();
  updateChrome();
})();
