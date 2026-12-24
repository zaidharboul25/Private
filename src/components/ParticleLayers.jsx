import { useEffect, useRef } from 'react'
import { fx } from '../lib/fx.js'

export default function ParticleLayers() {
  const back = useRef(null)
  const front = useRef(null)
  useEffect(() => fx.mount(back.current, front.current), [])
  return (
    <>
      <canvas ref={back} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
      <canvas ref={front} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full" />
    </>
  )
}
