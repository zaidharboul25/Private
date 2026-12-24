import { useEffect, useRef } from 'react'

export default function LevelTitle({ title, children }) {
  const ref = useRef(null)
  // Moves keyboard and screen-reader users to the new level.
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  return (
    <div className="text-center">
      <h1 ref={ref} tabIndex={-1} className="font-script text-[2.6rem] leading-[1.05] sm:text-6xl">
        {title}
      </h1>
      {children && <p className="mx-auto mt-1.5 max-w-md">{children}</p>}
    </div>
  )
}
