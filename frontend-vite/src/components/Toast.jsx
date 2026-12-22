import { motion } from 'framer-motion'
import { CheckCircle2, AlertCircle, Info } from 'lucide-react'

export default function Toast({ message, type }) {
  const Icon = type === 'success' ? CheckCircle2 : type === 'error' ? AlertCircle : Info
  return (
    <motion.div
      className={`toast ${type}`}
      initial={{ opacity: 0, y: 24, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
    >
      <Icon size={16} />
      <span>{message}</span>
    </motion.div>
  )
}
