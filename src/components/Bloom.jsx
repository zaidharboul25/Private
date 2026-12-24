import { motion } from 'framer-motion'
import { rose } from '../lib/flowers.js'

/** A rose whose outer and inner petals unfurl separately. */
export default function Bloom({ variety, seed = 1, className = '', delay = 0 }) {
  const open = { type: 'spring', stiffness: 70, damping: 11 }
  return (
    <span className={`relative block aspect-square ${className}`}>
      <motion.img src={rose(variety, seed, 'outer')} alt="" className="absolute inset-0 h-full w-full drop-shadow-[0_6px_9px_rgb(74_3_22/.35)]" initial={{ scale: 0.1, rotate: -110 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...open, delay: delay + 0.08 }} />
      <motion.img src={rose(variety, seed, 'inner')} alt="" className="absolute inset-0 h-full w-full" initial={{ scale: 0.2, rotate: 80 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...open, delay }} />
    </span>
  )
}
