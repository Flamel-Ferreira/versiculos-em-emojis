import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Eye, EyeOff, Minus, Plus, X } from 'lucide-react'
import { Emoji } from '../emoji/Emoji'
import { VerseRenderer } from '../verses/VerseRenderer'
import { getSegmentColor } from '../../config/theme'
import { cn } from '../../lib/cn'
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll'
import { useFocusTrap } from '../../hooks/useFocusTrap'

const TEXT_SCALES = {
  1: 'text-[clamp(1.5rem,4vw,2.75rem)]',
  2: 'text-[clamp(1.8rem,5.2vw,4rem)]',
  3: 'text-[clamp(2.1rem,6.5vw,5.5rem)]',
}

const EMOJI_SCALES = {
  1: 1,
  2: 1.15,
  3: 1.3,
}

const CONTROL_BUTTON =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink-soft ring-1 ring-border transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40'

export function LearnFullscreen({
  open,
  onClose,
  verse,
  hiddenIds,
  onToggleSegment,
  onHideAll,
  onRevealAll,
  scale = 2,
  onScaleChange,
}) {
  useLockBodyScroll(open)
  const containerRef = useFocusTrap(open)

  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return undefined

    function handleFullscreenChange() {
      if (!document.fullscreenElement) onCloseRef.current?.()
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') onCloseRef.current?.()
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      document.removeEventListener('keydown', handleKeyDown)
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {})
      }
    }
  }, [open])

  if (!open || typeof document === 'undefined' || !verse) return null

  const hidden = hiddenIds ?? new Set()
  const allHidden =
    verse.segments.length > 0 &&
    verse.segments.every((segment) => hidden.has(segment.id))
  const allVisible = hidden.size === 0
  const level = Math.min(3, Math.max(1, Number(scale) || 2))
  const emojiScale = EMOJI_SCALES[level]

  return createPortal(
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Modo tela cheia — ${verse.referenceLabel}`}
      tabIndex={-1}
      className="fixed inset-0 z-[80] flex h-[100dvh] w-screen flex-col bg-page"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface/90 px-3 py-2.5 backdrop-blur sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <h1 className="truncate text-sm font-black tracking-tight text-ink sm:text-base">
            {verse.referenceLabel}
          </h1>
          <span className="shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-extrabold uppercase leading-none tracking-wide text-ink-soft">
            {verse.translation}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            className="mr-1 inline-flex items-center gap-1 rounded-full bg-surface-muted p-1"
            role="group"
            aria-label="Tamanho do texto"
          >
            <button
              type="button"
              onClick={() => onScaleChange?.(level - 1)}
              disabled={level <= 1}
              aria-label="Diminuir texto"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink-soft transition hover:bg-surface-strong disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-4 text-center text-[11px] font-extrabold text-ink-soft">
              {level}
            </span>
            <button
              type="button"
              onClick={() => onScaleChange?.(level + 1)}
              disabled={level >= 3}
              aria-label="Aumentar texto"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink-soft transition hover:bg-surface-strong disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onHideAll}
            disabled={allHidden}
            aria-label="Esconder todos os trechos"
            className={CONTROL_BUTTON}
          >
            <EyeOff className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onRevealAll}
            disabled={allVisible}
            aria-label="Revelar todos os trechos"
            className={CONTROL_BUTTON}
          >
            <Eye className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sair da tela cheia"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-white transition hover:bg-[#2b3350]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center overflow-y-auto px-3 py-8 sm:px-10">
        <div
          className={cn(
            'w-full max-w-[1500px] text-center text-balance',
            TEXT_SCALES[level],
          )}
        >
          <VerseRenderer
            verse={verse}
            hiddenSegmentIds={hidden}
            size="fullscreen"
            scale={emojiScale}
            onSegmentClick={onToggleSegment}
          />
        </div>
      </main>

      <footer className="border-t border-border bg-surface/90 px-2 pb-3 pt-2 backdrop-blur">
        <p className="mb-2 text-center text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
          Toque nos emojis para esconder ou revelar
        </p>

        <div className="mx-auto flex max-h-[34dvh] max-w-[1500px] flex-wrap items-start justify-center gap-2 overflow-y-auto px-1 sm:gap-3">
          {verse.segments.map((segment) => {
            const isHidden = hidden.has(segment.id)
            const color = getSegmentColor(segment.colorId)

            return (
              <button
                key={segment.id}
                type="button"
                onClick={() => onToggleSegment?.(segment)}
                aria-pressed={isHidden}
                aria-label={`${isHidden ? 'Revelar' : 'Ocultar'} trecho ${
                  segment.label ?? segment.emoji
                }`}
                className={cn(
                  'flex flex-col items-center justify-center rounded-[1.75rem] border-2 px-3 py-2 transition active:scale-95',
                  isHidden
                    ? 'border-danger/30 bg-danger-soft/60'
                    : 'border-border shadow-[var(--shadow-soft)]',
                )}
                style={isHidden ? undefined : { backgroundColor: color.soft }}
              >
                <span className="text-[clamp(3rem,10vw,7rem)] leading-none">
                  <Emoji char={segment.emoji} emSize="1em" decorative />
                </span>
                {segment.label ? (
                  <span className="mt-1 max-w-[7em] truncate text-xs font-extrabold text-ink-soft">
                    {segment.label}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      </footer>
    </div>,
    document.body,
  )
}
