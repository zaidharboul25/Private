// Petals, hearts, stars and bursts on two canvases: one behind the scene, one in front.

const TAU = Math.PI * 2
const rand = (a, b) => a + Math.random() * (b - a)
const pick = (list) => list[(Math.random() * list.length) | 0]

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function sprite(size, draw) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.translate(size / 2, size / 2)
  g.scale(size / 100, size / 100)
  draw(g)
  return c
}

function heartPath(g, r) {
  g.beginPath()
  g.moveTo(0, r * 0.9)
  g.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.8, -r * 1.15, 0, -r * 0.42)
  g.bezierCurveTo(r * 0.8, -r * 1.15, r * 1.5, -r * 0.1, 0, r * 0.9)
  g.closePath()
}

let art
function sprites() {
  if (art) return art
  const petal = (dark, mid, light) =>
    sprite(96, (g) => {
      const fill = g.createLinearGradient(-20, 44, 20, -44)
      fill.addColorStop(0, dark)
      fill.addColorStop(0.5, mid)
      fill.addColorStop(1, light)
      g.fillStyle = fill
      g.beginPath()
      g.moveTo(0, 44)
      g.bezierCurveTo(-46, 22, -42, -34, -12, -42)
      g.bezierCurveTo(-5, -44, -2, -38, 2, -36)
      g.bezierCurveTo(8, -42, 14, -42, 20, -38)
      g.bezierCurveTo(44, -22, 40, 24, 0, 44)
      g.fill()
      g.strokeStyle = 'rgba(255,255,255,.22)'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(0, 38)
      g.quadraticCurveTo(-10, 0, 0, -28)
      g.stroke()
    })
  const heart = (from, to) =>
    sprite(96, (g) => {
      const fill = g.createRadialGradient(-14, -20, 4, 0, 0, 52)
      fill.addColorStop(0, from)
      fill.addColorStop(1, to)
      g.fillStyle = fill
      heartPath(g, 42)
      g.fill()
    })
  const glow = (rgb) =>
    sprite(64, (g) => {
      const fill = g.createRadialGradient(0, 0, 0, 0, 0, 50)
      fill.addColorStop(0, `rgba(255,255,255,1)`)
      fill.addColorStop(0.18, `rgba(${rgb},.9)`)
      fill.addColorStop(1, `rgba(${rgb},0)`)
      g.fillStyle = fill
      g.fillRect(-50, -50, 100, 100)
    })
  const blossom = sprite(96, (g) => {
    for (let i = 0; i < 5; i++) {
      g.rotate(TAU / 5)
      g.fillStyle = i % 2 ? '#ffc4d2' : '#ffd8df'
      g.beginPath()
      g.ellipse(0, -26, 17, 23, 0, 0, TAU)
      g.fill()
    }
    g.fillStyle = '#e0567c'
    g.beginPath()
    g.arc(0, 0, 9, 0, TAU)
    g.fill()
  })
  const spark = sprite(64, (g) => {
    g.fillStyle = '#fff1d6'
    g.beginPath()
    g.moveTo(0, -48)
    g.quadraticCurveTo(4, -4, 48, 0)
    g.quadraticCurveTo(4, 4, 0, 48)
    g.quadraticCurveTo(-4, 4, -48, 0)
    g.quadraticCurveTo(-4, -4, 0, -48)
    g.fill()
  })
  art = {
    red: [petal('#5e0519', '#b0122f', '#e8475f'), petal('#7d0a22', '#cf1f45', '#ff8296')],
    pink: [petal('#c04468', '#ee7f9c', '#ffd0da'), petal('#d9738d', '#f8b3c1', '#fff0f0')],
    heart: [heart('#ff9db2', '#cf1f45'), heart('#ffd9e0', '#ee7f9c'), heart('#ff6f8c', '#8d0f30')],
    glow: [glow('255,214,150'), glow('255,160,185')],
    blossom: [blossom],
    spark: [spark],
  }
  art.petal = [...art.red, ...art.pink]
  return art
}

class Layer {
  constructor(canvas) {
    this.canvas = canvas
    this.g = canvas.getContext('2d')
    this.ambient = []
    this.stars = []
    this.live = []
    this.shapes = []
    this.mood = {}
    this.wind = 0
    this.calm = reducedMotion()
    this.resize = this.resize.bind(this)
    this.tick = this.tick.bind(this)
    this.resize()
    window.addEventListener('resize', this.resize)
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.w = window.innerWidth
    this.h = window.innerHeight
    this.canvas.width = this.w * this.dpr
    this.canvas.height = this.h * this.dpr
    this.density = Math.min(1.25, Math.max(0.5, (this.w * this.h) / 1_000_000)) * (this.calm ? 0.3 : 1)
    this.fill()
    this.wake()
  }

  setMood(mood) {
    this.mood = mood
    this.fill()
    this.wake()
  }

  fill() {
    const want = { petal: 0, heart: 0, glow: 0, ...this.mood }
    for (const kind of ['petal', 'heart', 'glow']) {
      const goal = Math.round(want[kind] * this.density)
      const have = this.ambient.filter((p) => p.kind === kind && !p.leaving)
      have.slice(goal).forEach((p) => (p.leaving = true))
      for (let i = have.length; i < goal; i++) this.ambient.push(this.born(kind))
    }
    const stars = Math.round((this.mood.stars || 0) * Math.max(0.5, this.density))
    this.stars = Array.from({ length: stars }, () => ({
      x: rand(0, this.w), y: rand(0, this.h * 0.85), s: rand(3, 11), t: rand(0, TAU), v: rand(0.6, 2),
    }))
  }

  born(kind) {
    const S = sprites()
    const p = { kind, x: rand(0, this.w), t: rand(0, TAU), rot: rand(0, TAU) }
    if (kind === 'petal') {
      const z = rand(0.45, 1)
      Object.assign(p, { img: pick(S[this.mood.tint || 'petal']), y: rand(-this.h, this.h * 0.4), size: z * 26, vy: z * rand(34, 62), sway: rand(14, 40), spin: rand(-1, 1), flip: rand(0.6, 1.8), alpha: 0.35 + z * 0.6 })
    } else if (kind === 'heart') {
      Object.assign(p, { img: pick(S.heart), y: rand(this.h * 0.5, this.h * 1.8), size: rand(9, 24), vy: -rand(14, 34), sway: rand(8, 22), spin: 0, alpha: rand(0.25, 0.6) })
    } else {
      Object.assign(p, { img: pick(S.glow), y: rand(0, this.h), size: rand(5, 16), vy: -rand(3, 12), sway: rand(6, 18), spin: 0, alpha: rand(0.4, 0.95) })
    }
    return p
  }

  wake() {
    if (this.raf) return
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.tick)
  }

  tick(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    const { g, dpr, w, h } = this
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalAlpha = 1
    g.clearRect(0, 0, this.canvas.width, this.canvas.height)
    this.wind *= 1 - dt * 1.1

    const spark = sprites().spark[0]
    for (const s of this.stars) {
      s.t += dt * s.v
      const size = s.s * (0.6 + 0.4 * Math.sin(s.t))
      g.setTransform(dpr, 0, 0, dpr, s.x * dpr, s.y * dpr)
      g.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(s.t))
      g.drawImage(spark, -size / 2, -size / 2, size, size)
    }

    this.ambient = this.ambient.filter((p) => {
      p.t += dt
      p.y += p.vy * dt
      p.x += (Math.sin(p.t * 0.9) * p.sway + this.wind * (p.kind === 'petal' ? 1 : 0.3)) * dt
      p.rot += p.spin * dt
      const gone = p.vy > 0 ? p.y > h + 40 : p.y < -40
      if (gone || (p.leaving && p.kind === 'glow')) {
        if (p.leaving) return false
        p.y = p.vy > 0 ? -40 : h + 40
        p.x = rand(0, w)
      }
      if (p.x > w + 40) p.x = -40
      if (p.x < -40) p.x = w + 40
      if (p.y < -40 || p.y > h + 40) return true
      const twinkle = p.kind === 'glow' ? 0.5 + 0.5 * Math.sin(p.t * 1.7) : 1
      this.draw(p, p.size, p.alpha * twinkle, p.flip ? Math.cos(p.t * p.flip) : 1)
      return true
    })

    this.live = this.live.filter((p) => {
      p.wait -= dt
      if (p.wait > 0) return true
      p.age += dt
      if (p.age > p.life) return false
      if (p.orbit) {
        p.angle += p.speed * dt
        p.radius += p.grow * dt
        p.x = p.cx + Math.cos(p.angle) * p.radius
        p.y = p.cy + Math.sin(p.angle) * p.radius * p.squash
      } else {
        p.vx *= 1 - p.drag * dt
        p.vy = p.vy * (1 - p.drag * dt) + p.pull * dt
        p.x += (p.vx + Math.sin(p.age * 3 + p.rot) * p.sway) * dt
        p.y += p.vy * dt
      }
      p.rot += p.spin * dt
      const k = p.age / p.life
      const alpha = Math.min(1, p.age * 8) * (k > 0.65 ? (1 - k) / 0.35 : 1)
      this.draw(p, p.size, alpha, p.flip ? Math.cos(p.age * p.flip + p.rot) : 1)
      return true
    })

    this.shapes = this.shapes.filter((s) => {
      s.wait -= dt
      if (s.wait > 0) return true
      s.age += dt
      const k = s.age / s.life
      if (k >= 1) return false
      g.setTransform(dpr, 0, 0, dpr, s.x * dpr, s.y * dpr)
      s.draw(g, k)
      return true
    })

    const busy = this.ambient.length || this.stars.length || this.live.length || this.shapes.length
    this.raf = busy ? requestAnimationFrame(this.tick) : null
  }

  draw(p, size, alpha, flip) {
    const { g, dpr } = this
    const c = Math.cos(p.rot) * dpr
    const s = Math.sin(p.rot) * dpr
    g.globalAlpha = Math.max(0, Math.min(1, alpha))
    g.setTransform(c * flip, s * flip, -s, c, p.x * dpr, p.y * dpr)
    g.drawImage(p.img, -size / 2, -size / 2, size, size)
  }

  add(n, make) {
    const S = sprites()
    const total = this.calm ? Math.ceil(n / 5) : n
    for (let i = 0; i < total; i++)
      this.live.push({ vx: 0, vy: 0, drag: 0.8, pull: 0, sway: 0, spin: 0, rot: 0, size: 14, life: 1.6, age: 0, wait: 0, ...make(i / total, S) })
    if (this.live.length > 700) this.live.splice(0, this.live.length - 700)
    this.wake()
  }

  shape(s) {
    this.shapes.push({ age: 0, wait: 0, ...s })
    this.wake()
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.resize)
  }
}

const spray = (x, y, lo, hi, a = rand(0, TAU)) => {
  const v = rand(lo, hi)
  return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }
}

// What each rose does when it opens. `f` is the front layer.
const EFFECTS = {
  sunrise(f, x, y) {
    f.shape({
      x, y, life: 1.9,
      draw(g, k) {
        g.globalAlpha = Math.sin(k * Math.PI) * 0.75
        g.rotate(k * 0.7)
        for (let i = 0; i < 14; i++) {
          g.rotate(TAU / 14)
          const reach = 46 + 90 * Math.min(1, k * 2) * (i % 2 ? 0.7 : 1)
          const ray = g.createLinearGradient(0, -30, 0, -reach)
          ray.addColorStop(0, 'rgba(255,214,140,.95)')
          ray.addColorStop(1, 'rgba(255,160,140,0)')
          g.fillStyle = ray
          g.beginPath()
          g.moveTo(-3, -30)
          g.lineTo(0, -reach)
          g.lineTo(3, -30)
          g.fill()
        }
      },
    })
    f.add(14, (_, S) => ({ ...spray(x, y, 30, 110), img: S.glow[0], size: rand(10, 22), life: 1.8 }))
  },
  sparkle(f, x, y) {
    f.add(36, (_, S) => ({ ...spray(x, y, 40, 260), img: S.spark[0], size: rand(6, 20), drag: 2.4, spin: rand(-4, 4), life: rand(0.8, 1.8) }))
  },
  ripple(f, x, y) {
    for (let i = 0; i < 4; i++)
      f.shape({
        x, y, life: 1.6, wait: i * 0.22,
        draw(g, k) {
          g.globalAlpha = (1 - k) * 0.85
          g.strokeStyle = i % 2 ? '#ffd7de' : '#ff8ba3'
          g.lineWidth = 3 * (1 - k) + 0.5
          g.beginPath()
          g.ellipse(0, 0, 30 + k * 110, 30 + k * 110, 0, 0, TAU)
          g.stroke()
        },
      })
  },
  petals(f, x, y) {
    f.add(30, (_, S) => ({ ...spray(x, y, 60, 240), img: pick(S.pink), size: rand(14, 28), drag: 1.8, pull: 110, sway: 24, spin: rand(-3, 3), flip: rand(2, 5), life: rand(1.8, 3) }))
  },
  twoHearts(f, x, y) {
    f.add(2, (k, S) => ({ orbit: true, cx: x, cy: y, angle: Math.round(k * 2) * Math.PI, speed: 5, radius: 62, grow: -8, squash: 0.45, img: S.heart[k ? 1 : 0], size: 30, life: 2.8 }))
    f.add(18, (_, S) => ({ x: x + rand(-40, 40), y, vy: -rand(40, 110), sway: 20, img: pick(S.heart), size: rand(8, 15), wait: rand(0.6, 1.8), life: 1.6 }))
  },
  wish(f, x, y) {
    const [sx, sy] = [f.w * 0.05, f.h * 0.06]
    const ex = f.w * 0.95
    const ey = f.h * 0.3
    f.shape({
      x: 0, y: 0, life: 1.4,
      draw(g, k) {
        const px = sx + (ex - sx) * k
        const py = sy + (ey - sy) * k * k
        const tail = g.createLinearGradient(px, py, px - 200, py - 60)
        tail.addColorStop(0, 'rgba(255,246,220,1)')
        tail.addColorStop(1, 'rgba(255,190,200,0)')
        g.globalAlpha = Math.sin(k * Math.PI)
        g.strokeStyle = tail
        g.lineWidth = 3.5
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(px, py)
        g.lineTo(px - 200, py - 60)
        g.stroke()
      },
    })
    f.add(34, (k, S) => ({ x: sx + (ex - sx) * k, y: sy + (ey - sy) * k * k, vx: rand(-20, 20), vy: rand(5, 50), img: S.spark[0], size: rand(5, 14), wait: k * 1.3, life: rand(0.8, 1.6) }))
    f.add(8, (_, S) => ({ x: x + rand(-30, 30), y, vy: -rand(50, 120), img: S.glow[0], size: 14, life: 1.6 }))
  },
  joy(f, x, y) {
    f.add(34, (_, S) => ({ ...spray(x, y, 160, 380, rand(-2.5, -0.6)), img: pick([...S.blossom, ...S.heart, ...S.pink]), size: rand(12, 24), drag: 0.9, pull: 420, spin: rand(-6, 6), life: rand(1.4, 2.2) }))
  },
  fireflies(f, x, y) {
    f.add(26, (_, S) => ({ x: x + rand(-14, 14), y: y + rand(-14, 14), vx: rand(-34, 34), vy: rand(-46, 10), drag: 0.2, sway: 50, img: S.glow[0], size: rand(5, 14), wait: rand(0, 0.9), life: rand(2, 3.4) }))
  },
  clock(f, x, y) {
    f.add(12, (k, S) => ({ x: x + Math.sin(k * TAU) * 66, y: y - Math.cos(k * TAU) * 66, rot: k * TAU, img: S.red[1], size: 24, drag: 0, wait: k * 1.1, life: 2.6 - k * 1.1 }))
    f.add(12, (k, S) => ({ x: x + Math.sin(k * TAU) * 66, y: y - Math.cos(k * TAU) * 66, img: S.glow[0], size: 34, wait: k * 1.1, life: 0.7 }))
  },
  heartbeat(f, x, y) {
    for (let i = 0; i < 4; i++)
      f.shape({
        x, y, life: 1.3, wait: [0, 0.22, 0.9, 1.12][i],
        draw(g, k) {
          g.globalAlpha = (1 - k) * 0.9
          g.strokeStyle = '#ff7d97'
          g.lineWidth = 5 * (1 - k) + 1
          heartPath(g, 40 + k * 90)
          g.stroke()
        },
      })
  },
  orbit(f, x, y) {
    f.add(20, (k, S) => ({ orbit: true, cx: x, cy: y, angle: k * TAU, speed: 2.6, radius: 58 + (Math.round(k * 20) % 2) * 20, grow: 5, squash: 0.36, img: pick([...S.pink, ...S.glow]), size: rand(9, 18), spin: 2, life: 3 }))
  },
  rain(f) {
    f.add(130, (_, S) => ({ x: rand(0, f.w), y: rand(-120, -20), vy: rand(120, 260), drag: 0.1, sway: 40, img: pick(S.petal), size: rand(14, 30), spin: rand(-2, 2), flip: rand(1, 4), wait: rand(0, 1.8), life: rand(4, 6) }))
  },
}

let back = null
let front = null
let mood = {}

export const fx = {
  mount(backCanvas, frontCanvas) {
    back = new Layer(backCanvas)
    front = new Layer(frontCanvas)
    back.setMood(mood)
    return () => {
      back.destroy()
      front.destroy()
      back = front = null
    }
  },
  setMood(next) {
    mood = next
    back?.setMood(next)
  },
  play: (name, x, y) => front && EFFECTS[name](front, x, y),
  /** Plays an effect from the middle of an element. */
  playOn(name, el) {
    const r = el.getBoundingClientRect()
    fx.play(name, r.left + r.width / 2, r.top + r.height / 2)
  },
  /** A gust of petals that sweeps the screen between levels. */
  gust() {
    if (!front) return
    back.wind = 420
    front.add(70, (_, S) => ({ x: rand(-260, -20), y: rand(-60, front.h), vx: rand(500, 1050), vy: rand(-60, 90), drag: 0.15, sway: 60, img: pick(S.petal), size: rand(16, 40), spin: rand(-5, 5), flip: rand(2, 6), wait: rand(0, 0.5), life: rand(1.6, 2.6) }))
  },
  /** Fireworks of hearts and flowers for the last answer. */
  celebrate() {
    if (!front) return
    const { w, h } = front
    for (let b = 0; b < 7; b++) {
      const [x, y, wait] = [rand(w * 0.12, w * 0.88), rand(h * 0.12, h * 0.55), b * 0.4]
      front.add(44, (k, S) => ({ ...spray(x, y, 180, 330, k * TAU), img: pick(b % 2 ? S.heart : [...S.blossom, ...S.red]), size: rand(12, 26), drag: 1.7, pull: 70, spin: rand(-3, 3), wait, life: rand(1.6, 2.6) }))
      front.add(12, (_, S) => ({ ...spray(x, y, 40, 380), img: S.spark[0], size: rand(8, 18), drag: 2, wait, life: 1.4 }))
    }
    EFFECTS.rain(front)
  },
}
