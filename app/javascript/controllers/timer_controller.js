import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["minutes", "seconds", "status", "pauseBtn", "result"]
  static values = {
    sessionId: Number,
    duration: Number
  }

  connect() {
    this.totalSeconds = this.durationValue * 60
    this.remaining = this.totalSeconds
    this.paused = false
    this.originalTitle = document.title
    this.render()
    this.start()
  }

  disconnect() {
    this.stop()
    document.title = this.originalTitle
  }

  start() {
    this.interval = setInterval(() => this.tick(), 1000)
    this.statusTarget.textContent = "WARPING"
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval)
      this.interval = null
    }
  }

  tick() {
    if (this.paused) return

    this.remaining -= 1
    this.render()

    if (this.remaining <= 0) {
      this.stop()
      this.complete()
    }
  }

  togglePause() {
    this.paused = !this.paused

    const starfield = this.application.getControllerForElementAndIdentifier(this.element, "starfield")

    if (this.paused) {
      this.statusTarget.textContent = "PAUSED"
      this.pauseBtnTarget.textContent = "RESUME"
      if (starfield) starfield.pause()
    } else {
      this.statusTarget.textContent = "WARPING"
      this.pauseBtnTarget.textContent = "PAUSE"
      if (starfield) starfield.resume()
    }
  }

  async abort() {
    if (!confirm("Abort warp? This session won't be saved.")) return

    this.stop()

    const token = document.querySelector('meta[name="csrf-token"]')?.content
    await fetch(`/sessions/${this.sessionIdValue}/abort`, {
      method: "PATCH",
      headers: {
        "X-CSRF-Token": token,
        "Accept": "text/html"
      }
    })

    window.location.href = "/"
  }

  async complete() {
    this.statusTarget.textContent = "WARP COMPLETE"

    const token = document.querySelector('meta[name="csrf-token"]')?.content
    const response = await fetch(`/sessions/${this.sessionIdValue}/complete`, {
      method: "PATCH",
      headers: {
        "X-CSRF-Token": token,
        "Accept": "text/html"
      }
    })

    if (response.ok) {
      const html = await response.text()
      this.resultTarget.innerHTML = html
      this.dispatch("completed")
    }
  }

  render() {
    const mins = Math.floor(this.remaining / 60)
    const secs = this.remaining % 60
    const mm = String(mins).padStart(2, "0")
    const ss = String(secs).padStart(2, "0")
    this.minutesTarget.textContent = mm
    this.secondsTarget.textContent = ss

    document.title = `${mm}:${ss} — Warp Session`

    this.updateProgress()
  }

  updateProgress() {
    const elapsed = this.totalSeconds - this.remaining
    const pct = (elapsed / this.totalSeconds) * 100
    this.element.style.setProperty("--progress", `${pct}%`)

    const starfield = this.application.getControllerForElementAndIdentifier(this.element, "starfield")
    if (starfield) starfield.setProgress(pct)
  }
}
