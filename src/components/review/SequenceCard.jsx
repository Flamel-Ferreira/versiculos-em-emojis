import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { Check, GripVertical } from 'lucide-react'
import { Emoji } from '../emoji/Emoji'
import { getSegmentColor } from '../../config/theme'
import { cn } from '../../lib/cn'

export function SequenceCard({
  segment,
  variant = 'pool',
  state = null,
  position = null,
  locked = false,
  onClick,
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `card-${segment.id}`,
      data: { type: variant, segmentId: segment.id, index: position },
      disabled: locked,
    })

  const color = getSegmentColor(segment.colorId)
  const style = {
    transform: CSS.Translate.toString(transform),
  }

  return (
    <button
      ref={setNodeRef}
      type="button"
      style={style}
      onClick={onClick}
      {...listeners}
      {...attributes}
      className={cn(
        'relative flex w-full touch-none select-none flex-col rounded-2xl border bg-surface p-2 text-left shadow-[var(--shadow-soft)] transition',
        variant === 'slot' && 'text-center',
        state === 'correct' && 'border-success/40 bg-success-soft',
        state === 'wrong' && 'animate-shake border-danger/50 bg-danger-soft',
        isDragging && 'z-50 opacity-70',
        !locked && 'hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft-lg)]',
        locked && 'cursor-default',
      )}
    >
      {variant === 'slot' && position != null ? (
        <span className="absolute left-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-surface/95 text-[11px] font-black text-ink shadow-[var(--shadow-soft)]">
          {position + 1}
        </span>
      ) : null}

      <span
        className="relative flex aspect-[3/2] w-full items-center justify-center rounded-xl"
        style={{ backgroundColor: color.soft, boxShadow: `inset 0 0 0 1px ${color.chip}` }}
      >
        <Emoji
          char={segment.emoji}
          emSize="clamp(3rem, 10vw, 4rem)"
          decorative
        />

        {state === 'correct' ? (
          <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-surface/95 text-success shadow-[var(--shadow-soft)]">
            <Check className="h-3.5 w-3.5" />
          </span>
        ) : null}
      </span>

      <span className="flex w-full min-w-0 items-center justify-center gap-1 px-1 pt-2">
        <span className="min-w-0 truncate text-center text-xs font-extrabold text-ink">
          {segment.label ?? 'Emoji'}
        </span>
        <GripVertical className="h-3.5 w-3.5 shrink-0 text-muted/50" />
      </span>

      {variant === 'slot' ? (
        <span className="block w-full pb-0.5 text-center text-[10px] font-bold text-muted">
          {locked ? 'Correto!' : 'Toque para retirar'}
        </span>
      ) : null}
    </button>
  )
}
