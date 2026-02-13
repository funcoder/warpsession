import { Controller } from "@hotwired/stimulus"

const STAR_COUNT = 200
const SPEED = 2

export default class extends Controller {
  static targets = ["canvas"]

  connect() {
    this.canvas = this.canvasTarget
    this.ctx = this.canvas.getContext("2d")
    this.paused = false
    this.resize()
    this.initStars()
    this.animate()
    this.resizeHandler = () => this.resize()
    window.addEventListener("resize", this.resizeHandler)
  }

  disconnect() {
    this.stopped = true
    window.removeEventListener("resize", this.resizeHandler)
  }

  resize() {
    this.canvas.width = window.innerWidth
    this.canvas.height = window.innerHeight
    this.cx = this.canvas.width / 2
    this.cy = this.canvas.height / 2
  }

  initStars() {
    this.stars = Array.from({ length: STAR_COUNT }, () => this.makeStar(true))
  }

  makeStar(randomDepth) {
    const angle = Math.random() * Math.PI * 2
    const radius = Math.random() * 0.3 + 0.01
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      z: randomDepth ? Math.random() : 0,
      speed: Math.random() * 0.5 + 0.5
    }
  }

  pause() {
    this.paused = true
  }

  resume() {
    this.paused = false
  }

  animate() {
    if (this.stopped) return

    if (!this.paused) {
      this.update()
    }
    this.draw()
    requestAnimationFrame(() => this.animate())
  }

  update() {
    for (let i = 0; i < this.stars.length; i++) {
      const star = this.stars[i]
      star.z += SPEED * star.speed * 0.01

      if (star.z > 1) {
        this.stars[i] = this.makeStar(false)
      }
    }
  }

  draw() {
    const { ctx, cx, cy, canvas } = this
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const maxDist = Math.max(cx, cy)

    for (const star of this.stars) {
      const z = star.z
      const sx = cx + star.x * z * maxDist * 4
      const sy = cy + star.y * z * maxDist * 4

      if (sx < -10 || sx > canvas.width + 10 || sy < -10 || sy > canvas.height + 10) continue

      const opacity = Math.min(z * 1.5, 1)
      const size = z * 2.5

      // Draw streak trail
      const prevZ = Math.max(z - 0.04, 0)
      const px = cx + star.x * prevZ * maxDist * 4
      const py = cy + star.y * prevZ * maxDist * 4

      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(sx, sy)
      ctx.strokeStyle = `rgba(110, 231, 183, ${opacity * 0.6})`
      ctx.lineWidth = size * 0.5
      ctx.stroke()

      // Draw star point
      ctx.beginPath()
      ctx.arc(sx, sy, size, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`
      ctx.fill()
    }
  }
}
