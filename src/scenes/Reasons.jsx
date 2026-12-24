import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import LevelTitle from '../components/LevelTitle.jsx'
import LoveButton from '../components/LoveButton.jsx'
import { REASONS } from '../data/story.js'
import { fx } from '../lib/fx.js'
import { music } from '../lib/music.js'

const curve = (t) => [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]

// Where each button sits along the outline (0 to 1). The dip and the tip are
// left clear, so neighbours never overlap and the words have room.
const STOPS = [0.075, 0.175, 0.275, 0.365, 0.443, 0.557, 0.635, 0.725, 0.825, 0.925]

// Sample the heart curve and look up those points.
const { line, spots } = (() => {
  const pts = Array.from({ length: 401 }, (_, i) => curve((i / 400) * Math.PI * 2)).map(([x, y]) => [50 + x * 2.65, 45 + y * 2.65])
  const at = [0]
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const total = at[at.length - 1]
  return {
    line: `M${pts.map((p) => p.map((n) => n.toFixed(2)).join(',')).join('L')}Z`,
    spots: REASONS.map((_, i) => pts[at.findIndex((d) => d >= STOPS[i] * total)]),
  }
})()

const SMALL_HEART = 'M50 92 C-28 40 12 -14 50 20 C88 -14 128 40 50 92Z'

// Three entrances, taken in turn, so no two reasons in a row arrive alike.
const ENTRANCES = [
  { initial: { opacity: 0, scale: 0.6, filter: 'blur(10px)' }, animate: { opacity: 1, scale: 1, filter: 'blur(0px)' } },
  { initial: { opacity: 0, y: 40, rotate: -6 }, animate: { opacity: 1, y: 0, rotate: 0 } },
  { initial: { opacity: 0, rotateY: 90 }, animate: { opacity: 1, rotateY: 0 } },
]

export default function Reasons({ onNext, finished }) {
  const [seen, setSeen] = useState(() => new Set())
  const [current, setCurrent] = useState(null)
  const all = seen.size === REASONS.length

  const pick = (i, e) => {
    const nowSeen = new Set(seen).add(i)
    setCurrent(i)
    setSeen(nowSeen)
    music.chime(i)
    fx.playOn(i % 2 ? 'sparkle' : 'heartbeat', e.currentTarget)
    if (nowSeen.size === REASONS.length && !all) music.flourish()
  }

  return (
    <>
      <LevelTitle title="10 Reasons Why I Love You">There are thousands more. These ten make a heart.</LevelTitle>
      <div className="flex w-full flex-1 items-center justify-center py-4">
        <div className="relative aspect-square w-[min(94vw,62dvh,600px)] min-w-[320px]">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <defs>
              <radialGradient id="velvet" cx=".4" cy=".3" r=".8"><stop offset="0" stopColor="#ee4a66" /><stop offset="1" stopColor="#7a1233" /></radialGradient>
            </defs>
            <motion.path d={line} fill="url(#velvet)" initial={false} animate={{ opacity: all ? 1 : 0 }} transition={{ duration: 1.4 }} />
            <path d={line} fill="#fff" fillOpacity={all ? 0 : 0.34} stroke="#fff" strokeWidth=".5" strokeDasharray="1.4 1.4" />
            <motion.path d={line} fill="none" stroke="#cf1f45" strokeWidth="1.1" strokeLinecap="round" initial={false} animate={{ pathLength: seen.size / REASONS.length }} transition={{ duration: 0.9 }} />
          </svg>

          <div className={`absolute inset-x-[21%] top-[29%] flex h-[34%] items-center justify-center text-center transition-colors duration-1000 [perspective:800px] ${all ? 'text-cream' : 'text-wine'}`} aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={current ?? 'hint'} {...(current === null ? {} : ENTRANCES[current % 3])} exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }} transition={{ type: 'spring', stiffness: 120, damping: 15 }}>
                {current === null ? (
                  <p className="text-xl">Tap a heart to hear why</p>
                ) : (
                  <>
                    <p className="font-display text-[1.35rem] leading-tight sm:text-[1.65rem]">{REASONS[current][0]}</p>
                    <p className="mx-auto mt-2 max-w-[11.5rem] text-[1.05rem] leading-snug italic sm:max-w-[13rem] sm:text-lg">{REASONS[current][1]}</p>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {spots.map(([x, y], i) => {
            const on = seen.has(i)
            return (
              <motion.button
                key={i}
                type="button"
                onClick={(e) => pick(i, e)}
                aria-label={on ? `Reason ${i + 1}: ${REASONS[i][0]}` : `Reveal reason ${i + 1}`}
                className="absolute -mt-[7.5%] -ml-[7.5%] aspect-square w-[15%] min-w-12"
                style={{ left: `${x}%`, top: `${y}%` }}
                initial={{ scale: 0 }}
                animate={{ scale: current === i ? 1.22 : 1 }}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.88 }}
                transition={{ type: 'spring', stiffness: 220, damping: 13, delay: seen.size ? 0 : 0.3 + i * 0.07 }}
              >
                <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible drop-shadow-[0_5px_8px_rgb(122_18_51/.4)]" aria-hidden>
                  <path d={SMALL_HEART} fill={on ? '#cf1f45' : '#fffaf6'} stroke={on ? '#ffd0da' : '#cf1f45'} strokeWidth="3.5" className="transition-[fill] duration-500" />
                  <text x="50" y="58" textAnchor="middle" fontSize="33" fill={on ? '#fff' : '#7a1233'} fontFamily="Bodoni Moda" fontWeight="600">{i + 1}</text>
                </svg>
              </motion.button>
            )
          })}
        </div>
      </div>
      <div className="flex min-h-13 items-center justify-center">
        {all || finished ? (
          <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: finished ? 0 : 1.4, type: 'spring' }}>
            <LoveButton onClick={onNext}>I wrote you something</LoveButton>
          </motion.div>
        ) : (
          <p className="glass-light rounded-full px-5 py-2">{seen.size} of {REASONS.length} reasons</p>
        )}
      </div>
    </>
  )
}
