/**
 * ============================================================================
 * MOTHER'S BIRTHDAY 2026 EDITORIAL — 7-SLIDE INTERACTIVE CONTROLLER
 * ============================================================================
 */

(function () {
  "use strict";

  const CFG = window.CONFIG || {};
  const TOTAL_SLIDES = 7;
  const hasGSAP = () => typeof window.gsap !== "undefined";

  function formatCopy(str) {
    return String(str || "")
      .replace(/\{momName\}/g, CFG.momName || "Radhika")
      .replace(/\{senderName\}/g, CFG.senderName || "Yukti")
      .replace(/\{birthdayDate\}/g, CFG.birthdayDate || "26 December")
      .replace(/\{monogram\}/g, CFG.monogram || "R");
  }

  function swapTextSmooth(el, newText) {
    if (!el) return;
    if (!hasGSAP()) {
      el.textContent = newText;
      return;
    }
    window.gsap.to(el, {
      opacity: 0,
      y: -6,
      duration: 0.2,
      ease: "power1.in",
      onComplete: () => {
        el.textContent = newText;
        window.gsap.fromTo(el, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
      }
    });
  }

  /* ==========================================================================
   * FLOATING WARM GOLD PARTICLES
   * ========================================================================== */

  function initParticles() {
    const canvas = document.getElementById("ambient-particles");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const particles = [];
    const COUNT = 22;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.08 - Math.random() * 0.2,
        alpha: 0.18 + Math.random() * 0.32,
        isMaroon: i % 5 === 0
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.isMaroon ? "rgba(110, 30, 43, 0.45)" : "rgba(184, 146, 90, 0.72)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
  }

  /* ==========================================================================
   * AUDIO ENGINE & CHROME ROUTING
   * ========================================================================== */

  const audioEngine = new window.AudioEngine(CFG);
  const badgeForMom = document.getElementById("badge-for-mom");
  const slideCounter = document.getElementById("slide-counter");
  const btnAudioToggle = document.getElementById("btn-audio-toggle");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const dotsWrap = document.getElementById("pagination-dots");

  badgeForMom.textContent = `FOR ${(CFG.momName || "Radhika").toUpperCase()}`;
  document.title = `Happy Birthday, ${CFG.momName || "Maa"}`;

  let currentSlide = 1;
  let isTransitioning = false;
  let isDeckDragging = false;

  audioEngine.onMuteChange = (muted) => {
    btnAudioToggle.classList.toggle("is-muted", muted);
  };

  btnAudioToggle.addEventListener("click", () => {
    audioEngine.toggleMute();
  });

  function buildPaginationDots() {
    dotsWrap.innerHTML = "";
    for (let i = 1; i <= TOTAL_SLIDES; i++) {
      const dot = document.createElement("button");
      dot.className = "page-dot" + (i === 1 ? " is-active" : "");
      dot.type = "button";
      dot.setAttribute("aria-label", `Go to slide ${i}`);
      dot.addEventListener("click", () => {
        if (i !== currentSlide) {
          audioEngine.playTapSfx();
          goToSlide(i);
        }
      });
      dotsWrap.appendChild(dot);
    }
  }

  function updateChrome() {
    slideCounter.textContent = `0${currentSlide} / 0${TOTAL_SLIDES}`;
    btnPrev.classList.toggle("is-hidden", currentSlide === 1);
    btnNext.classList.toggle("is-hidden", currentSlide === TOTAL_SLIDES);

    const dots = dotsWrap.querySelectorAll(".page-dot");
    dots.forEach((d, idx) => {
      d.classList.toggle("is-active", idx + 1 === currentSlide);
    });
  }

  function onSlideLeave(slideNum) {
    if (slideNum === 3) {
      stopSlide3Mic();
      if (candlePhysics) candlePhysics.stop();
      audioEngine.restoreVolume();
    }
    if (slideNum === 4) {
      audioEngine.restoreVolume();
    }
  }

  function onSlideEnter(slideNum) {
    if (slideNum === 3 && !wishDone) {
      if (candlePhysics) candlePhysics.start();
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: "microphone" }).then((res) => {
          if (res.state === "granted" && currentSlide === 3 && !wishDone) {
            startSlide3Mic(true);
          }
        }).catch(() => {});
      }
    }
    if (slideNum === 4 && poppedIds.size < ((CFG.slide4 && CFG.slide4.balloons) || []).length) {
      audioEngine.softDuck(0.14);
    }
  }

  function goToSlide(targetNum) {
    if (targetNum < 1 || targetNum > TOTAL_SLIDES) return;
    if (isTransitioning || targetNum === currentSlide) return;

    const prevNum = currentSlide;
    const prevEl = document.querySelector(`.slide[data-slide="${prevNum}"]`);
    const nextEl = document.querySelector(`.slide[data-slide="${targetNum}"]`);
    if (!nextEl) return;

    const direction = targetNum > prevNum ? 1 : -1;
    if (targetNum === 3 && !wishDone) {
      audioEngine.softDuck(0.08);
    } else if (prevNum === 3) {
      audioEngine.restoreVolume();
    }
    isTransitioning = true;
    onSlideLeave(prevNum);

    currentSlide = targetNum;
    updateChrome();

    if (!hasGSAP() || !prevEl) {
      if (prevEl) prevEl.classList.remove("is-active");
      nextEl.classList.add("is-active");
      nextEl.style.opacity = "1";
      isTransitioning = false;
      onSlideEnter(targetNum);
      return;
    }

    // Sequential fade-out before fading in next slide -> zero text overlap!
    window.gsap.to(prevEl, {
      opacity: 0,
      x: -direction * 18,
      duration: 0.24,
      ease: "power2.in",
      onComplete: () => {
        prevEl.classList.remove("is-active");
        window.gsap.set(prevEl, { clearProps: "all" });

        nextEl.classList.add("is-active");
        window.gsap.fromTo(
          nextEl,
          { opacity: 0, x: direction * 18 },
          {
            opacity: 1,
            x: 0,
            duration: 0.34,
            ease: "power2.out",
            onComplete: () => {
              window.gsap.set(nextEl, { clearProps: "transform" });
              isTransitioning = false;
              onSlideEnter(targetNum);
            }
          }
        );
      }
    });
  }

  btnPrev.addEventListener("click", () => {
    audioEngine.playTapSfx();
    goToSlide(currentSlide - 1);
  });

  btnNext.addEventListener("click", () => {
    audioEngine.playTapSfx();
    goToSlide(currentSlide + 1);
  });

  document.addEventListener("keydown", (e) => {
    if (isTransitioning || isDeckDragging) return;
    if (e.key === "ArrowRight" && currentSlide < TOTAL_SLIDES) {
      audioEngine.playTapSfx();
      goToSlide(currentSlide + 1);
    } else if (e.key === "ArrowLeft" && currentSlide > 1) {
      audioEngine.playTapSfx();
      goToSlide(currentSlide - 1);
    }
  });

  /* ==========================================================================
   * SLIDE 01/07 — OPENING SCREEN
   * ========================================================================== */

  function initSlide1() {
    const s1 = CFG.slide1 || {};
    document.getElementById("s1-monogram").textContent = CFG.monogram || "R";
    document.getElementById("s1-eyebrow").textContent = formatCopy(s1.eyebrow);
    document.getElementById("s1-heading").textContent = formatCopy(s1.heading);
    document.getElementById("s1-subheading").textContent = formatCopy(s1.subheading);

    const btnStart = document.getElementById("btn-start");
    btnStart.textContent = formatCopy(s1.ctaText);
    btnStart.addEventListener("click", () => {
      audioEngine.startFromGesture();
      audioEngine.playTapSfx();
      goToSlide(2);
    });
  }

  /* ==========================================================================
   * SLIDE 02/07 — SWIPEABLE MODERN POLAROID DECK
   * ========================================================================== */

  let deckIndex = 0;
  let deckCards = [];
  let deckDots = [];
  let deckCountEl = null;
  let isDeckAnimating = false;

  function initSlide2() {
    const s2 = CFG.slide2 || {};
    const cardsData = s2.cards || [];
    const photos = CFG.memoryPhotos || [];

    document.getElementById("s2-eyebrow").textContent = formatCopy(s2.eyebrow);
    document.getElementById("s2-heading").textContent = formatCopy(s2.heading);
    document.getElementById("s2-subheading").textContent = formatCopy(s2.subheading);

    const deckStage = document.getElementById("polaroid-deck");
    const deckDotsWrap = document.getElementById("deck-dots");
    deckCountEl = document.getElementById("deck-count");

    deckStage.innerHTML = "";
    deckDotsWrap.innerHTML = "";

    deckCards = cardsData.map((item, idx) => {
      const card = document.createElement("article");
      card.className = "polaroid-card";

      const photoWrap = document.createElement("div");
      photoWrap.className = "polaroid-photo-wrap";

      const img = document.createElement("img");
      img.alt = formatCopy(item.title);
      img.draggable = false;
      img.addEventListener("error", () => {
        img.style.display = "none";
        photoWrap.classList.add("is-fallback");
      });
      img.src = photos[idx] || "";

      const fallback = document.createElement("div");
      fallback.className = "polaroid-photo-fallback";
      fallback.textContent = formatCopy(item.title);

      photoWrap.appendChild(img);
      photoWrap.appendChild(fallback);

      const capBox = document.createElement("div");
      capBox.className = "polaroid-caption-box";

      const title = document.createElement("h3");
      title.className = "polaroid-title";
      title.textContent = formatCopy(item.title);

      const body = document.createElement("p");
      body.className = "polaroid-body";
      body.textContent = formatCopy(item.body);

      capBox.appendChild(title);
      capBox.appendChild(body);

      card.appendChild(photoWrap);
      card.appendChild(capBox);
      deckStage.appendChild(card);

      // Dot indicator
      const dot = document.createElement("span");
      dot.className = "deck-dot";
      deckDotsWrap.appendChild(dot);

      bindPolaroidSwipe(card, idx);
      return card;
    });

    deckDots = Array.from(deckDotsWrap.querySelectorAll(".deck-dot"));

    document.getElementById("deck-prev").addEventListener("click", () => {
      audioEngine.playTapSfx();
      shiftDeck(-1);
    });

    document.getElementById("deck-next").addEventListener("click", () => {
      audioEngine.playTapSfx();
      shiftDeck(1);
    });

    updateDeckUI();
  }

  function bindPolaroidSwipe(card, cardIdx) {
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let moved = false;

    card.addEventListener("pointerdown", (e) => {
      if (cardIdx !== deckIndex || isDeckAnimating) return;
      isDeckDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      moved = false;
      card.classList.add("is-dragging");
      if (card.setPointerCapture) {
        try {
          card.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    });

    card.addEventListener("pointermove", (e) => {
      if (!isDeckDragging || cardIdx !== deckIndex) return;
      dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        moved = true;
      }
      if (Math.abs(dx) > 4) {
        const rot = Math.max(-14, Math.min(14, dx * 0.06));
        card.style.transform = `translate3d(${dx}px, ${-Math.abs(dx) * 0.08}px, 0) rotate(${rot}deg)`;
      }
    });

    const endDrag = () => {
      if (!isDeckDragging || cardIdx !== deckIndex) return;
      isDeckDragging = false;
      card.classList.remove("is-dragging");

      // Tap directly on photo/card -> roll forward to next card!
      if (!moved || Math.abs(dx) < 12) {
        card.style.transform = "";
        audioEngine.playTapSfx();
        shiftDeck(1, 0);
        return;
      }

      if (Math.abs(dx) >= 45) {
        audioEngine.playTapSfx();
        shiftDeck(dx < 0 ? 1 : -1, dx);
      } else {
        card.style.transform = "";
      }
    };

    card.addEventListener("pointerup", endDrag);
    card.addEventListener("pointercancel", () => {
      if (!isDeckDragging || cardIdx !== deckIndex) return;
      isDeckDragging = false;
      card.classList.remove("is-dragging");
      card.style.transform = "";
    });
  }

  function shiftDeck(delta, startOffsetX = 0) {
    const len = deckCards.length;
    if (!len || isDeckAnimating) return;

    const prevIdx = deckIndex;
    const nextIdx = (deckIndex + delta + len) % len;
    const outgoingCard = deckCards[prevIdx];
    const incomingCard = deckCards[nextIdx];

    if (!hasGSAP() || !outgoingCard || !incomingCard) {
      deckIndex = nextIdx;
      updateDeckUI();
      return;
    }

    isDeckAnimating = true;

    if (delta > 0) {
      // Forward / tap on photo: roll the top Polaroid off in an arc and tuck behind the stack
      outgoingCard.classList.add("is-rolling");
      const rollDir = startOffsetX > 15 ? 1 : -1;

      window.gsap.to(outgoingCard, {
        x: rollDir * 155,
        y: -26,
        rotation: rollDir * 18,
        rotateY: rollDir * 22,
        scale: 0.88,
        opacity: 0,
        duration: 0.28,
        ease: "power2.in",
        onComplete: () => {
          deckIndex = nextIdx;
          updateDeckUI();

          // Roll incoming card smoothly forward into place
          incomingCard.classList.add("is-rolling");
          window.gsap.fromTo(
            incomingCard,
            { x: -rollDir * 24, y: 12, rotation: -rollDir * 4, scale: 0.94, opacity: 0.88 },
            {
              x: 0,
              y: 0,
              rotation: 0,
              rotateY: 0,
              scale: 1,
              opacity: 1,
              duration: 0.34,
              ease: "back.out(1.2)",
              onComplete: () => {
                window.gsap.set([outgoingCard, incomingCard], { clearProps: "all" });
                outgoingCard.classList.remove("is-rolling");
                incomingCard.classList.remove("is-rolling");
                isDeckAnimating = false;
              }
            }
          );
        }
      });
    } else {
      // Backward: roll previous card back from the left arc onto the top of the deck
      deckIndex = nextIdx;
      updateDeckUI();
      incomingCard.classList.add("is-rolling");

      window.gsap.fromTo(
        incomingCard,
        { x: startOffsetX || -145, y: -22, rotation: -16, rotateY: -20, scale: 0.9, opacity: 0 },
        {
          x: 0,
          y: 0,
          rotation: 0,
          rotateY: 0,
          scale: 1,
          opacity: 1,
          duration: 0.36,
          ease: "back.out(1.15)",
          onComplete: () => {
            window.gsap.set(incomingCard, { clearProps: "all" });
            incomingCard.classList.remove("is-rolling");
            isDeckAnimating = false;
          }
        }
      );
    }
  }

  function updateDeckUI() {
    const len = deckCards.length;
    deckCards.forEach((card, i) => {
      const offset = (i - deckIndex + len) % len;
      card.setAttribute("data-offset", offset <= 3 ? String(offset) : "hidden");
    });
    deckDots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === deckIndex);
    });
    if (deckCountEl) {
      deckCountEl.textContent = `${deckIndex + 1}/${len}`;
    }
  }

  /* ==========================================================================
   * SLIDE 03/07 — WISH SECTION (REAL PHYSICS MIC BLOW + SECONDARY HOLD)
   * ========================================================================== */

  let wishDone = false;
  let candlePhysics = null;
  let holdBlowActive = false;

  let micStream = null;
  let micCtx = null;
  let micAnalyser = null;
  let micRaf = null;
  let micFreqData = null;
  let micTimeData = null;

  function initSlide3() {
    const s3 = CFG.slide3 || {};
    resetSlide3Texts();

    const btnMic = document.getElementById("btn-mic-wish");
    const btnMicLabel = document.getElementById("btn-mic-label");
    const breathBar = document.getElementById("mic-breath-bar");
    const btnHoldBlow = document.getElementById("btn-hold-blow");

    btnMicLabel.textContent = formatCopy(s3.micCtaText || "Mic On Karein & Phoonk Maarein 🎙️");
    btnHoldBlow.textContent = formatCopy(s3.holdFallbackText || "Mic issue? Yahan hold karke blow karein");

    candlePhysics = new window.CandlePhysicsEngine({
      canvas: document.getElementById("candle-physics-canvas"),
      glowEl: document.getElementById("candle-glow"),
      onExtinguish: completeSlide3Wish,
      onThermalChange: (coolProgress, wind) => {
        if (!wishDone && breathBar) {
          const pct = Math.min(100, Math.round(Math.max(coolProgress, wind * 0.45) * 100));
          breathBar.style.width = `${pct}%`;
        }
      }
    });

    // Primary button: opens & listens to mic (does NOT cheat-blow on click!)
    btnMic.addEventListener("click", () => {
      if (wishDone) return;
      if (micCtx && micCtx.state === "suspended") {
        micCtx.resume().catch(() => {});
      }
      startSlide3Mic(false);
    });

    // Secondary discreet fallback: press & hold feeds smooth wind into real physics engine
    let holdStartTs = 0;
    const startHold = (e) => {
      if (wishDone) return;
      if (e.type === "pointerdown") e.preventDefault();
      if (btnHoldBlow.setPointerCapture) {
        try {
          btnHoldBlow.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      holdBlowActive = true;
      holdStartTs = performance.now();
      if (candlePhysics) {
        candlePhysics.start();
        candlePhysics.setWind(1.0);
      }
    };

    const endHold = () => {
      if (!holdBlowActive) return;
      holdBlowActive = false;
      if (!wishDone && candlePhysics) {
        candlePhysics.setWind(0);
        const heldMs = performance.now() - holdStartTs;
        if (heldMs < 350) {
          btnHoldBlow.textContent = "Hold karke rakhein jab tak flame na bhuje";
          setTimeout(() => {
            if (!wishDone && btnHoldBlow) {
              btnHoldBlow.textContent = formatCopy(s3.holdFallbackText || "Mic issue? Yahan hold karke blow karein");
            }
          }, 1600);
        }
      }
    };

    btnHoldBlow.addEventListener("pointerdown", startHold);
    btnHoldBlow.addEventListener("pointerup", endHold);
    btnHoldBlow.addEventListener("pointercancel", endHold);
    btnHoldBlow.addEventListener("pointerleave", endHold);
  }

  async function startSlide3Mic(silentAttempt) {
    const s3 = CFG.slide3 || {};
    const btnMicLabel = document.getElementById("btn-mic-label");
    if (micStream || wishDone) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      btnMicLabel.textContent = "Mic unsupported — neeche hold option use karein";
      return;
    }

    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          }
        });
      } catch (_) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      if (wishDone || currentSlide !== 3) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") await ctx.resume().catch(() => {});

      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.4;
      src.connect(analyser);

      micStream = stream;
      micCtx = ctx;
      micAnalyser = analyser;
      micFreqData = new Uint8Array(analyser.frequencyBinCount);
      micTimeData = new Uint8Array(analyser.fftSize);
      const calibSamples = [];
      let baseline = 4;
      let calibrated = false;
      let emaDelta = 0;
      const startTs = performance.now();

      // Softly duck background music so speaker output doesn't fight mic breath
      audioEngine.softDuck(0.12);
      btnMicLabel.textContent = "Mic tayyar ho raha hai...";

      const loop = (now) => {
        if (wishDone || !micAnalyser) return;

        micAnalyser.getByteTimeDomainData(micTimeData);
        micAnalyser.getByteFrequencyData(micFreqData);

        let low = 0;
        for (let i = 1; i < 16; i++) low += micFreqData[i];
        let hiss = 0;
        for (let i = 20; i < 84; i++) hiss += micFreqData[i];
        let sq = 0;
        for (let i = 0; i < micTimeData.length; i += 2) {
          const d = micTimeData[i] - 128;
          sq += d * d;
        }
        const rms = Math.sqrt(sq / (micTimeData.length / 2));
        const combinedEnergy = (low / 15) * 0.55 + (hiss / 64) * 0.5 + rms * 0.9;

        if (!calibrated) {
          if (combinedEnergy > 0.4) calibSamples.push(combinedEnergy);
          const elapsed = now - startTs;
          if ((calibSamples.length >= 12 && elapsed >= 350) || elapsed >= 900) {
            if (calibSamples.length > 0) {
              const sorted = calibSamples.slice().sort((a, b) => a - b);
              const p25 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.25))];
              baseline = Math.min(18, Math.max(1.2, p25));
            } else {
              baseline = 2.5;
            }
            calibrated = true;
            btnMicLabel.textContent = formatCopy(s3.micListeningText || "Mic On Hai — Phoonk Maarein 🎙️");
          }
          micRaf = requestAnimationFrame(loop);
          return;
        }

        if (!holdBlowActive && candlePhysics) {
          const rawDelta = Math.max(0, combinedEnergy - baseline);
          emaDelta = emaDelta * 0.35 + rawDelta * 0.65;

          const flickerThresh = Math.max(1.5, baseline * 0.22);
          if (emaDelta < flickerThresh * 0.45 && combinedEnergy > 0.2) {
            baseline = Math.min(18, baseline * 0.985 + combinedEnergy * 0.015);
          }

          const wind = emaDelta > flickerThresh
            ? Math.min(1, (emaDelta - flickerThresh * 0.35) / 6.5)
            : 0;
          candlePhysics.setWind(wind);
        }

        micRaf = requestAnimationFrame(loop);
      };

      micRaf = requestAnimationFrame(loop);
    } catch (_) {
      btnMicLabel.textContent = silentAttempt
        ? formatCopy(s3.micCtaText || "Mic On Karein & Phoonk Maarein 🎙️")
        : "Mic permission blocked — neeche hold option use karein";
    }
  }

  function stopSlide3Mic() {
    if (micRaf) {
      cancelAnimationFrame(micRaf);
      micRaf = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (micCtx) {
      micCtx.close().catch(() => {});
      micCtx = null;
    }
    micAnalyser = null;
    micFreqData = null;
    micTimeData = null;
  }

  function completeSlide3Wish() {
    if (wishDone) return;
    wishDone = true;
    holdBlowActive = false;
    stopSlide3Mic();
    audioEngine.restoreVolume();

    const controls = document.getElementById("s3-controls");
    const heading = document.getElementById("s3-heading");
    const subtext = document.getElementById("s3-subheading");
    const s3 = CFG.slide3 || {};

    controls.classList.add("is-hidden"); // Completely hides mic button, hold link & helpers

    audioEngine.playChimeSfx();
    if (typeof window.confetti === "function") {
      window.confetti({
        particleCount: 58,
        spread: 68,
        origin: { x: 0.5, y: 0.45 },
        colors: ["#6E1E2B", "#B8925A", "#D9BA84", "#FAF3E7"]
      });
    }

    swapTextSmooth(heading, formatCopy(s3.doneHeading));
    swapTextSmooth(subtext, formatCopy(s3.doneSubheading));
  }

  function resetSlide3Texts() {
    const s3 = CFG.slide3 || {};
    document.getElementById("s3-eyebrow").textContent = formatCopy(s3.eyebrow);
    document.getElementById("s3-heading").textContent = formatCopy(s3.heading);
    document.getElementById("s3-subheading").textContent = formatCopy(s3.subheading);
  }

  function resetSlide3() {
    wishDone = false;
    holdBlowActive = false;
    stopSlide3Mic();
    audioEngine.restoreVolume();

    if (candlePhysics) candlePhysics.reset();

    const controls = document.getElementById("s3-controls");
    const breathBar = document.getElementById("mic-breath-bar");
    const btnMicLabel = document.getElementById("btn-mic-label");
    const btnHoldBlow = document.getElementById("btn-hold-blow");
    const s3 = CFG.slide3 || {};

    controls.classList.remove("is-hidden");
    if (breathBar) breathBar.style.width = "0%";
    btnMicLabel.textContent = formatCopy(s3.micCtaText || "Mic On Karein & Phoonk Maarein 🎙️");
    btnHoldBlow.textContent = formatCopy(s3.holdFallbackText || "Mic issue? Yahan hold karke blow karein");
    resetSlide3Texts();
  }

  /* ==========================================================================
   * SLIDE 04/07 — BALLOON SECTION (REAL MESSAGE REVEALS + HEADER UPDATE)
   * ========================================================================== */

  let poppedIds = new Set();

  function initSlide4() {
    const s4 = CFG.slide4 || {};
    const balloons = s4.balloons || [];
    const stage = document.getElementById("balloon-stage");
    const msgList = document.getElementById("balloon-messages");

    resetSlide4Texts();
    stage.innerHTML = "";
    msgList.innerHTML = "";

    balloons.forEach((b, idx) => {
      const btn = document.createElement("button");
      btn.className = "balloon-btn";
      btn.type = "button";
      btn.dataset.variant = b.variant;
      btn.dataset.balloonId = b.id;
      btn.style.setProperty("--b-dur", `${3 + idx * 0.4}s`);
      btn.style.setProperty("--b-delay", `${idx * 0.35}s`);
      btn.setAttribute("aria-label", `Pop ${b.label} balloon`);
      btn.innerHTML = `
        <span class="balloon-body">${b.label}</span>
        <span class="balloon-string" aria-hidden="true"></span>
      `;

      const msgCard = document.createElement("article");
      msgCard.className = "balloon-msg-card";
      msgCard.dataset.balloonId = b.id;
      msgCard.innerHTML = `
        <span class="balloon-msg-tag">${b.label}</span>
        <p class="balloon-msg-text">${formatCopy(b.message)}</p>
      `;

      btn.addEventListener("click", () => {
        if (poppedIds.has(b.id)) return;
        poppedIds.add(b.id);
        audioEngine.playPopSfx(poppedIds.size - 1);

        if (typeof window.confetti === "function") {
          const r = btn.getBoundingClientRect();
          window.confetti({
            particleCount: 24,
            spread: 52,
            scalar: 0.72,
            startVelocity: 22,
            origin: {
              x: (r.left + r.width / 2) / window.innerWidth,
              y: (r.top + r.height * 0.4) / window.innerHeight
            },
            colors: ["#6E1E2B", "#B8925A", "#D9BA84", "#FAF3E7"]
          });
        }

        btn.classList.add("is-popped");
        msgCard.classList.add("is-unlocked");

        if (poppedIds.size === balloons.length) {
          setTimeout(() => {
            if (poppedIds.size === balloons.length) {
              stage.classList.add("is-all-popped");
              swapTextSmooth(document.getElementById("s4-heading"), formatCopy(s4.doneHeading));
              swapTextSmooth(document.getElementById("s4-subheading"), formatCopy(s4.doneSubheading));
              audioEngine.restoreVolume();
            }
          }, 320);
        }
      });

      stage.appendChild(btn);
      msgList.appendChild(msgCard);
    });
  }

  function resetSlide4Texts() {
    const s4 = CFG.slide4 || {};
    document.getElementById("s4-eyebrow").textContent = formatCopy(s4.eyebrow);
    document.getElementById("s4-heading").textContent = formatCopy(s4.heading);
    document.getElementById("s4-subheading").textContent = formatCopy(s4.subheading);
  }

  function resetSlide4() {
    poppedIds.clear();
    const stage = document.getElementById("balloon-stage");
    stage.classList.remove("is-all-popped");
    stage.querySelectorAll(".balloon-btn").forEach((b) => b.classList.remove("is-popped"));
    document.querySelectorAll("#balloon-messages .balloon-msg-card").forEach((c) => c.classList.remove("is-unlocked"));
    resetSlide4Texts();
  }

  /* ==========================================================================
   * SLIDE 05/07 — VIP BIRTHDAY PASS
   * ========================================================================== */

  let vipActivated = false;

  function initSlide5() {
    const s5 = CFG.slide5 || {};
    document.getElementById("s5-eyebrow").textContent = formatCopy(s5.eyebrow);
    document.getElementById("s5-heading").textContent = formatCopy(s5.heading);
    document.getElementById("s5-subheading").textContent = formatCopy(s5.subheading);
    document.getElementById("s5-footer").textContent = formatCopy(s5.footerText);
    document.getElementById("vip-stamp").textContent = formatCopy(s5.stampText || "ACTIVATED ✓");

    const perksList = document.getElementById("vip-perks");
    perksList.innerHTML = "";
    (s5.perks || []).forEach((perk) => {
      const li = document.createElement("li");
      li.className = "vip-perk-item";
      li.innerHTML = `
        <span class="vip-check" aria-hidden="true">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </span>
        <span>${formatCopy(perk)}</span>
      `;
      perksList.appendChild(li);
    });

    const btnActivate = document.getElementById("btn-activate-vip");
    const stamp = document.getElementById("vip-stamp");
    btnActivate.textContent = formatCopy(s5.activateText || "Activate VIP Pass");

    btnActivate.addEventListener("click", () => {
      if (vipActivated) return;
      vipActivated = true;
      audioEngine.playStampSfx();
      stamp.classList.add("is-stamped");
      btnActivate.classList.add("is-activated");
      btnActivate.textContent = "VIP Pass Activated ✓";

      if (typeof window.confetti === "function") {
        const r = btnActivate.getBoundingClientRect();
        window.confetti({
          particleCount: 36,
          spread: 58,
          scalar: 0.78,
          origin: {
            x: (r.left + r.width / 2) / window.innerWidth,
            y: r.top / window.innerHeight
          },
          colors: ["#6E1E2B", "#B8925A", "#D9BA84", "#FAF3E7"]
        });
      }
    });
  }

  function resetSlide5() {
    vipActivated = false;
    const btnActivate = document.getElementById("btn-activate-vip");
    const stamp = document.getElementById("vip-stamp");
    stamp.classList.remove("is-stamped");
    btnActivate.classList.remove("is-activated");
    btnActivate.textContent = formatCopy((CFG.slide5 && CFG.slide5.activateText) || "Activate VIP Pass");
  }

  /* ==========================================================================
   * SLIDE 06/07 — LETTER SECTION (ZERO SCROLLBAR CONVERSATIONAL NOTE)
   * ========================================================================== */

  let noteOpened = false;

  function initSlide6() {
    const s6 = CFG.slide6 || {};
    document.getElementById("wax-seal-initial").textContent = CFG.monogram || "R";
    document.getElementById("s6-envelope-prompt").textContent = formatCopy(s6.envelopePrompt);
    document.getElementById("s6-eyebrow").textContent = formatCopy(s6.eyebrow);
    document.getElementById("s6-heading").textContent = formatCopy(s6.heading);
    document.getElementById("s6-body").textContent = formatCopy(s6.body);

    const waxBtn = document.getElementById("wax-seal-btn");
    const envStage = document.getElementById("s6-envelope-stage");
    const noteCard = document.getElementById("s6-note-card");

    waxBtn.addEventListener("click", () => {
      if (noteOpened) return;
      noteOpened = true;
      audioEngine.playCrackSfx();

      if (!hasGSAP()) {
        envStage.classList.add("is-hidden");
        noteCard.classList.add("is-open");
        return;
      }

      const flap = document.getElementById("envelope-flap");
      const tl = window.gsap.timeline();
      tl.to(waxBtn, { scale: 1.18, opacity: 0, duration: 0.25, ease: "power2.in" })
        .to(flap, { rotateX: -175, duration: 0.45, ease: "power2.inOut" }, "-=0.05")
        .to(envStage, {
          opacity: 0,
          y: 22,
          duration: 0.28,
          ease: "power2.in",
          onComplete: () => {
            envStage.classList.add("is-hidden");
            noteCard.classList.add("is-open");
          }
        })
        .fromTo(
          noteCard,
          { opacity: 0, y: 20, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.44, ease: "power2.out" }
        );
    });
  }

  function resetSlide6() {
    noteOpened = false;
    const envStage = document.getElementById("s6-envelope-stage");
    const noteCard = document.getElementById("s6-note-card");
    const waxBtn = document.getElementById("wax-seal-btn");
    const flap = document.getElementById("envelope-flap");

    envStage.classList.remove("is-hidden");
    noteCard.classList.remove("is-open");
    if (hasGSAP()) {
      window.gsap.killTweensOf([waxBtn, flap, envStage, noteCard]);
      window.gsap.set([waxBtn, flap, envStage, noteCard], { clearProps: "all" });
    }
  }

  /* ==========================================================================
   * SLIDE 07/07 — INTERACTIVE CAKE -> FINAL KEEPSAKE CARD
   * ========================================================================== */

  let cakeCut = false;

  function initSlide7() {
    const s7 = CFG.slide7 || {};
    document.getElementById("s7-cake-prompt").textContent = formatCopy(s7.cakePrompt);
    document.getElementById("s7-eyebrow").textContent = formatCopy(s7.eyebrow);
    document.getElementById("s7-heading").textContent = formatCopy(s7.heading);
    document.getElementById("s7-subheading").textContent = formatCopy(s7.subheading);
    document.getElementById("s7-signoff").textContent = formatCopy(s7.signOff);
    document.getElementById("s7-date").textContent = CFG.birthdayDate || "26 December";
    document.getElementById("s7-screenshot-hint").textContent = formatCopy(s7.screenshotHint);
    document.getElementById("s7-replay-label").textContent = formatCopy(s7.replayText);

    const cakeStage = document.getElementById("s7-cake-stage");
    const keepsakeStage = document.getElementById("s7-keepsake-stage");

    document.getElementById("btn-cut-cake").addEventListener("click", () => {
      if (cakeCut) return;
      cakeCut = true;
      audioEngine.playCakeCutSfx();

      if (typeof window.confetti === "function") {
        window.confetti({
          particleCount: 80,
          spread: 76,
          gravity: 0.85,
          origin: { x: 0.5, y: 0.48 },
          colors: ["#6E1E2B", "#B8925A", "#D9BA84", "#FAF3E7"]
        });
      }

      if (!hasGSAP()) {
        cakeStage.classList.add("is-hidden");
        keepsakeStage.classList.add("is-visible");
        return;
      }

      window.gsap.to(cakeStage, {
        opacity: 0,
        scale: 0.92,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => {
          cakeStage.classList.add("is-hidden");
          keepsakeStage.classList.add("is-visible");
          window.gsap.fromTo(
            keepsakeStage,
            { opacity: 0, y: 20, scale: 0.96 },
            { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power2.out" }
          );
        }
      });
    });

    document.getElementById("btn-replay").addEventListener("click", replayAll);
  }

  function resetSlide7() {
    cakeCut = false;
    const cakeStage = document.getElementById("s7-cake-stage");
    const keepsakeStage = document.getElementById("s7-keepsake-stage");

    cakeStage.classList.remove("is-hidden");
    keepsakeStage.classList.remove("is-visible");
    if (hasGSAP()) {
      window.gsap.killTweensOf([cakeStage, keepsakeStage]);
      window.gsap.set([cakeStage, keepsakeStage], { clearProps: "all" });
    }
  }

  function replayAll() {
    if (isTransitioning) return;
    audioEngine.playTapSfx();

    if (typeof window.confetti === "function" && typeof window.confetti.reset === "function") {
      window.confetti.reset();
    }

    isDeckAnimating = false;
    isDeckDragging = false;
    deckCards.forEach((c) => {
      c.classList.remove("is-rolling", "is-dragging");
      if (hasGSAP()) {
        window.gsap.killTweensOf(c);
        window.gsap.set(c, { clearProps: "all" });
      }
    });
    deckIndex = 0;
    updateDeckUI();
    resetSlide3();
    resetSlide4();
    resetSlide5();
    resetSlide6();
    resetSlide7();

    goToSlide(1);
  }

  /* ==========================================================================
   * BOOT
   * ========================================================================== */

  initParticles();
  buildPaginationDots();
  updateChrome();

  initSlide1();
  initSlide2();
  initSlide3();
  initSlide4();
  initSlide5();
  initSlide6();
  initSlide7();
})();
