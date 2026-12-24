import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import LevelTitle from '../components/LevelTitle.jsx'
import LoveButton from '../components/LoveButton.jsx'
import RevealText from '../components/RevealText.jsx'
import Bloom from '../components/Bloom.jsx'
import { ANSWERS, QUIZ, QUIZ_RESULT } from '../data/story.js'
import { fx } from '../lib/fx.js'
import { music } from '../lib/music.js'

const REACTION_FX = ['twoHearts', 'joy', 'heartbeat', 'sparkle', 'petals']
const HEART = 'M50 88 C-22 38 14 -8 50 24 C86 -8 122 38 50 88Z'

/** A heart that fills a little more with every answer. */
function LoveMeter({ level }) {
  const full = level === QUIZ.length
  return (
    <div className="flex items-center gap-3" role="img" aria-label={`Love meter: ${level} of ${QUIZ.length}`}>
      <motion.svg viewBox="0 0 100 96" className="h-16 w-16 overflow-visible drop-shadow-md" animate={{ scale: full ? [1, 1.18, 1] : 1 }} transition={full ? { duration: 1.1, repeat: Infinity } : {}}>
        <defs>
          <clipPath id="meter"><path d={HEART} /></clipPath>
        </defs>
        <path d={HEART} fill="#fff" fillOpacity=".75" />
        <g clipPath="url(#meter)">
          <motion.g initial={false} animate={{ y: 92 - level * 17 }} transition={{ type: 'spring', stiffness: 50, damping: 9 }}>
            <motion.path d="M-60 6 q15 -9 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V130 H-60Z" fill="#cf1f45" animate={{ x: [0, -60] }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }} />
          </motion.g>
        </g>
        <path d={HEART} fill="none" stroke="#7a1233" strokeWidth="3" />
      </motion.svg>
      <p className="text-left leading-tight">
        <span className="block font-display text-2xl">{full ? 'Overflowing' : `${level * 20}%`}</span>
        <span className="text-base">love meter</span>
      </p>
    </div>
  )
}

const flip = {
  initial: { rotateY: 90, opacity: 0 },
  animate: { rotateY: 0, opacity: 1, transition: { duration: 0.45, ease: 'easeOut' } },
  exit: { rotateY: -90, opacity: 0, transition: { duration: 0.28, ease: 'easeIn' } },
}

export default function Quiz({ onNext }) {
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState(null)
  const [objected, setObjected] = useState(false)
  const done = index === QUIZ.length
  const q = QUIZ[index]

  const choose = (id, e) => {
    music.chime(index * 2)
    if (q.objection && id === 'nahla' && !objected) {
      setObjected(true)
      return
    }
    fx.playOn(REACTION_FX[index], e.currentTarget)
    if (index === QUIZ.length - 1) music.flourish()
    setAnswer(id)
  }
  const next = () => {
    setAnswer(null)
    setIndex(index + 1)
  }

  return (
    <>
      <LevelTitle title="How Well Do You Know Our Love?" />
      <div className="mt-5">
        <LoveMeter level={Math.min(QUIZ.length, index + (answer ? 1 : 0))} />
      </div>
      <div className="flex w-full max-w-lg flex-1 flex-col justify-center py-6 [perspective:1400px]">
        <div className="relative">
          {/* the cards still waiting underneath */}
          {QUIZ.slice(index + 1, index + 3).map((_, i) => (
            <motion.div key={index + i + 1} className="absolute inset-0 rounded-[2rem] border border-white/80 bg-white/45" initial={false} animate={{ rotate: (i + 1) * (i % 2 ? -3 : 3.5), scale: 1 - (i + 1) * 0.02 }} />
          ))}
          <AnimatePresence mode="wait">
            {done ? (
              <motion.section key="done" {...flip} className="glass-light relative rounded-[2rem] px-6 py-9 text-center">
                <Bloom variety="scarlet" seed={6} className="mx-auto -mt-20 mb-4 w-28" />
                <h2 className="font-display text-3xl">{QUIZ_RESULT.title}</h2>
                <p className="mt-3 mb-7 text-xl">{QUIZ_RESULT.text}</p>
                <LoveButton onClick={onNext}>There is more to say</LoveButton>
              </motion.section>
            ) : answer ? (
              <motion.section key={`${index}-back`} {...flip} aria-live="polite" className="relative flex min-h-96 flex-col items-center justify-center rounded-[2rem] border border-white/40 bg-linear-to-br from-[#d8395a] to-burgundy px-7 py-8 text-center text-cream shadow-[0_30px_60px_-24px_rgb(122_18_51/.8)]">
                <p className="text-blush">You said "{ANSWERS.find((a) => a.id === answer).label}"</p>
                <p className="mt-4 mb-8 text-[1.7rem] leading-snug italic">
                  <RevealText text={q.reactions[answer]} delay={0.3} />
                </p>
                <LoveButton soft onClick={next}>{index === QUIZ.length - 1 ? 'See our score' : 'Next question'}</LoveButton>
              </motion.section>
            ) : (
              <motion.section key={`${index}-front`} {...flip} className="glass-light relative flex min-h-96 flex-col rounded-[2rem] px-5 py-7 sm:px-8">
                <p className="text-center text-burgundy">Question {index + 1} of {QUIZ.length}</p>
                <h2 className="mt-2 mb-6 flex flex-1 items-center justify-center text-center font-display text-[1.75rem] leading-tight">{q.question}</h2>
                {objected && (
                  <motion.p role="status" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-3 text-center text-lg text-rose italic">
                    {q.objection}
                  </motion.p>
                )}
                <div className="grid gap-3">
                  {/* on the last question, "me" sneaks to the bottom after the objection */}
                  {(objected ? [...ANSWERS.slice(1), ANSWERS[0]] : ANSWERS).map(({ id, label }) => (
                    <motion.button
                      key={id}
                      layout
                      type="button"
                      onClick={(e) => choose(id, e)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                      className="min-h-14 rounded-2xl border border-pink/50 bg-white/80 px-5 py-3 text-xl text-burgundy shadow-sm transition-colors hover:border-rose hover:bg-rose hover:text-white"
                    >
                      {label}
                    </motion.button>
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  )
}
