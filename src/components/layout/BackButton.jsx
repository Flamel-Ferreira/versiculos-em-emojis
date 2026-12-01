import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { cn } from '../../lib/cn'

export function BackButton({ to, label = 'Voltar', className, onClick }) {
  const classes = cn(
    'inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2.5 text-sm font-extrabold text-ink shadow-[var(--shadow-soft)] ring-1 ring-border transition hover:bg-surface-muted',
    className,
  )

  const content = (
    <>
      <ArrowLeft className="h-4 w-4" />
      {label}
    </>
  )

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {content}
      </button>
    )
  }

  return (
    <Link to={to} className={classes}>
      {content}
    </Link>
  )
}
