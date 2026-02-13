import { Controller } from "@hotwired/stimulus"

const STAR_COUNT = 250
const SPEED = 2
const ACCENT = "110, 231, 183"

const PALETTES = [
  { body: "#4a9eff", accent: "#2563eb", atmo: "rgba(74,158,255,0.15)",  type: "ocean",  hasOcean: true,  hasCities: false, hasLava: false, hasIce: false },
  { body: "#f97316", accent: "#dc2626", atmo: "rgba(249,115,22,0.12)", type: "lava",   hasOcean: false, hasCities: false, hasLava: true,  hasIce: false },
  { body: "#22c55e", accent: "#15803d", atmo: "rgba(34,197,94,0.12)",  type: "jungle", hasOcean: true,  hasCities: false, hasLava: false, hasIce: false },
  { body: "#e2c87e", accent: "#a3842a", atmo: "rgba(226,200,126,0.10)",type: "desert", hasOcean: false, hasCities: true,  hasLava: false, hasIce: false },
  { body: "#a78bfa", accent: "#7c3aed", atmo: "rgba(167,139,250,0.15)",type: "gas",    hasOcean: false, hasCities: false, hasLava: false, hasIce: false },
  { body: "#67e8f9", accent: "#0891b2", atmo: "rgba(103,232,249,0.12)",type: "ice",    hasOcean: false, hasCities: false, hasLava: false, hasIce: true  },
  { body: "#f472b6", accent: "#db2777", atmo: "rgba(244,114,182,0.12)",type: "city",   hasOcean: false, hasCities: true,  hasLava: false, hasIce: false },
  { body: "#fbbf24", accent: "#d97706", atmo: "rgba(251,191,36,0.10)", type: "ringed", hasOcean: true,  hasCities: true,  hasLava: false, hasIce: false },
  { body: "#fb923c", accent: "#ea580c", atmo: "rgba(251,146,60,0.12)", type: "binary", hasOcean: false, hasCities: false, hasLava: true,  hasIce: false },
]

export default class extends Controller {
  static targets = ["canvas"]
  static values = { seed: String }

  connect() {
    this.canvas = this.canvasTarget
    this.ctx = this.canvas.getContext("2d")
    this.paused = false
    this.progress = 0
    this.displayProgress = 0
    this.frameCount = 0
    this.resize()
    this.initStars()
    this.initPlanet()
    this.initTrafficShips()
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

  // === Stars ===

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

  // === Planet ===

  initPlanet() {
    const s = this.seedValue
    const seedNum = s.split("").reduce((a, c) => a + c.charCodeAt(0), 0)
    this.palette = PALETTES[seedNum % PALETTES.length]
    this.hasRing = seedNum % 3 === 0
    this.ringTilt = 0.3 + (seedNum % 5) * 0.08
    this.bandCount = 3 + (seedNum % 4)
    this.spotAngle = (seedNum % 360) * (Math.PI / 180)

    // Generate deterministic surface features from seed
    this.rng = this.seededRng(seedNum)
    this.surfacePatches = this.generatePatches(8 + (seedNum % 6))
    this.cityLights = this.generateCityLights(20 + (seedNum % 20))
    this.clouds = this.generateClouds(5 + (seedNum % 4))
  }

  seededRng(seed) {
    let s = seed
    return () => {
      s = (s * 16807 + 0) % 2147483647
      return s / 2147483647
    }
  }

  generatePatches(count) {
    const patches = []
    for (let i = 0; i < count; i++) {
      patches.push({
        cx: this.rng() * 2 - 1,        // -1 to 1 relative to planet center
        cy: this.rng() * 2 - 1,
        rx: this.rng() * 0.3 + 0.08,
        ry: this.rng() * 0.2 + 0.06,
        rotation: this.rng() * Math.PI,
        type: this.rng() > 0.5 ? "land" : "water"
      })
    }
    return patches
  }

  generateCityLights(count) {
    const lights = []
    for (let i = 0; i < count; i++) {
      lights.push({
        cx: this.rng() * 2 - 1,
        cy: this.rng() * 2 - 1,
        size: this.rng() * 0.015 + 0.005,
        brightness: this.rng() * 0.5 + 0.5,
        flicker: this.rng() * 100
      })
    }
    return lights
  }

  generateClouds(count) {
    const clouds = []
    for (let i = 0; i < count; i++) {
      clouds.push({
        cx: this.rng() * 2 - 1,
        cy: this.rng() * 1.4 - 0.7,
        rx: this.rng() * 0.35 + 0.1,
        ry: this.rng() * 0.08 + 0.03,
        speed: (this.rng() - 0.5) * 0.0003,
        opacity: this.rng() * 0.25 + 0.1
      })
    }
    return clouds
  }

  // === Traffic ships ===

  initTrafficShips() {
    this.trafficShips = []
  }

  spawnTrafficShip() {
    const fromLeft = Math.random() > 0.5
    const y = Math.random() * this.canvas.height * 0.6 + this.canvas.height * 0.1
    this.trafficShips.push({
      x: fromLeft ? -20 : this.canvas.width + 20,
      y,
      vx: (fromLeft ? 1 : -1) * (Math.random() * 2 + 1.5),
      vy: (Math.random() - 0.5) * 0.3,
      size: Math.random() * 3 + 2,
      opacity: Math.random() * 0.4 + 0.2,
      trailLength: Math.random() * 15 + 8
    })
  }

  // === Controls ===

  pause() { this.paused = true }
  resume() { this.paused = false }

  setProgress(pct) {
    this.progress = Math.max(0, Math.min(pct, 100))
  }

  // === Loop ===

  animate() {
    if (this.stopped) return
    this.frameCount++

    if (!this.paused) {
      const diff = this.progress - this.displayProgress
      this.displayProgress += diff * 0.05
      this.updateStars()
      this.updateTrafficShips()
    }
    this.draw()
    requestAnimationFrame(() => this.animate())
  }

  updateStars() {
    const speedMult = 1 + this.displayProgress * 0.01
    for (let i = 0; i < this.stars.length; i++) {
      const star = this.stars[i]
      star.z += SPEED * star.speed * 0.01 * speedMult
      if (star.z > 1) this.stars[i] = this.makeStar(false)
    }
  }

  updateTrafficShips() {
    // Spawn ships more frequently as progress increases
    const spawnChance = this.displayProgress > 20 ? 0.005 + this.displayProgress * 0.0003 : 0
    if (Math.random() < spawnChance && this.trafficShips.length < 6) {
      this.spawnTrafficShip()
    }

    for (const ship of this.trafficShips) {
      ship.x += ship.vx
      ship.y += ship.vy
    }

    this.trafficShips = this.trafficShips.filter(
      s => s.x > -50 && s.x < this.canvas.width + 50
    )
  }

  // === Drawing ===

  draw() {
    const { ctx, canvas } = this
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    this.drawStars()
    this.drawTrafficShips()
    this.drawPlanet()
    this.drawShip()
    this.drawHud()
  }

  drawStars() {
    const { ctx, cx, cy } = this
    const maxDist = Math.max(cx, cy)

    for (const star of this.stars) {
      const z = star.z
      const sx = cx + star.x * z * maxDist * 4
      const sy = cy + star.y * z * maxDist * 4
      if (sx < -10 || sx > this.canvas.width + 10 || sy < -10 || sy > this.canvas.height + 10) continue

      const opacity = Math.min(z * 1.5, 1)
      const size = z * 2.5
      const prevZ = Math.max(z - 0.04, 0)
      const px = cx + star.x * prevZ * maxDist * 4
      const py = cy + star.y * prevZ * maxDist * 4

      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(sx, sy)
      ctx.strokeStyle = `rgba(${ACCENT}, ${opacity * 0.5})`
      ctx.lineWidth = size * 0.5
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(sx, sy, size, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`
      ctx.fill()
    }
  }

  drawTrafficShips() {
    const { ctx } = this
    for (const ship of this.trafficShips) {
      const dir = ship.vx > 0 ? 1 : -1

      // Engine trail
      ctx.beginPath()
      ctx.moveTo(ship.x - dir * ship.trailLength, ship.y)
      ctx.lineTo(ship.x, ship.y)
      const trailGrad = ctx.createLinearGradient(
        ship.x - dir * ship.trailLength, ship.y, ship.x, ship.y
      )
      trailGrad.addColorStop(0, "transparent")
      trailGrad.addColorStop(1, `rgba(${ACCENT}, ${ship.opacity * 0.6})`)
      ctx.strokeStyle = trailGrad
      ctx.lineWidth = ship.size * 0.4
      ctx.stroke()

      // Ship dot
      ctx.beginPath()
      ctx.arc(ship.x, ship.y, ship.size, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 255, 255, ${ship.opacity})`
      ctx.fill()
    }
  }

  // === Planet rendering ===

  getPlanetPosition() {
    const { cx, cy, displayProgress } = this
    if (displayProgress < 5) return null

    const t = (displayProgress - 5) / 95
    const eased = t * t * (3 - 2 * t)
    const minRadius = 2
    const maxRadius = Math.min(cx, cy) * 0.4
    const radius = minRadius + (maxRadius - minRadius) * eased
    const startY = cy * 0.25
    const endY = cy * 0.55
    const planetY = startY + (endY - startY) * eased

    return { x: cx, y: planetY, radius, eased, t }
  }

  drawPlanet() {
    const pos = this.getPlanetPosition()
    if (!pos) return

    const { ctx, palette } = this
    const { x: px, y: py, radius, eased } = pos

    // Atmospheric glow
    const glowSize = radius * (1.4 + eased * 0.4)
    const glow = ctx.createRadialGradient(px, py, radius * 0.8, px, py, glowSize)
    glow.addColorStop(0, palette.atmo)
    glow.addColorStop(0.6, palette.atmo.replace(/[\d.]+\)$/, `${eased * 0.08})`))
    glow.addColorStop(1, "transparent")
    ctx.beginPath()
    ctx.arc(px, py, glowSize, 0, Math.PI * 2)
    ctx.fillStyle = glow
    ctx.fill()

    // Planet body (clipped)
    ctx.save()
    ctx.beginPath()
    ctx.arc(px, py, radius, 0, Math.PI * 2)
    ctx.clip()

    // Base gradient
    const bodyGrad = ctx.createRadialGradient(
      px - radius * 0.3, py - radius * 0.3, radius * 0.1, px, py, radius
    )
    bodyGrad.addColorStop(0, palette.body)
    bodyGrad.addColorStop(1, palette.accent)
    ctx.fillStyle = bodyGrad
    ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2)

    // Surface bands
    ctx.globalAlpha = 0.12
    for (let i = 0; i < this.bandCount; i++) {
      const bandY = py - radius + (radius * 2 * (i + 0.5)) / this.bandCount
      const bandH = radius * 0.06
      ctx.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.2)"
      ctx.fillRect(px - radius, bandY, radius * 2, bandH)
    }
    ctx.globalAlpha = 1

    // Surface patches (oceans, land, ice, lava) — visible when radius > 25
    if (radius > 25) {
      this.drawSurfacePatches(px, py, radius)
    }

    // Storm spot
    if (radius > 20) {
      const spotX = px + Math.cos(this.spotAngle) * radius * 0.4
      const spotY = py + Math.sin(this.spotAngle) * radius * 0.3
      const spotR = radius * 0.12
      ctx.beginPath()
      ctx.ellipse(spotX, spotY, spotR, spotR * 0.6, 0.3, 0, Math.PI * 2)
      ctx.fillStyle = "rgba(255,255,255,0.15)"
      ctx.fill()
    }

    // Clouds — visible when radius > 30
    if (radius > 30) {
      this.drawClouds(px, py, radius)
    }

    // Terminator shadow
    const shadow = ctx.createLinearGradient(px - radius, py, px + radius, py)
    shadow.addColorStop(0, "transparent")
    shadow.addColorStop(0.55, "transparent")
    shadow.addColorStop(0.85, "rgba(0,0,0,0.5)")
    shadow.addColorStop(1, "rgba(0,0,0,0.75)")
    ctx.fillStyle = shadow
    ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2)

    // City lights on night side — visible when radius > 40
    if (radius > 40 && palette.hasCities) {
      this.drawCityLights(px, py, radius)
    }

    ctx.restore()

    // Ring system
    if (this.hasRing && radius > 15) {
      this.drawRing(px, py, radius)
    }

    // Atmosphere rim
    ctx.beginPath()
    ctx.arc(px, py, radius, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(255,255,255,${0.08 + eased * 0.12})`
    ctx.lineWidth = 1 + eased
    ctx.stroke()

    // Blue atmospheric scattering on limb
    if (radius > 30) {
      ctx.beginPath()
      ctx.arc(px, py, radius + 1, -0.8, 0.8)
      ctx.strokeStyle = `rgba(100,180,255,${0.06 + eased * 0.1})`
      ctx.lineWidth = 2 + eased * 2
      ctx.stroke()
    }
  }

  drawSurfacePatches(px, py, radius) {
    const { ctx, palette } = this

    for (const patch of this.surfacePatches) {
      const cx = px + patch.cx * radius * 0.6
      const cy = py + patch.cy * radius * 0.6
      const rx = patch.rx * radius
      const ry = patch.ry * radius

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(patch.rotation)
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)

      if (palette.hasOcean && patch.type === "water") {
        ctx.fillStyle = "rgba(30, 100, 200, 0.25)"
        // Water shimmer
        const shimmer = 0.15 + Math.sin(this.frameCount * 0.02 + patch.cx * 10) * 0.08
        ctx.globalAlpha = shimmer + 0.1
      } else if (palette.hasLava && patch.type === "water") {
        // Lava rivers
        ctx.fillStyle = "rgba(255, 80, 20, 0.35)"
        ctx.globalAlpha = 0.3 + Math.sin(this.frameCount * 0.03 + patch.cy * 8) * 0.15
      } else if (palette.hasIce && patch.type === "water") {
        // Ice caps / glaciers
        ctx.fillStyle = "rgba(220, 240, 255, 0.3)"
        ctx.globalAlpha = 0.25
      } else {
        // Land masses
        ctx.fillStyle = "rgba(0, 0, 0, 0.12)"
        ctx.globalAlpha = 0.15
      }

      ctx.fill()
      ctx.globalAlpha = 1
      ctx.restore()
    }
  }

  drawClouds(px, py, radius) {
    const { ctx } = this

    for (const cloud of this.clouds) {
      // Clouds drift slowly
      const drift = (this.frameCount * cloud.speed) % 2
      const cx = px + (cloud.cx + drift) * radius * 0.7
      const cy = py + cloud.cy * radius * 0.7
      const rx = cloud.rx * radius
      const ry = cloud.ry * radius

      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 255, 255, ${cloud.opacity})`
      ctx.fill()
    }
  }

  drawCityLights(px, py, radius) {
    const { ctx } = this

    for (const light of this.cityLights) {
      // Only show lights on the dark (right) side
      if (light.cx < 0.1) continue

      const lx = px + light.cx * radius * 0.7
      const ly = py + light.cy * radius * 0.7
      const size = light.size * radius

      // Flicker effect
      const flicker = 0.5 + Math.sin(this.frameCount * 0.05 + light.flicker) * 0.3
      const alpha = light.brightness * flicker

      // Light glow
      const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, size * 3)
      glow.addColorStop(0, `rgba(255, 220, 120, ${alpha * 0.7})`)
      glow.addColorStop(1, "transparent")
      ctx.beginPath()
      ctx.arc(lx, ly, size * 3, 0, Math.PI * 2)
      ctx.fillStyle = glow
      ctx.fill()

      // Light core
      ctx.beginPath()
      ctx.arc(lx, ly, size, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 240, 180, ${alpha})`
      ctx.fill()
    }
  }

  drawRing(px, py, radius) {
    const { ctx } = this
    const ringInner = radius * 1.3
    const ringOuter = radius * 1.8

    ctx.save()
    ctx.translate(px, py)
    ctx.scale(1, this.ringTilt)

    const ringGrad = ctx.createRadialGradient(0, 0, ringInner, 0, 0, ringOuter)
    ringGrad.addColorStop(0, "transparent")
    ringGrad.addColorStop(0.1, `${this.palette.body}44`)
    ringGrad.addColorStop(0.3, `${this.palette.body}66`)
    ringGrad.addColorStop(0.5, "rgba(255,255,255,0.15)")
    ringGrad.addColorStop(0.7, `${this.palette.body}44`)
    ringGrad.addColorStop(0.9, `${this.palette.body}22`)
    ringGrad.addColorStop(1, "transparent")

    ctx.beginPath()
    ctx.arc(0, 0, ringOuter, 0, Math.PI * 2)
    ctx.arc(0, 0, ringInner, 0, Math.PI * 2, true)
    ctx.fillStyle = ringGrad
    ctx.fill()

    ctx.restore()
  }

  // === Ship ===

  drawShip() {
    const { ctx, cx, canvas } = this
    const shipY = canvas.height - 80

    ctx.save()
    ctx.translate(cx, shipY)

    ctx.beginPath()
    ctx.moveTo(0, -12)
    ctx.lineTo(-8, 8)
    ctx.lineTo(-3, 5)
    ctx.lineTo(0, 10)
    ctx.lineTo(3, 5)
    ctx.lineTo(8, 8)
    ctx.closePath()
    ctx.fillStyle = `rgba(${ACCENT}, 0.7)`
    ctx.fill()
    ctx.strokeStyle = `rgba(${ACCENT}, 0.9)`
    ctx.lineWidth = 1
    ctx.stroke()

    // Engine glow
    const engineGlow = ctx.createRadialGradient(0, 12, 0, 0, 12, 15)
    engineGlow.addColorStop(0, `rgba(${ACCENT}, 0.4)`)
    engineGlow.addColorStop(1, "transparent")
    ctx.beginPath()
    ctx.arc(0, 12, 15, 0, Math.PI * 2)
    ctx.fillStyle = engineGlow
    ctx.fill()

    ctx.restore()
  }

  // === HUD ===

  drawHud() {
    const { ctx, canvas } = this
    const progress = this.displayProgress
    const w = canvas.width
    const h = canvas.height

    ctx.save()
    ctx.strokeStyle = `rgba(${ACCENT}, 0.2)`
    ctx.lineWidth = 1

    // Corner brackets
    ctx.beginPath()
    ctx.moveTo(20, 50); ctx.lineTo(20, 20); ctx.lineTo(50, 20)
    ctx.moveTo(w - 50, 20); ctx.lineTo(w - 20, 20); ctx.lineTo(w - 20, 50)
    ctx.moveTo(20, h - 50); ctx.lineTo(20, h - 20); ctx.lineTo(50, h - 20)
    ctx.moveTo(w - 50, h - 20); ctx.lineTo(w - 20, h - 20); ctx.lineTo(w - 20, h - 50)
    ctx.stroke()

    ctx.font = "11px monospace"
    ctx.fillStyle = `rgba(${ACCENT}, 0.4)`

    // Distance + Warp
    ctx.textAlign = "right"
    ctx.fillText(`DIST ${(100 - progress).toFixed(1)} LY`, w - 30, 45)
    ctx.textAlign = "left"
    ctx.fillText(`WARP ${(1 + progress * 0.08).toFixed(1)}`, 30, 45)

    // Sector
    ctx.fillText(`SECTOR ${this.seedValue.substring(0, 6).toUpperCase()}`, 30, h - 30)

    // Traffic count
    if (this.trafficShips.length > 0) {
      ctx.textAlign = "right"
      ctx.fillText(`CONTACTS ${this.trafficShips.length}`, w - 30, h - 30)
    }

    // Targeting crosshair
    const pos = this.getPlanetPosition()
    if (pos) {
      ctx.strokeStyle = `rgba(${ACCENT}, 0.15)`
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.moveTo(pos.x - 8, pos.y); ctx.lineTo(pos.x + 8, pos.y)
      ctx.moveTo(pos.x, pos.y - 8); ctx.lineTo(pos.x, pos.y + 8)
      ctx.stroke()
    }

    ctx.restore()
  }
}
