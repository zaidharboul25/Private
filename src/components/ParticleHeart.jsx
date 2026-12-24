import { useEffect, useRef } from 'react'
import { reducedMotion } from '../lib/fx.js'

/** Hundreds of lights that fly together into one beating heart. */
export default function ParticleHeart({ className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const g = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const calm = reducedMotion()

    const dots = ['255,120,150', '255,190,200', '226,40,80'].map((rgb) => {
      const c = document.createElement('canvas')
      c.width = c.height = 32
      const d = c.getContext('2d')
      const f = d.createRadialGradient(16, 16, 0, 16, 16, 16)
      f.addColorStop(0, 'rgba(255,240,240,1)')
      f.addColorStop(0.25, `rgba(${rgb},.9)`)
      f.addColorStop(1, `rgba(${rgb},0)`)
      d.fillStyle = f
      d.fillRect(0, 0, 32, 32)
      return c
    })
    const parts = Array.from({ length: 820 }, (_, i) => {
      // the curve slows down at its dip and tip, so thin those out to keep it even
      let t
      do t = Math.random() * Math.PI * 2
      while (Math.random() > Math.abs(Math.sin(t)) + 0.12)
      // most lights gather near the edge, leaving the middle calm for her name
      const k = 1 - Math.random() ** 2.6 * 0.42
      const a = Math.random() * Math.PI * 2
      const far = 1.2 + Math.random()
      return {
        tx: (16 * Math.sin(t) ** 3 * k) / 17,
        ty: (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k) / 17,
        sx: Math.cos(a) * far, sy: Math.sin(a) * far,
        size: 3 + Math.random() * 7, delay: Math.random() * 1.1, seed: Math.random() * 6, dot: dots[i % 3],
      }
    })

    const fit = () => {
      canvas.width = canvas.clientWidth * dpr
      canvas.height = canvas.clientHeight * dpr
    }
    fit()
    window.addEventListener('resize', fit)

    let raf
    const born = performance.now()
    const tick = (now) => {
      const time = calm ? 10 : (now - born) / 1000
      const half = canvas.width / 2
      g.clearRect(0, 0, canvas.width, canvas.height)
      g.globalCompositeOperation = 'lighter'
      const b = (time % 1.5) / 1.5
      const beat = calm ? 1 : 1 + 0.07 * Math.exp(-(((b - 0.12) / 0.06) ** 2)) + 0.045 * Math.exp(-(((b - 0.32) / 0.07) ** 2))
      for (const p of parts) {
        const k = Math.min(1, Math.max(0, (time - p.delay) / 1.8))
        const e = 1 - (1 - k) ** 4
        const drift = calm ? 0 : Math.sin(time * 1.4 + p.seed) * 0.012
        const x = half + (p.sx + (p.tx * beat - p.sx) * e + drift) * half * 0.88
        const y = half * 0.96 + (p.sy + (p.ty * beat - p.sy) * e + drift) * half * 0.88
        const s = p.size * dpr * (0.8 + 0.3 * Math.sin(time * 2 + p.seed))
        g.globalAlpha = k * 0.85
        g.drawImage(p.dot, x - s, y - s, s * 2, s * 2)
      }
      if (!calm) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', fit)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className={className} />
}
