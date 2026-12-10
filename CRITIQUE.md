# Self-Critique Audit: `v1-velvet-cinema`

## 1. Animation Smoothness & State Interruptibility
- **Transition Lock Stutter**: `goToStage()` uses a hard `isTransitioning` boolean lock for ~720ms instead of killing in-flight tweens (`gsap.killTweensOf`) and retargeting cleanly. Rapid dot taps or swipes feel briefly unresponsive.
- **CSS Keyframe vs. Inline Transform Conflict on Flame**: `.flame-wrap` runs CSS `@keyframes idleFlicker` continuously while Web Audio mic input and the 2s hold fallback mutate `flameWrap.style.transform`. CSS animations override or snap against inline transforms when breath drops, causing subtle jitter. *Fix in v2*: Drive idle flame sway via GSAP or a CSS custom property (`--flicker-skew`, `--flame-scale`) / wrapper element so idle sway and breath deflection compose cleanly without fighting.
- **35mm Reel Resize & Touch Drag**: `updateReel()` reads `getBoundingClientRect().width` on click, has no `resize` listener to re-align the active frame, and relies on Prev/Next buttons rather than direct horizontal finger drag.
- **Audio Pad Envelope**: The synthesized Web Audio pad uses static oscillators without subtle LFO breathing, which feels slightly flat over long viewing sessions.

## 2. Microphone Sensitivity & Breath Detection Thresholds
- **Hardcoded Noise Threshold (`avg > 44`)**: Without calibrating to the room's ambient noise floor, a sensitive desktop mic in a lively room can trigger false positives, while an aggressive mobile mic may struggle to reach `44`. *Fix in v2*: Sample a 450ms ambient noise baseline when the mic opens and trigger on `deltaAboveBaseline` + spectral flatness/low-band ratio so claps/speech don't falsely blow out the candle as easily as sustained breath.
- **Browser `noiseSuppression` Cancels Breath**: `navigator.mediaDevices.getUserMedia({ audio: true })` leaves WebRTC `noiseSuppression: true` and `echoCancellation: true` on by default. Modern browsers aggressively filter steady breath/wind as "background noise," weakening the signal! *Fix in v2*: Request `{ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }` with fallback.
- **AudioContext Cleanup**: `micCtx` is left open after the candle extinguishes instead of calling `micCtx.close()`.

## 3. Mobile Touch & Viewport Edge Cases
- **Missing `setPointerCapture` on 2s Candle Hold**: On touchscreens, slight finger wobble outside `.candle-interactive` fires `pointerleave` and cancels the 2-second hold prematurely. *Fix in v2*: Call `setPointerCapture(e.pointerId)` on `pointerdown` and allow generous touch hit padding.
- **Scratch Canvas Resize Vulnerability**: `initScratchCanvas()` sizes the backing bitmap once on first entry to Stage 6; an orientation change or resize stretches the foil or misaligns pointer coordinates.
- **Long Letter Clipping on Small Viewports**: `.linen-letter` has `max-height: min(56vh, 410px)` without an internal scrollable paper region (`touch-action: pan-y; overflow-y: auto`), meaning custom user letters in `config.js` with 5+ paragraphs could overflow on `375x667` mobile screens.
- **Aura Hold Progress Reset**: Releasing the hold ring mid-way snaps status text abruptly rather than decaying smoothly.
