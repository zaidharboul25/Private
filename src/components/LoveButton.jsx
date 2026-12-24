import { motion } from 'framer-motion'

export default function LoveButton({ children, className = '', soft = false, ...props }) {
  const look = soft
    ? 'bg-cream text-burgundy shadow-[0_14px_34px_-12px_rgb(0_0_0/.5)]'
    : 'bg-linear-to-br from-[#e23a5c] via-rose to-[#8d0f30] text-white shadow-[0_16px_38px_-12px_rgb(141_15_48/.85),inset_0_1px_0_rgb(255_255_255/.35)]'
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.045, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className={`relative min-h-13 overflow-hidden rounded-full px-7 py-3 text-lg leading-tight font-medium ${look} ${className}`}
      {...props}
    >
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-sheen bg-linear-to-r from-transparent via-white/35 to-transparent" />
      <span className="relative">{children}</span>
    </motion.button>
  )
}
