import { CheckCircle2, AlertCircle, Info } from 'lucide-react'

export default function Toast({ message, type }) {
  const Icon = type === 'success' ? CheckCircle2 : type === 'error' ? AlertCircle : Info
  return (
    <div className={`toast ${type}`}>
      <Icon size={16} />
      <span>{message}</span>
    </div>
  )
}
