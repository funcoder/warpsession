import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["toggleBtn"]

  connect() {
    this.enabled = true
    this.audioCtx = null
  }

  toggle() {
    this.enabled = !this.enabled
    this.toggleBtnTarget.textContent = `SOUND: ${this.enabled ? "ON" : "OFF"}`
  }

  playWarp() {
    if (!this.enabled) return

    this.audioCtx = this.audioCtx || new AudioContext()
    const ctx = this.audioCtx

    // Layer 1: rising sweep
    this.playSweep(ctx, 200, 800, 0, 1.2)
    // Layer 2: harmonic shimmer
    this.playSweep(ctx, 400, 1200, 0.1, 1.0)
    // Layer 3: sub bass thump
    this.playThump(ctx, 80, 0, 0.8)
    // Layer 4: arrival chime
    this.playChime(ctx, 660, 1.0)
    this.playChime(ctx, 880, 1.15)
  }

  playSweep(ctx, startFreq, endFreq, delay, duration) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = "sine"
    osc.frequency.setValueAtTime(startFreq, ctx.currentTime + delay)
    osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + delay + duration)

    gain.gain.setValueAtTime(0.15, ctx.currentTime + delay)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(ctx.currentTime + delay)
    osc.stop(ctx.currentTime + delay + duration)
  }

  playThump(ctx, freq, delay, duration) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = "sine"
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay)
    osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + delay + duration)

    gain.gain.setValueAtTime(0.3, ctx.currentTime + delay)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(ctx.currentTime + delay)
    osc.stop(ctx.currentTime + delay + duration)
  }

  playChime(ctx, freq, delay) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = "triangle"
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay)

    gain.gain.setValueAtTime(0.2, ctx.currentTime + delay)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + 0.8)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(ctx.currentTime + delay)
    osc.stop(ctx.currentTime + delay + 0.8)
  }
}
