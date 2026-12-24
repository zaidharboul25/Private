import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import Backdrop from './components/Backdrop.jsx'
import ParticleLayers from './components/ParticleLayers.jsx'
import Header from './components/Header.jsx'
import Intro from './scenes/Intro.jsx'
import Garden from './scenes/Garden.jsx'
import Quiz from './scenes/Quiz.jsx'
import Reasons from './scenes/Reasons.jsx'
import Letter from './scenes/Letter.jsx'
import Finale from './scenes/Finale.jsx'
import { fx } from './lib/fx.js'

// `tone` is the colour of text that sits directly on the background.
const SCENES = [
  { Scene: Intro, tone: 'dark', mood: { petal: 26, heart: 10, glow: 34 } },
  { Scene: Garden, tone: 'dark', mood: { petal: 20, heart: 8, glow: 30 } },
  { Scene: Quiz, tone: 'light', mood: { petal: 24, heart: 18, glow: 0, tint: 'pink' } },
  { Scene: Reasons, tone: 'light', mood: { petal: 22, heart: 20, glow: 14, tint: 'petal' } },
  { Scene: Letter, tone: 'dark', mood: { petal: 14, heart: 6, glow: 34, tint: 'red' } },
  { Scene: Finale, tone: 'dark', mood: { petal: 360, heart: 34, glow: 30, stars: 90 } },
]

// Every level starts at the top, even if the last one was still scrolling.
function StartAtTop() {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])
  return null
}

export default function App() {
  const [stage, setStage] = useState(0)
  const [furthest, setFurthest] = useState(0)
  const [run, setRun] = useState(0)
  const { Scene, tone, mood } = SCENES[stage]

  useEffect(() => fx.setMood(mood), [mood])

  const goTo = useCallback((next) => {
    fx.gust()
    setStage(next)
    setFurthest((f) => Math.max(f, next))
  }, [])

  const restart = useCallback(() => {
    fx.gust()
    setStage(0)
    setFurthest(0)
    setRun((r) => r + 1)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <Backdrop stage={stage} />
      <ParticleLayers />
      <Header stage={stage} furthest={furthest} tone={tone} onGo={goTo} onRestart={restart} />
      <AnimatePresence mode="wait">
        <motion.main
          key={`${run}-${stage}`}
          className={`relative z-10 flex min-h-dvh flex-col items-center px-4 pt-20 pb-8 sm:px-8 ${tone === 'light' ? 'text-wine' : 'text-cream'}`}
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.2, 0.7, 0.2, 1] } }}
          exit={{ opacity: 0, y: -18, transition: { duration: 0.45, ease: 'easeIn' } }}
        >
          <StartAtTop />
          <Scene onNext={() => goTo(stage + 1)} onRestart={restart} finished={furthest > stage} />
        </motion.main>
      </AnimatePresence>
    </MotionConfig>
  )
}
