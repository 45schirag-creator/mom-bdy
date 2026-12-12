/**
 * ============================================================================
 * CANDLE PHYSICS ENGINE — 60fps Spring-Chain Flame, Wind, Sparks & Vortex Smoke
 * ============================================================================
 * Simulates:
 * - 6 coupled spring-mass flame spine nodes with buoyancy & aerodynamic drag
 * - Multi-octave Kelvin-Helmholtz upward shear turbulence
 * - Thermal cooling & lift-off separation under sustained airflow
 * - Luminous sparks peeling off the flame tip in wind
 * - Cooling charcoal/ember wick tip + 34+ buoyant curl-noise smoke puffs
 * ============================================================================
 */

class CandlePhysicsEngine {
  constructor(options) {
    this.canvas = options.canvas;
    this.glowEl = options.glowEl || null;
    this.onExtinguish = options.onExtinguish || null;
    this.onThermalChange = options.onThermalChange || null;

    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = 240;
    this.height = 240;
    this.wickX = 120;
    this.wickY = 212;

    // 6-node coupled aerodynamic spring-chain spine
    this.nodeCount = 6;
    this.nodes = [];
    this._initNodes();

    // Physical state
    this.targetWind = 0;      // instantaneous normalized airflow [0..1]
    this.smoothWind = 0;      // smoothed airflow force
    this.windDir = 1;         // dominant lean direction (+1 right, -1 left)
    this.heat = 1.0;          // combustion reserve [1..0]; extinguishes at 0
    this.isLit = true;
    this.wickEmber = 0;       // glowing tip intensity after extinguish [1..0]
    this.smokeTimer = 0;      // seconds left to emit post-blowout smoke

    this.sparks = [];
    this.smokePuffs = [];
    this.rafId = null;
    this.lastTs = 0;

    this._setupCanvas();
  }

  _setupCanvas() {
    if (!this.canvas || !this.ctx) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  _initNodes() {
    this.nodes = [];
    for (let i = 0; i < this.nodeCount; i++) {
      this.nodes.push({
        x: this.wickX,
        vx: 0,
        y: this.wickY - i * 16
      });
    }
  }

  setWind(intensity) {
    const clamped = Math.max(0, Math.min(1, intensity || 0));
    if (clamped > 0.18 && this.targetWind <= 0.18) {
      // Slightly randomize natural breeze tilt angle per gust
      this.windDir = Math.random() > 0.2 ? 1 : -1;
    }
    this.targetWind = clamped;
  }

  start() {
    if (this.rafId) return;
    this.lastTs = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.04, Math.max(0.004, (now - this.lastTs) / 1000));
      this.lastTs = now;
      this._step(dt, now / 1000);
      this._render(now / 1000);

      // Keep running while lit, or while ember/smoke/sparks remain active
      if (this.isLit || this.wickEmber > 0.01 || this.smokePuffs.length > 0 || this.sparks.length > 0) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  reset() {
    this.stop();
    this.isLit = true;
    this.heat = 1.0;
    this.targetWind = 0;
    this.smoothWind = 0;
    this.wickEmber = 0;
    this.smokeTimer = 0;
    this.sparks = [];
    this.smokePuffs = [];
    this._initNodes();

    if (this.glowEl) {
      this.glowEl.classList.remove("is-out");
      this.glowEl.style.transform = "";
      this.glowEl.style.opacity = "";
    }
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  _step(dt, timeSec) {
    // 1. Smooth airflow response
    const windLerp = 1 - Math.exp(-14 * dt);
    this.smoothWind += (this.targetWind - this.smoothWind) * windLerp;

    if (this.isLit) {
      // 2. Thermal cooling vs combustion recovery
      if (this.smoothWind >= 0.22) {
        const drainRate = 0.55 + Math.pow(this.smoothWind, 1.25) * 1.15;
        this.heat = Math.max(0, this.heat - drainRate * dt);
      } else {
        this.heat = Math.min(1, this.heat + 0.65 * dt);
      }

      if (typeof this.onThermalChange === "function") {
        this.onThermalChange(1 - this.heat, this.smoothWind);
      }

      // 3. Coupled aerodynamic spring-chain physics along flame spine
      const flameHeight = (46 + 22 * this.heat) * (1 - this.smoothWind * 0.26);
      const segLen = flameHeight / (this.nodeCount - 1);

      // Anchor node 0 to braided wick tip
      this.nodes[0].x = this.wickX;
      this.nodes[0].y = this.wickY;
      this.nodes[0].vx = 0;

      for (let i = 1; i < this.nodeCount; i++) {
        const frac = i / (this.nodeCount - 1);
        const prev = this.nodes[i - 1];
        const node = this.nodes[i];

        // Vertical position compresses smoothly when flame bends horizontally
        const bendAngle = Math.min(1.05, this.smoothWind * 0.92 * frac);
        node.y = prev.y - segLen * Math.cos(bendAngle);

        // Restoring buoyancy force toward parent node + slight idle breath
        const idleSway = Math.sin(timeSec * 3.4 - i * 0.7) * 1.1 * frac;
        const shearTurbulence =
          (Math.sin(timeSec * 16 - i * 1.45) + 0.55 * Math.sin(timeSec * 27 - i * 2.2)) *
          (0.6 + this.smoothWind * 8.5) *
          frac;

        const windPush = this.windDir * Math.pow(frac, 1.45) * this.smoothWind * 52;
        const targetX = prev.x + windPush * 0.28 + idleSway + shearTurbulence;

        const stiffness = 190 - frac * 55;
        const damping = 13.5;
        const force = (targetX - node.x) * stiffness - node.vx * damping;

        node.vx += force * dt;
        node.x += node.vx * dt;
      }

      // 4. Emit luminous sparks off flickering flame tip during wind gusts
      if (this.smoothWind > 0.28 && Math.random() < this.smoothWind * 0.65) {
        const tip = this.nodes[this.nodeCount - 1];
        this.sparks.push({
          x: tip.x + (Math.random() - 0.5) * 6,
          y: tip.y + (Math.random() - 0.5) * 6,
          vx: this.windDir * (35 + Math.random() * 65) * this.smoothWind + (Math.random() - 0.5) * 20,
          vy: -35 - Math.random() * 55,
          r: 0.9 + Math.random() * 1.5,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.35
        });
      }

      // 5. Sync volumetric CSS radial glow behind candle
      if (this.glowEl) {
        const tip = this.nodes[this.nodeCount - 1];
        const dx = (tip.x - this.wickX) * 0.55;
        const scale = (0.85 + 0.22 * this.heat - this.smoothWind * 0.14).toFixed(2);
        const op = Math.max(0.18, 0.95 * this.heat - this.smoothWind * 0.25).toFixed(2);
        this.glowEl.style.transform = `translateX(calc(-50% + ${dx.toFixed(1)}px)) scale(${scale})`;
        this.glowEl.style.opacity = String(op);
      }

      // 6. Check thermal blowout!
      if (this.heat <= 0.01) {
        this._triggerBlowout();
      }
    } else {
      // Post-blowout ember cooling & buoyant vortex smoke emission
      this.wickEmber = Math.max(0, this.wickEmber - dt * 0.55);

      if (this.smokeTimer > 0) {
        this.smokeTimer = Math.max(0, this.smokeTimer - dt);
        const spawnRate = this.smokeTimer > 0.8 ? 2 : 1;
        for (let s = 0; s < spawnRate; s++) {
          if (Math.random() < 0.78) {
            this.smokePuffs.push({
              x: this.wickX + (Math.random() - 0.5) * 4,
              y: this.wickY - 2,
              vx: this.windDir * (14 + Math.random() * 14) + (Math.random() - 0.5) * 10,
              vy: -38 - Math.random() * 26,
              r: 3.2 + Math.random() * 2.5,
              growth: 9 + Math.random() * 7,
              alpha: 0.32 + Math.random() * 0.16,
              phase: Math.random() * Math.PI * 2,
              life: 0,
              maxLife: 1.6 + Math.random() * 0.9
            });
          }
        }
      }
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy -= 22 * dt; // thermal rise
      sp.vx *= 0.96;
    }

    // Update buoyant curl-noise smoke puffs
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const p = this.smokePuffs[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.smokePuffs.splice(i, 1);
        continue;
      }
      const curl = Math.sin(p.y * 0.055 + p.phase + timeSec * 2.2) * 16;
      p.x += (p.vx + curl) * dt;
      p.y += p.vy * dt;
      p.vx *= 0.97;
      p.r += p.growth * dt;
    }
  }

  _triggerBlowout() {
    this.isLit = false;
    this.heat = 0;
    this.wickEmber = 1.0;
    this.smokeTimer = 1.65;

    if (this.glowEl) {
      this.glowEl.classList.add("is-out");
    }
    if (typeof this.onExtinguish === "function") {
      this.onExtinguish();
    }
  }

  _buildSplineHull(scaleW, scaleH, liftOffsetY = 0) {
    // Builds closed teardrop polygon left & right along spring-chain nodes
    const leftPts = [];
    const rightPts = [];
    const n = this.nodes.length;

    // Width profile envelope from wick base to pointed flame tip
    const profile = [0.28, 0.78, 1.0, 0.84, 0.48, 0.06];

    for (let i = 0; i < n; i++) {
      const node = this.nodes[i];
      const frac = i / (n - 1);
      const y = this.wickY - (this.wickY - node.y) * scaleH - liftOffsetY;
      const x = this.wickX + (node.x - this.wickX) * (0.7 + 0.3 * scaleH);
      const halfW = 14.5 * scaleW * (profile[i] || 0.2) * (1 - this.smoothWind * 0.2);

      leftPts.push({ x: x - halfW, y });
      rightPts.push({ x: x + halfW, y });
      if (i === n - 1) {
        leftPts[leftPts.length - 1] = { x: x + halfW * 0.1, y };
        rightPts[rightPts.length - 1] = { x: x + halfW * 0.1, y };
      }
    }

    return { leftPts, rightPts };
  }

  _traceHullPath(ctx, hull) {
    const { leftPts, rightPts } = hull;
    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);

    for (let i = 1; i < leftPts.length; i++) {
      const prev = leftPts[i - 1];
      const curr = leftPts[i];
      const mx = (prev.x + curr.x) * 0.5;
      const my = (prev.y + curr.y) * 0.5;
      ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
    }

    const tip = leftPts[leftPts.length - 1];
    ctx.lineTo(tip.x, tip.y);

    for (let i = rightPts.length - 2; i >= 0; i--) {
      const next = rightPts[i + 1];
      const curr = rightPts[i];
      const mx = (next.x + curr.x) * 0.5;
      const my = (next.y + curr.y) * 0.5;
      ctx.quadraticCurveTo(next.x, next.y, mx, my);
    }

    ctx.closePath();
  }

  _render(timeSec) {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Render buoyant vortex smoke behind/above wick
    for (let i = 0; i < this.smokePuffs.length; i++) {
      const p = this.smokePuffs[i];
      const t = p.life / p.maxLife;
      const fade = Math.sin(t * Math.PI) * p.alpha;
      if (fade <= 0.005) continue;

      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      grad.addColorStop(0, `rgba(128, 86, 78, ${fade.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(176, 152, 138, ${(fade * 0.55).toFixed(3)})`);
      grad.addColorStop(1, "rgba(176, 152, 138, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Render cooling ember on wick tip if extinguished
    if (!this.isLit && this.wickEmber > 0.01) {
      const eGrad = ctx.createRadialGradient(this.wickX, this.wickY, 0, this.wickX, this.wickY, 9);
      eGrad.addColorStop(0, `rgba(255, 168, 76, ${this.wickEmber.toFixed(3)})`);
      eGrad.addColorStop(0.45, `rgba(210, 62, 24, ${(this.wickEmber * 0.7).toFixed(3)})`);
      eGrad.addColorStop(1, "rgba(210, 62, 24, 0)");
      ctx.fillStyle = eGrad;
      ctx.beginPath();
      ctx.arc(this.wickX, this.wickY, 9, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Render multi-layered combustion flame while lit
    if (this.isLit) {
      const tip = this.nodes[this.nodeCount - 1];
      const mid = this.nodes[2];
      const flickerPulse = 0.96 + 0.04 * Math.sin(timeSec * 19);
      const heatScale = (0.45 + 0.55 * this.heat) * flickerPulse;
      const liftY = this.smoothWind * 4.5;

      // Soft warm halo
      const haloGrad = ctx.createRadialGradient(mid.x, mid.y, 4, mid.x, mid.y, 68 * heatScale);
      haloGrad.addColorStop(0, `rgba(255, 188, 76, ${(0.42 * this.heat).toFixed(3)})`);
      haloGrad.addColorStop(0.5, `rgba(244, 132, 46, ${(0.16 * this.heat).toFixed(3)})`);
      haloGrad.addColorStop(1, "rgba(244, 132, 46, 0)");
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(mid.x, mid.y, 68 * heatScale, 0, Math.PI * 2);
      ctx.fill();

      // Outer amber-orange diffusion mantle
      const outerHull = this._buildSplineHull(1.06 * heatScale, 1.0 * heatScale, liftY);
      const outerGrad = ctx.createLinearGradient(this.wickX, this.wickY, tip.x, tip.y);
      outerGrad.addColorStop(0, "rgba(222, 102, 28, 0.92)");
      outerGrad.addColorStop(0.55, "rgba(255, 168, 56, 0.96)");
      outerGrad.addColorStop(1, "rgba(255, 224, 136, 0.72)");
      this._traceHullPath(ctx, outerHull);
      ctx.fillStyle = outerGrad;
      ctx.fill();

      // Inner bright luminous core
      const innerHull = this._buildSplineHull(0.56 * heatScale, 0.74 * heatScale, liftY + 2);
      const innerGrad = ctx.createLinearGradient(this.wickX, this.wickY - 4, tip.x, mid.y - 12);
      innerGrad.addColorStop(0, "rgba(255, 244, 198, 0.92)");
      innerGrad.addColorStop(0.65, "rgba(255, 253, 240, 0.98)");
      innerGrad.addColorStop(1, "rgba(255, 232, 158, 0.5)");
      this._traceHullPath(ctx, innerHull);
      ctx.fillStyle = innerGrad;
      ctx.fill();

      // Blue premixed base zone hugging wick (visibly lifts under airflow)
      const blueHull = this._buildSplineHull(0.52 * heatScale, 0.25 * heatScale, liftY * 0.6);
      const blueGrad = ctx.createRadialGradient(this.wickX, this.wickY - 2, 1, this.wickX, this.wickY - 4, 15);
      blueGrad.addColorStop(0, "rgba(92, 158, 255, 0.92)");
      blueGrad.addColorStop(0.7, "rgba(130, 194, 255, 0.55)");
      blueGrad.addColorStop(1, "rgba(130, 194, 255, 0)");
      this._traceHullPath(ctx, blueHull);
      ctx.fillStyle = blueGrad;
      ctx.fill();
    }

    // 4. Render flying sparks
    for (let i = 0; i < this.sparks.length; i++) {
      const sp = this.sparks[i];
      const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
      ctx.fillStyle = `rgba(255, 214, 118, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

window.CandlePhysicsEngine = CandlePhysicsEngine;
