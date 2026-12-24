import { motion } from 'framer-motion'

/** Words drift into focus one after another. */
export default function RevealText({ text, delay = 0, step = 0.07, className = '' }) {
  return (
    <span className={className} aria-label={text} role="text">
      {text.split(' ').map((word, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block whitespace-pre"
          initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: delay + i * step, duration: 0.7, ease: 'easeOut' }}
        >
          {word + ' '}
        </motion.span>
      ))}
    </span>
  )
}
