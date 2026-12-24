import { AnimatePresence, motion } from 'framer-motion'
import { corner } from '../lib/flowers.js'

const SKIES = [
  'radial-gradient(90% 60% at 50% 48%, #8a1c3f 0%, #4d0b22 45%, #1f0410 100%)',
  'linear-gradient(180deg, #2f0719 0%, #641334 30%, #a93a5c 58%, #e28a98 82%, #f6c3b4 100%)',
  'radial-gradient(110% 80% at 50% 0%, #fffaf4 0%, #fdeae6 38%, #f8c9d1 74%, #ee9db0 100%)',
  'radial-gradient(90% 70% at 50% 40%, #fff1ec 0%, #fbd0d6 40%, #ee8fa5 78%, #c04a6c 100%)',
  'radial-gradient(70% 55% at 50% 30%, #96404a 0%, #5a1428 48%, #26060f 100%)',
  'radial-gradient(90% 55% at 50% 34%, #6b1035 0%, #360822 48%, #12020d 100%)',
]

function Hills() {
  return (
    <svg className="absolute inset-x-0 bottom-0 h-[52%] w-full" viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden>
      <path d="M0 170 C200 60 380 130 560 110 S960 20 1200 130 V500 H0Z" fill="#a23c58" opacity=".55" />
      <path d="M0 250 C240 160 420 260 640 210 S1020 150 1200 240 V500 H0Z" fill="#6d1f3d" opacity=".8" />
      <path d="M0 360 C260 280 480 370 700 320 S1060 290 1200 350 V500 H0Z" fill="#3f1029" />
    </svg>
  )
}

function Corners({ top }) {
  const src = corner()
  const size = 'absolute w-[52vw] max-w-[430px] min-w-[190px]'
  return (
    <>
      <img src={src} alt="" className={`${size} -bottom-3 -left-4 origin-bottom-left animate-sway`} />
      <div className={`${size} -right-4 -bottom-3 -scale-x-100`}>
        <img src={src} alt="" className="w-full origin-bottom-left animate-sway [animation-delay:-2s]" />
      </div>
      {top && (
        <>
          <div className="absolute -top-6 -left-6 w-[40vw] max-w-[330px] -scale-y-100">
            <img src={src} alt="" className="w-full origin-bottom-left animate-sway [animation-delay:-3s]" />
          </div>
          <div className="absolute -top-6 -right-6 w-[40vw] max-w-[330px] -scale-100">
            <img src={src} alt="" className="w-full origin-bottom-left animate-sway [animation-delay:-1s]" />
          </div>
        </>
      )}
    </>
  )
}

export default function Backdrop({ stage }) {
  return (
    <div className="fixed inset-0 overflow-hidden bg-night" aria-hidden>
      <AnimatePresence>
        <motion.div
          key={stage}
          className="absolute inset-0"
          style={{ background: SKIES[stage] }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.3 }}
        >
          {stage === 1 && <Hills />}
          {stage !== 1 && stage !== 5 && <Corners top={stage === 0} />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
