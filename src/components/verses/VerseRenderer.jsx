import { Fragment } from 'react'
import { Emoji } from '../emoji/Emoji'
import { getSegmentColor } from '../../config/theme'
import { cn } from '../../lib/cn'

const TEXT_CLASSES = {
  lg: 'text-2xl leading-[1.55] sm:text-[1.7rem]',
  md: 'text-lg leading-relaxed',
  fullscreen: 'text-[1em] leading-[1.45]',
}

const EMOJI_SIZES = {
  lg: 26,
  md: 20,
}

const SEGMENT_CLASSES = {
  lg: 'mx-0.5 gap-1.5 rounded-xl px-2 py-0.5',
  md: 'mx-0.5 gap-1.5 rounded-xl px-2 py-0.5',
  fullscreen: 'mx-[0.1em] gap-[0.2em] rounded-[0.35em] px-[0.3em] py-[0.05em]',
}

export function VerseRenderer({
  verse,
  hiddenSegmentIds,
  showQuotes = true,
  size = 'lg',
  scale = null,
  onSegmentClick,
}) {
  if (!verse?.tokens?.length) return null

  const hidden = hiddenSegmentIds ?? new Set()
  const segmentStarts = new Map(
    verse.segments.map((segment) => [segment.startToken, segment]),
  )
  const isFullscreen = size === 'fullscreen'

  const nodes = []
  let index = 0

  while (index < verse.tokens.length) {
    const segment = segmentStarts.get(index)

    if (segment) {
      const isHidden = hidden.has(segment.id)
      const color = getSegmentColor(segment.colorId)
      const interactive = typeof onSegmentClick === 'function'

      const inner = (
        <>
          <Emoji
            char={segment.emoji}
            size={EMOJI_SIZES[size] ?? 20}
            emSize={isFullscreen ? `${scale ?? 1}em` : null}
            decorative
          />
          <span
            className={cn(
              isHidden && 'tracking-[0.18em] text-ink-soft',
              !interactive && 'whitespace-pre-wrap',
            )}
            aria-label={!interactive && isHidden ? 'Trecho oculto' : undefined}
          >
            {isHidden ? '•••••' : segment.text}
          </span>
        </>
      )

      const shared = cn(
        'inline-flex items-center align-baseline',
        SEGMENT_CLASSES[size] ?? SEGMENT_CLASSES.lg,
        isHidden && 'select-none',
      )

      nodes.push(
        interactive ? (
          <button
            key={`segment-${segment.id}`}
            type="button"
            onClick={() => onSegmentClick(segment)}
            aria-pressed={isHidden}
            aria-label={`${isHidden ? 'Revelar' : 'Ocultar'} trecho ${
              segment.label ?? segment.emoji
            }`}
            className={cn(
              shared,
              'transition hover:brightness-95 focus-visible:outline-offset-4',
            )}
            style={{ backgroundColor: color.soft }}
          >
            {inner}
          </button>
        ) : (
          <span
            key={`segment-${segment.id}`}
            className={shared}
            style={{ backgroundColor: color.soft }}
          >
            {inner}
          </span>
        ),
      )
      index = segment.endToken + 1
    } else {
      const token = verse.tokens[index]
      nodes.push(
        <Fragment key={`token-${index}`}>
          <span>{token}</span>
        </Fragment>,
      )
      index += 1
    }

    if (index < verse.tokens.length) nodes.push(' ')
  }

  return (
    <p
      className={cn(
        'break-words font-bold text-ink',
        TEXT_CLASSES[size] ?? TEXT_CLASSES.lg,
      )}
    >
      {showQuotes ? <span className="text-ink-soft">“</span> : null}
      {nodes}
      {showQuotes ? <span className="text-ink-soft">”</span> : null}
    </p>
  )
}
