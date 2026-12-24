import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Heart } from 'lucide-react'
import LevelTitle from '../components/LevelTitle.jsx'
import LoveButton from '../components/LoveButton.jsx'
import { LETTER } from '../data/story.js'
import { corner } from '../lib/flowers.js'
import { fx } from '../lib/fx.js'
import { music } from '../lib/music.js'

const LINES = [LETTER.greeting, ...LETTER.paragraphs, LETTER.closing, LETTER.signature]
const STARTS = LINES.reduce((acc, l) => [...acc, acc[acc.length - 1] + Array.from(l).length], [0])
const TOTAL = STARTS[LINES.length]
const CHARS = LINES.flatMap((l) => Array.from(l))
const ENDS = new Set(STARTS)

function pause(n) {
  if (ENDS.has(n)) return 650
  const c = CHARS[n - 1]
  if (c === '.' || c === ':') return 380
  return c === ',' ? 210 : 34 + Math.random() * 26
}

export default function Letter({ onNext, finished }) {
  const still = useReducedMotion()
  const [n, setN] = useState(finished || still ? TOTAL : 0)
  const caret = useRef(null)
  const seal = useRef(null)
  const done = n >= TOTAL

  useEffect(() => {
    if (done) return
    const t = setTimeout(() => setN(n + 1), n === 0 ? 1300 : pause(n))
    // Follow the pen down the page, unless she has scrolled elsewhere.
    if (n % 6 === 0 && caret.current) {
      const { bottom } = caret.current.getBoundingClientRect()
      const edge = window.innerHeight - 130
      if (bottom > edge && bottom < window.innerHeight + 90) window.scrollBy({ top: bottom - edge + 90, behavior: 'smooth' })
    }
    return () => clearTimeout(t)
  }, [n, done])

  useEffect(() => {
    if (!done || finished) return
    const t = setTimeout(() => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })
      music.chime(4)
      if (seal.current) fx.playOn('petals', seal.current)
    }, 500)
    return () => clearTimeout(t)
  }, [done, finished])

  return (
    <>
      <LevelTitle title="A Love Letter" />
      <motion.article
        className="relative mt-5 w-full max-w-2xl rounded-sm bg-[#fff6ea] bg-[radial-gradient(120%_90%_at_20%_0%,#fffdf8,transparent_60%),radial-gradient(90%_70%_at_100%_100%,#f6d9c6,transparent_70%)] px-6 pt-9 pb-20 text-[#5c1029] shadow-[0_50px_90px_-30px_rgb(0_0_0/.85)] sm:px-14 sm:pt-14"
        initial={{ rotate: -4, y: 80 }}
        animate={{ rotate: -0.6, y: 0 }}
        transition={{ type: 'spring', stiffness: 60, damping: 13 }}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img src={corner()} alt="" className="absolute -bottom-3 -left-3 w-38 sm:w-52" />
        </div>
        <div className="sr-only">{LINES.map((l) => <p key={l}>{l}</p>)}</div>
        <div aria-hidden className="relative font-hand text-[1.55rem] leading-[1.42] sm:text-[1.85rem]">
          {LINES.map((text, i) => {
            const chars = Array.from(text)
            const shown = Math.max(0, Math.min(chars.length, n - STARTS[i]))
            const writing = !done && n >= STARTS[i] && n < STARTS[i + 1]
            const isEnd = i >= LINES.length - 2
            return (
              <p key={i} className={`${i === 0 ? 'mb-3 text-[2rem] sm:text-[2.5rem]' : isEnd ? 'text-right' : 'mb-3'} ${i === LINES.length - 2 ? 'mt-6' : ''}`}>
                {chars.slice(0, shown).join('')}
                {writing && <span ref={caret} className="relative inline-block w-0"><span className="absolute -top-5 left-0.5 h-6 w-0.5 animate-caret bg-rose" /></span>}
                {/* the unwritten words hold their place so the paper never jumps */}
                <span className="opacity-0">{chars.slice(shown).join('')}</span>
              </p>
            )
          })}
        </div>
        {done && (
          <motion.span
            ref={seal}
            className="absolute -bottom-7 left-1/2 -ml-9 flex h-18 w-18 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#ee4a66,#a80f2f_60%,#6b0518)] shadow-[0_8px_18px_rgb(74_3_22/.6),inset_0_0_0_6px_rgb(255_255_255/.1)]"
            initial={{ scale: 3.2, opacity: 0, rotate: -40 }}
            animate={{ scale: 1, opacity: 1, rotate: -8 }}
            transition={{ delay: finished ? 0 : 0.35, duration: 0.35, ease: 'easeIn' }}
          >
            <Heart size={32} className="fill-blush text-blush" />
          </motion.span>
        )}
      </motion.article>
      <div className="mt-14 mb-4 flex min-h-13 items-center justify-center">
        {done ? (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: finished ? 0 : 1.2 }}>
            <LoveButton onClick={onNext}>One last surprise</LoveButton>
          </motion.div>
        ) : (
          <button type="button" onClick={() => setN(TOTAL)} className="min-h-11 rounded-full bg-night/50 px-5 text-blush underline decoration-blush/40 underline-offset-4 hover:text-white">
            Show the whole letter
          </button>
        )}
      </div>
    </>
  )
}
