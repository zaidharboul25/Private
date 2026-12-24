import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { LEVELS } from '../data/story.js'
import { music } from '../lib/music.js'
import { bud, rose } from '../lib/flowers.js'

function RoundButton({ tone, className = '', ...props }) {
  const look = tone === 'light' ? 'glass-light text-burgundy' : 'glass-dark text-blush'
  return (
    <button
      type="button"
      className={`flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 transition-transform hover:scale-105 active:scale-95 ${look} ${className}`}
      {...props}
    />
  )
}

function MusicButton({ tone }) {
  const [muted, setMuted] = useState(false)
  const toggle = () => {
    music.start()
    music.setMuted(!muted)
    setMuted(!muted)
  }
  return (
    <RoundButton tone={tone} onClick={toggle} aria-pressed={muted} aria-label={muted ? 'Turn music on' : 'Mute music'}>
      {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
    </RoundButton>
  )
}

function RestartButton({ tone, onRestart }) {
  const [asking, setAsking] = useState(false)
  useEffect(() => {
    if (!asking) return
    const t = setTimeout(() => setAsking(false), 3500)
    return () => clearTimeout(t)
  }, [asking])
  return (
    <RoundButton tone={tone} onClick={() => (asking ? onRestart() : setAsking(true))} aria-label={asking ? 'Yes, start over' : 'Restart the experience'}>
      <RotateCcw size={18} />
      {asking && <span className="pr-1 text-base whitespace-nowrap">Start over?</span>}
    </RoundButton>
  )
}

/** Five buds on a vine. Each one blooms when its level is reached. */
function Vine({ stage, furthest, tone, onGo }) {
  const line = tone === 'light' ? 'bg-burgundy/25' : 'bg-blush/30'
  return (
    <nav aria-label="Progress" className={`relative flex items-center rounded-full px-1 ${tone === 'light' ? 'glass-light' : 'glass-dark'}`}>
      <div className={`absolute inset-x-6 top-1/2 h-0.5 -translate-y-1/2 rounded-full ${line}`} />
      <motion.div
        className="absolute inset-x-6 top-1/2 h-0.5 origin-left -translate-y-1/2 rounded-full bg-rose"
        animate={{ scaleX: (furthest - 1) / 4 }}
        initial={false}
        transition={{ duration: 1 }}
      />
      <ol className="relative flex">
        {LEVELS.map((name, i) => {
          const level = i + 1
          const open = level <= furthest
          const here = level === stage
          return (
            <li key={name}>
              <button
                type="button"
                disabled={!open || here}
                onClick={() => onGo(level)}
                aria-current={here ? 'step' : undefined}
                aria-label={`Level ${level}: ${name}${open ? '' : ' (not reached yet)'}`}
                title={open ? name : undefined}
                className="flex h-11 w-9.5 items-center justify-center disabled:cursor-default sm:w-14"
              >
                <motion.img
                  key={open ? 'rose' : 'bud'}
                  src={open ? rose('scarlet', 6) : bud('blush')}
                  alt=""
                  className={open ? 'h-8 w-8 drop-shadow' : 'h-6 w-6 opacity-65'}
                  initial={{ scale: 0.2, rotate: -90 }}
                  animate={{ scale: here ? 1.28 : 0.9, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 14 }}
                />
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default function Header({ stage, furthest, tone, onGo, onRestart }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-1 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 [&>*]:pointer-events-auto">
      <div className="flex sm:w-36">{stage > 0 && <RestartButton tone={tone} onRestart={onRestart} />}</div>
      <AnimatePresence>
        {stage > 0 && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <Vine stage={stage} furthest={furthest} tone={tone} onGo={onGo} />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex justify-end sm:w-36">
        <MusicButton tone={tone} />
      </div>
    </header>
  )
}
