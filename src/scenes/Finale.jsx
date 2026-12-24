import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import LoveButton from '../components/LoveButton.jsx'
import ParticleHeart from '../components/ParticleHeart.jsx'
import RevealText from '../components/RevealText.jsx'
import Bloom from '../components/Bloom.jsx'
import { FINALE } from '../data/story.js'
import { bouquet } from '../lib/flowers.js'
import { fx } from '../lib/fx.js'
import { music } from '../lib/music.js'

function FinalMessage({ answer, onClose, onRestart }) {
  const box = useRef(null)
  useEffect(() => {
    box.current?.focus()
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  return (
    <motion.div className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-night/60 px-4 py-20" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.9, duration: 0.6 } }} exit={{ opacity: 0 }}>
      <motion.div
        ref={box}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={answer.title}
        className="relative w-full max-w-lg rounded-[2rem] bg-cream px-6 pt-16 pb-9 text-center text-wine shadow-[0_0_120px_rgb(238_74_102/.55)] outline-none sm:px-11"
        initial={{ scale: 0.6, y: 70 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ delay: 1, type: 'spring', stiffness: 80, damping: 13 }}
      >
        <span className="pointer-events-none absolute inset-2.5 rounded-[1.5rem] border border-pink/60" />
        <Bloom variety="scarlet" seed={5} delay={1.3} className="!absolute -top-14 left-1/2 w-28 -translate-x-1/2" />
        <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full text-burgundy hover:bg-blush">
          <X size={20} />
        </button>
        <h2 className="font-script text-5xl leading-tight text-burgundy">{answer.title}</h2>
        <p className="mt-4 mb-8 text-[1.35rem] leading-snug">
          <RevealText text={answer.text} delay={1.7} step={0.06} />
        </p>
        <LoveButton onClick={onRestart}>Relive our story from the start</LoveButton>
      </motion.div>
    </motion.div>
  )
}

export default function Finale({ onRestart }) {
  const [answer, setAnswer] = useState(null)
  const close = useRef(() => setAnswer(null)).current

  useEffect(() => {
    const t = setTimeout(() => music.flourish(), 2600)
    return () => clearTimeout(t)
  }, [])

  const reply = (a) => {
    fx.celebrate()
    music.start()
    music.flourish()
    setAnswer(a)
  }

  return (
    <>
      <div inert={!!answer} className="-mt-3 flex w-full flex-1 flex-col items-center justify-center text-center">
        <div className="relative aspect-square w-[min(82vw,37dvh,460px)] sm:w-[min(88vw,44dvh,460px)]">
          <ParticleHeart className="absolute inset-0 h-full w-full" />
          <h1 className="absolute inset-x-0 top-[33%] font-display text-[clamp(2.2rem,6dvh,4.4rem)] leading-none font-semibold tracking-wide text-white [text-shadow:0_0_26px_rgb(255_90_130/.95),0_2px_10px_rgb(60_0_25/.9)]" aria-label={`${FINALE.name} ❤️`}>
            {Array.from(FINALE.name).map((c, i) => (
              <motion.span key={i} aria-hidden className="inline-block" initial={{ opacity: 0, y: 30, scale: 1.8, filter: 'blur(14px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} transition={{ delay: 2.4 + i * 0.22, duration: 0.9 }}>
                {c}
              </motion.span>
            ))}
            <motion.span aria-hidden className="mt-2 block text-[0.62em]" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 3.7, type: 'spring', stiffness: 180, damping: 9 }}>
              ❤️
            </motion.span>
          </h1>
        </div>
        <p className="mt-1 max-w-xl px-2 text-xl leading-snug text-blush sm:text-2xl">
          <RevealText text={FINALE.line} delay={4.6} step={0.16} />
        </p>
        <h2 className="mt-3 max-w-2xl font-script text-[1.85rem] leading-[1.08] sm:text-5xl">
          <RevealText text={FINALE.question} delay={7.4} step={0.15} />
        </h2>
        <motion.div className="relative z-10 mt-5 flex w-full max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 9.2, duration: 0.8 }}>
          {FINALE.answers.map((a, i) => (
            <LoveButton key={a.id} soft={i === 1} onClick={() => reply(a)}>{a.label}</LoveButton>
          ))}
        </motion.div>
        <motion.img
          src={bouquet()}
          alt="A bouquet of red roses"
          className="-mb-4 mt-3 h-[clamp(170px,26dvh,300px)] drop-shadow-[0_20px_30px_rgb(0_0_0/.6)] lg:fixed lg:bottom-6 lg:left-[5vw] lg:h-[52dvh]"
          initial={{ opacity: 0, y: 160, rotate: 8 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ delay: 5.6, type: 'spring', stiffness: 40, damping: 11 }}
        />
      </div>
      <AnimatePresence>{answer && <FinalMessage answer={answer} onClose={close} onRestart={onRestart} />}</AnimatePresence>
    </>
  )
}
