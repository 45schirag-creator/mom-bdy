# Self-Critique Audit: `v2-obsidian-gold`

## What Improved Over `v1-velvet-cinema`
- Interrupt-safe GSAP stage transitions eliminate rapid-navigation stalls.
- Separated `.flame-idle` wrapper from breath-driven `.flame-wrap` removes transform jitter.
- Ambient 450ms noise calibration + disabling WebRTC `noiseSuppression`/`AGC` greatly improves real mic breath detection, and `setPointerCapture` stabilizes the 2s hold fallback on touchscreens.
- Scroll-safe letter body (`touch-action: pan-y`) prevents clipping on compact viewports.

## What Can Still Be Elevated (for `v3-editorial-polaroid`)

### 1. Tactile Physicality
- **Button-Switched Deck vs. Draggable Stack**: Stage 3 (`vault-card-scene`) uses `Prev`/`Next` buttons instead of letting the user physically grab, tilt, and flick the top card off a layered stack with spring inertia (`perspective: 1000px`). *Elevate in v3*: Build an interactive draggable + flippable Polaroid stack where horizontal drag tilts and cycles cards while tapping flips 180° to reveal handwritten back notes.
- **Flat Letter Box vs. Multi-Page Stationery**: Stage 7 unfolds a single scrollable card. *Elevate in v3*: Build a tactile 2-page unfolding editorial letter folio where the recipient turns between Page 1 and Page 2 like real folded cotton stationery.
- **Scratch Card Completion Feedback**: Uncovering the foil fades the canvas quietly without tactile micro-sparkle or Web Audio chime.

### 2. Emotional Pacing & Visual Feedback
- **Opening Pacing**: Moving straight from Title to Bento Numbers (`365×`, `1000+`) feels analytical before establishing intimacy. *Elevate in v3*: Open with a warm cotton-paper folio cover and a press-and-hold wax-ink seal ritual, then flow directly into personal Polaroid memories and pull-quotes before the candle wish.
- **Live Breath Meter**: The thin linear bar below the candle feels clinical. *Elevate in v3*: Pair the candle with a live radial/arc breath meter showing real-time breath intensity alongside calibrated sustain progress.
- **Canvas Font Readiness**: `drawCardToCanvas()` on Stage 8 should await `document.fonts.ready` before drawing so Google Fonts (`Fraunces` / `Cormorant Garamond`) never flash system Georgia on first render.
