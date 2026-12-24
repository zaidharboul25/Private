import { useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'framer-motion'
import Bloom from '../components/Bloom.jsx'
import LevelTitle from '../components/LevelTitle.jsx'
import LoveButton from '../components/LoveButton.jsx'
import RevealText from '../components/RevealText.jsx'
import { ROSES } from '../data/story.js'
import { bud } from '../lib/flowers.js'
import { fx } from '../lib/fx.js'
import { music } from '../lib/music.js'

// How the flower itself moves, matched to the effect around it.
const MOVES = {
  sunrise: [{ y: [40, -10, 0], scale: [0.7, 1.15, 1] }, { duration: 1.4 }],
  sparkle: [{ rotate: [0, 360], scale: [1, 1.25, 1] }, { duration: 1 }],
  ripple: [{ scale: [1, 0.8, 1.12, 0.95, 1] }, { duration: 1.3 }],
  petals: [{ rotate: [0, -14, 12, -8, 5, 0] }, { duration: 1 }],
  twoHearts: [{ x: [0, -14, 14, -8, 8, 0], y: [0, -10, 0, -8, 0, 0] }, { duration: 1.8 }],
  wish: [{ y: [0, -34, -34, 0], rotate: [0, 8, -8, 0] }, { duration: 1.8 }],
  joy: [{ y: [0, -44, 0, -22, 0, -8, 0], scaleY: [1, 1.1, 0.82, 1.05, 0.92, 1, 1] }, { duration: 1.3 }],
  fireflies: [{ scale: [1, 0.35, 0.35, 1.1, 1] }, { duration: 2 }],
  clock: [{ rotate: [0, 90, 90, 180, 180, 270, 270, 360] }, { duration: 1.8 }],
  heartbeat: [{ scale: [1, 1.28, 1, 1.28, 1, 1, 1.28, 1, 1.28, 1] }, { duration: 1.6 }],
  orbit: [{ rotateY: [0, 360, 720] }, { duration: 2 }],
  rain: [{ scale: [1, 1.5, 1.4, 1], rotate: [0, 20, -10, 0], y: [0, -14, -14, 0] }, { duration: 2 }],
}

function Plant({ index, data, opened, selected, onPick }) {
  const [flower, animate] = useAnimate()
  const still = useReducedMotion()
  const lean = index % 2 ? 1 : -1

  const pick = () => {
    onPick(index)
    music.chime(index)
    fx.playOn(data.effect, flower.current)
    if (!still) animate(flower.current, MOVES[data.effect][0], { ease: 'easeInOut', ...MOVES[data.effect][1] })
  }

  return (
    <motion.li
      className={index % 2 ? 'translate-y-3 md:translate-y-7' : ''}
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 + index * 0.06, type: 'spring', stiffness: 90, damping: 14 }}
    >
      <button
        type="button"
        onClick={pick}
        aria-label={opened ? `Rose ${index + 1}: ${data.message}` : `Wake rose ${index + 1}`}
        className="group relative mx-auto block h-[clamp(96px,12.8dvh,130px)] w-full max-w-40 rounded-3xl md:h-[clamp(140px,22dvh,215px)]"
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[62%] w-full" aria-hidden>
          <path d={`M50 0 Q${50 + lean * 9} 50 50 100`} fill="none" stroke="#3c6a4b" strokeWidth="3.4" vectorEffect="non-scaling-stroke" />
          <path d={`M${50 + lean * 4} 62 q${lean * 10} -26 ${lean * 32} -24 q${lean * -5} 26 ${lean * -32} 24Z`} fill="#4b7a58" />
          <path d={`M${50 + lean * 3} 84 q${lean * -12} -22 ${lean * -33} -17 q${lean * 7} 22 ${lean * 33} 17Z`} fill="#37604a" />
        </svg>
        <span ref={flower} className={`absolute inset-x-0 top-0 mx-auto block aspect-square h-[70%] ${selected ? 'drop-shadow-[0_0_18px_rgb(255_214_170/.9)]' : ''}`}>
          {opened ? (
            <Bloom variety={data.variety} seed={index + 2} className="h-full w-full" />
          ) : (
            <span className="block h-full w-full origin-bottom animate-sway transition-transform" style={{ animationDelay: `${-index * 0.7}s` }}>
              <img src={bud(data.variety)} alt="" className="mx-auto h-full drop-shadow-md transition-transform duration-300 group-hover:scale-110" />
            </span>
          )}
        </span>
      </button>
    </motion.li>
  )
}

export default function Garden({ onNext, finished }) {
  const [opened, setOpened] = useState(() => new Set())
  const [current, setCurrent] = useState(null)
  const taps = useRef(0)
  const all = opened.size === ROSES.length

  const pick = (i) => {
    taps.current++
    setCurrent(i)
    setOpened((s) => new Set(s).add(i))
  }

  return (
    <>
      <LevelTitle title="The Garden of Love" />
      <div className="glass-dark mt-3 flex min-h-23 w-full max-w-xl items-center justify-center rounded-3xl px-5 py-3 text-center sm:mt-4" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p
            key={current === null ? 'hint' : `${current}-${taps.current}`}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }}
            className={current === null ? '' : 'text-[1.4rem] leading-snug italic sm:text-2xl'}
          >
            <RevealText text={current === null ? 'Twelve roses are sleeping here, and each one is keeping a secret for you. Tap to wake them.' : ROSES[current].message} step={0.05} />
          </motion.p>
        </AnimatePresence>
      </div>
      <ul className="mt-4 grid w-full max-w-5xl flex-1 grid-cols-3 content-center gap-x-2 gap-y-2 md:grid-cols-6 md:gap-y-4">
        {ROSES.map((data, i) => (
          <Plant key={i} index={i} data={data} opened={opened.has(i)} selected={current === i} onPick={pick} />
        ))}
      </ul>
      <div className="mt-6 flex min-h-13 items-center justify-center md:mt-10">
        {all || finished ? (
          <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: finished ? 0 : 1.6, type: 'spring' }}>
            <LoveButton onClick={onNext}>{all ? 'Your garden is in full bloom. Go on' : 'Go on'}</LoveButton>
          </motion.div>
        ) : (
          <p className="rounded-full bg-night/45 px-5 py-2 text-cream">
            {opened.size} of {ROSES.length} roses awake
          </p>
        )}
      </div>
    </>
  )
}
