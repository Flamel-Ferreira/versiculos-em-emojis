import { useCallback, useRef, useState } from 'react'
import data from '@emoji-mart/data'
import Picker from '@emoji-mart/react'
import { SmilePlus } from 'lucide-react'
import { Emoji } from './Emoji'
import { Popover } from '../ui/Popover'
import { getSegmentColor } from '../../config/theme'
import { loadPortugueseEmojiData } from '../../lib/emojiPt'
import { cn } from '../../lib/cn'

export function EmojiPickerButton({
  value,
  onChange,
  colorId = 'coral',
  size = 28,
  className,
}) {
  const [open, setOpen] = useState(false)
  const [ptData, setPtData] = useState(null)
  const [ptFailed, setPtFailed] = useState(false)
  const anchorRef = useRef(null)
  const color = getSegmentColor(colorId)

  const ensurePortuguese = useCallback(() => {
    if (ptData || ptFailed) return

    loadPortugueseEmojiData(data)
      .then(setPtData)
      .catch(() => setPtFailed(true))
  }, [ptData, ptFailed])

  function handleToggle() {
    const next = !open
    setOpen(next)
    if (next) ensurePortuguese()
  }

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        onClick={handleToggle}
        onPointerEnter={ensurePortuguese}
        onFocus={ensurePortuguese}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={value ? `Emoji selecionado: ${value}` : 'Escolher emoji'}
        className={cn(
          'flex h-12 min-w-12 items-center justify-center gap-2 rounded-2xl px-2.5 text-sm font-extrabold text-ink transition hover:brightness-105',
          className,
        )}
        style={{ backgroundColor: color.soft, boxShadow: `inset 0 0 0 1px ${color.chip}` }}
      >
        {value ? (
          <Emoji char={value} size={size} decorative />
        ) : (
          <>
            <SmilePlus className="h-5 w-5" style={{ color: color.bg }} />
            <span className="hidden sm:inline">Emoji</span>
          </>
        )}
      </button>

      <Popover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={anchorRef}
        width={352}
      >
        <div className="emoji-picker-wrapper overflow-hidden rounded-2xl">
          {ptData || ptFailed ? (
            <Picker
              data={ptData ?? data}
              locale="pt"
              perLine={8}
              previewPosition="none"
              skinTonePosition="none"
              theme="light"
              onEmojiSelect={(emoji) => {
                onChange?.(emoji?.native ?? '')
                setOpen(false)
              }}
            />
          ) : (
            <div
              role="status"
              className="flex h-[420px] w-full items-center justify-center gap-2 text-sm font-bold text-muted"
            >
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-muted/30 border-t-muted"
              />
              Carregando emojis…
            </div>
          )}
        </div>
      </Popover>
    </>
  )
}
