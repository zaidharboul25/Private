import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import LoveButton from '../components/LoveButton.jsx'
import RevealText from '../components/RevealText.jsx'
import { INTRO } from '../data/story.js'
import { music } from '../lib/music.js'
import { fx } from '../lib/fx.js'
import { rose } from '../lib/flowers.js'

const RING = [
  ['crimson', 2, '-8%', '78%', 27], ['blush', 7, '12%', '92%', 20], ['scarlet', 5, '80%', '76%', 28],
  ['pink', 4, '68%', '93%', 20], ['burgundy', 8, '-9%', '-14%', 22], ['cream', 3, '88%', '-12%', 19],
]

function Envelope({ opening, onOpen }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      disabled={opening}
      aria-label="Open the envelope"
      className="relative block aspect-[3/2] w-[min(74vw,370px)] [perspective:1100px]"
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1, y: opening ? 60 : [0, -9, 0] }}
      transition={opening ? { duration: 0.8 } : { opacity: { duration: 1, delay: 1.4 }, scale: { duration: 1, delay: 1.4 }, y: { duration: 4, delay: 1.4, repeat: Infinity, ease: 'easeInOut' } }}
      exit={{ opacity: 0, y: 190, scale: 0.8, transition: { duration: 0.6 } }}
      whileHover={opening ? undefined : { scale: 1.03 }}
    >
      <span className="absolute inset-0 rounded-lg bg-[#d9a9a0] shadow-[0_40px_70px_-20px_rgb(0_0_0/.75)]" />
      <motion.span
        className="absolute inset-x-[6%] top-[6%] z-[1] flex h-[88%] items-start justify-center rounded bg-cream pt-[9%] font-script text-3xl text-burgundy shadow-md sm:text-4xl"
        animate={{ y: opening ? '-72%' : 0 }}
        transition={{ duration: 1, delay: 0.75, ease: [0.3, 0.8, 0.3, 1] }}
      >
        For Nahla
      </motion.span>
      <svg viewBox="0 0 300 200" className="absolute inset-0 z-[2] h-full w-full" aria-hidden>
        <path d="M0 8 Q0 2 5 6 L150 112 L295 6 Q300 2 300 8 V192 Q300 200 292 200 H8 Q0 200 0 192Z" fill="#fbe6dd" />
        <path d="M3 197 L132 98 Q150 86 168 98 L297 197 Q296 200 292 200 H8 Q4 200 3 197Z" fill="#fff4ea" stroke="#e9c3b8" />
      </svg>
      <motion.span
        className="absolute inset-x-0 top-0 h-[62%] origin-top"
        initial={false}
        animate={{ rotateX: opening ? 180 : 0, zIndex: opening ? 0 : 5 }}
        transition={{ rotateX: { duration: 0.75, ease: 'easeInOut' }, zIndex: { delay: 0.35, duration: 0 } }}
        style={{ zIndex: 5 }}
      >
        <svg viewBox="0 0 300 124" className="h-full w-full overflow-visible drop-shadow-md" aria-hidden>
          <path d="M6 0 H294 Q302 2 296 8 L166 112 Q150 125 134 112 L4 8 Q-2 2 6 0Z" fill="#f8dcd3" stroke="#e3b5ab" />
        </svg>
      </motion.span>
      {RING.map(([variety, seed, left, top, size], i) => (
        <motion.img
          key={variety}
          src={rose(variety, seed)}
          alt=""
          className="absolute z-[6] drop-shadow-lg"
          style={{ left, top, width: `${size}%` }}
          initial={{ scale: 0, rotate: -120 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 1.9 + i * 0.13, type: 'spring', stiffness: 90, damping: 12 }}
        />
      ))}
      <motion.span
        className="absolute top-[52%] left-1/2 z-[7] -mt-8 -ml-8 h-16 w-16"
        animate={opening ? { scale: [1, 1.35, 0], rotate: 25 } : {}}
        transition={{ duration: 0.45 }}
      >
        <span className="flex h-full w-full animate-breathe items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#ee4a66,#a80f2f_60%,#6b0518)] shadow-[0_6px_16px_rgb(74_3_22/.6),inset_0_0_0_5px_rgb(255_255_255/.1)]">
          <Heart size={28} className="fill-blush text-blush" />
        </span>
      </motion.span>
    </motion.button>
  )
}

export default function Intro({ onNext }) {
  const [phase, setPhase] = useState('sealed') // sealed, opening, reading

  useEffect(() => {
    if (phase !== 'opening') return
    const t = setTimeout(() => setPhase('reading'), 2000)
    return () => clearTimeout(t)
  }, [phase])

  const open = (e) => {
    music.start()
    fx.playOn('petals', e.currentTarget)
    setPhase('opening')
  }

  return (
    <div className="-mt-12 flex w-full flex-1 flex-col items-center justify-center">
      <AnimatePresence mode="wait">
        {phase !== 'reading' ? (
          <motion.div key="envelope" className="flex flex-col items-center gap-14" exit={{ opacity: 0, transition: { duration: 0.5 } }}>
            <motion.h1 className="max-w-xl text-center font-script text-[2.7rem] leading-[1.1] sm:text-6xl" animate={{ opacity: phase === 'opening' ? 0 : 1 }}>
              <RevealText text={INTRO.teaser} delay={0.4} step={0.16} />
            </motion.h1>
            <Envelope opening={phase === 'opening'} onOpen={open} />
            <motion.p className="mt-2 text-blush" initial={{ opacity: 0 }} animate={{ opacity: phase === 'opening' ? 0 : 1 }} transition={{ delay: phase === 'opening' ? 0 : 3 }}>
              Tap the seal to open it
            </motion.p>
          </motion.div>
        ) : (
          <motion.article
            key="letter"
            className="relative w-full max-w-xl rounded-[1.75rem] bg-cream px-6 py-9 text-center text-wine shadow-[0_50px_100px_-30px_rgb(0_0_0/.8)] sm:px-12 sm:py-12"
            initial={{ opacity: 0, y: 90, scale: 0.75, rotate: -3 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 70, damping: 14 }}
          >
            <span className="pointer-events-none absolute inset-2.5 rounded-[1.25rem] border border-pink/60" />
            <img src={rose('scarlet', 5)} alt="" className="absolute -top-9 left-1/2 w-20 -translate-x-1/2 drop-shadow-xl" />
            <h1 className="mt-3 font-script text-[2.5rem] leading-tight text-burgundy sm:text-5xl">
              <RevealText text={INTRO.greeting} delay={0.5} step={0.15} />
            </h1>
            {INTRO.lines.map((line, i) => (
              <p key={i} className="mt-4 text-xl leading-snug">
                <RevealText text={line} delay={1.2 + i * 1.1} step={0.045} />
              </p>
            ))}
            <motion.div className="mt-8" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 4.2 }}>
              <LoveButton onClick={onNext}>{INTRO.button}</LoveButton>
            </motion.div>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  )
}
