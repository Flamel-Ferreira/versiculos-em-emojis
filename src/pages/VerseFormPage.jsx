import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Pencil,
  RotateCcw,
} from 'lucide-react'
import { PageContainer } from '../components/layout/PageContainer'
import { BackButton } from '../components/layout/BackButton'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { ReferencePicker } from '../components/cadastro/ReferencePicker'
import { SegmentList } from '../components/cadastro/SegmentList'
import { DuplicateVerseModal } from '../components/cadastro/DuplicateVerseModal'
import { RegisterSuccessModal } from '../components/cadastro/RegisterSuccessModal'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import { useBibleChapter } from '../hooks/useBibleChapter'
import { useBibleVerse } from '../hooks/useBibleVerse'
import { getBook } from '../data/bibleBooks'
import { nextSegmentColor } from '../config/theme'
import { DEFAULT_TRANSLATION } from '../config/bible'
import { formatReference } from '../lib/format'
import { validateSegments } from '../lib/segments'
import { createVerse, reviseVerse } from '../lib/verseSchema'
import { uid } from '../lib/uid'

const EMPTY_REFERENCE = { bookId: '', chapter: '', verse: '' }

function makeInitialState(verse, defaultTranslation) {
  if (!verse) {
    return {
      reference: EMPTY_REFERENCE,
      translation: defaultTranslation ?? DEFAULT_TRANSLATION,
      segments: [],
    }
  }

  return {
    reference: {
      bookId: verse.reference.bookId,
      chapter: verse.reference.chapter,
      verse: verse.reference.verse,
    },
    translation: verse.translation,
    segments: verse.segments.map((segment) => ({
      localId: segment.id,
      startToken: segment.startToken,
      endToken: segment.endToken,
      text: segment.text,
      emoji: segment.emoji,
      colorId: segment.colorId,
      label: segment.label,
    })),
  }
}

export function VerseFormPage() {
  const { verseId } = useParams()
  const navigate = useNavigate()
  const editing = Boolean(verseId)

  const { getVerse, addVerse, updateVerse, hasReference, settings, ready } =
    useAppData()
  const { toast } = useToast()

  const verse = editing ? getVerse(verseId) : null
  const [initial] = useState(() =>
    makeInitialState(
      editing ? getVerse(verseId) : null,
      settings?.translation,
    ),
  )

  const [reference, setReference] = useState(initial.reference)
  const [translation, setTranslation] = useState(initial.translation)
  const [segments, setSegments] = useState(initial.segments)
  const [snapshot, setSnapshot] = useState(() => JSON.stringify(initial))
  const [pendingChange, setPendingChange] = useState(null)
  const [errors, setErrors] = useState([])
  const [duplicateOpen, setDuplicateOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const [savedVerse, setSavedVerse] = useState(null)
  const [backConfirmOpen, setBackConfirmOpen] = useState(false)

  useEffect(() => {
    if (!editing || !ready) return
    if (getVerse(verseId)) return
    toast.error('Versículo não encontrado')
    navigate('/versiculos', { replace: true })
  }, [editing, ready, verseId, getVerse, toast, navigate])

  const matchesOriginal = Boolean(
    editing &&
      verse &&
      Number(reference.bookId) === verse.reference.bookId &&
      Number(reference.chapter) === verse.reference.chapter &&
      Number(reference.verse) === verse.reference.verse &&
      translation === verse.translation,
  )

  const {
    verses: chapterVerses,
    loading: loadingChapter,
    error: chapterError,
    retry: retryChapter,
  } = useBibleChapter(reference.bookId, reference.chapter, translation)

  const {
    text: fetchedText,
    tokens: fetchedTokens,
    loading: loadingVerse,
    error: verseError,
    retry: retryVerse,
  } = useBibleVerse(
    matchesOriginal ? '' : reference.bookId,
    matchesOriginal ? '' : reference.chapter,
    matchesOriginal ? '' : reference.verse,
    translation,
  )

  const verseText = matchesOriginal ? verse?.fullText ?? '' : fetchedText
  const tokens = matchesOriginal ? verse?.tokens ?? [] : fetchedTokens
  const verseLoading = matchesOriginal ? false : loadingVerse
  const showChapterError =
    chapterError && !(matchesOriginal && segments.length > 0)

  const verseOptions = useMemo(
    () => chapterVerses.map((item) => item.verse),
    [chapterVerses],
  )

  const hasCompleteReference = Boolean(
    reference.bookId && reference.chapter && reference.verse,
  )

  const referenceLabel = hasCompleteReference
    ? formatReference(
        getBook(reference.bookId)?.name ?? '',
        reference.chapter,
        reference.verse,
      )
    : ''

  const lastSegment = segments[segments.length - 1]
  const canAdd =
    hasCompleteReference &&
    tokens.length > 0 &&
    !verseLoading &&
    (!lastSegment || Boolean(lastSegment.text))

  const addHint = !hasCompleteReference
    ? 'Escolha livro, capítulo e versículo primeiro.'
    : verseLoading
      ? 'Aguarde o carregamento do versículo.'
      : tokens.length === 0
        ? 'Carregue o texto do versículo para começar.'
        : lastSegment && !lastSegment.text
          ? 'Aplique o texto do trecho anterior antes de adicionar outro.'
          : ''

  const canSubmit =
    hasCompleteReference &&
    tokens.length > 0 &&
    segments.length >= 3 &&
    segments.every((segment) => segment.text && segment.emoji && segment.colorId)

  const dirty =
    editing && JSON.stringify({ reference, translation, segments }) !== snapshot

  useEffect(() => {
    if (!dirty) return undefined

    function handleBeforeUnload(event) {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [dirty])

  function applyChange({ nextReference, nextTranslation }) {
    if (nextTranslation !== null && nextTranslation !== undefined) {
      setTranslation(nextTranslation)
    }
    if (nextReference) setReference(nextReference)
    setSegments([])
    setErrors([])
  }

  function requestReference(next) {
    if (segments.length > 0) {
      setPendingChange({ type: 'reference', value: next })
      return
    }
    applyChange({ nextReference: next })
  }

  function requestTranslation(next) {
    if (!next || next === translation) return

    if (segments.length > 0) {
      setPendingChange({ type: 'translation', value: next })
      return
    }
    applyChange({ nextTranslation: next })
  }

  function addSegment() {
    if (!canAdd) return
    const color = nextSegmentColor(segments.length)

    setSegments((current) => [
      ...current,
      {
        localId: uid(),
        startToken: null,
        endToken: null,
        text: '',
        emoji: '',
        colorId: color.id,
        label: null,
      },
    ])
    setErrors([])
  }

  function updateSegment(localId, patch) {
    setSegments((current) =>
      current.map((segment) =>
        segment.localId === localId ? { ...segment, ...patch } : segment,
      ),
    )
    setErrors([])
  }

  function removeSegment(localId) {
    setSegments((current) =>
      current.filter((segment) => segment.localId !== localId),
    )
    setErrors([])
  }

  function validateForm() {
    const nextErrors = []

    if (!hasCompleteReference) {
      nextErrors.push('Selecione livro, capítulo e versículo.')
    }

    if (segments.length < 3) {
      nextErrors.push('Adicione pelo menos 3 trechos.')
    }

    segments.forEach((segment, index) => {
      if (!segment.text) nextErrors.push(`O trecho ${index + 1} está sem texto.`)
      if (!segment.emoji) {
        nextErrors.push(`Escolha um emoji para o trecho ${index + 1}.`)
      }
      if (!segment.colorId) {
        nextErrors.push(`Escolha uma cor para o trecho ${index + 1}.`)
      }
    })

    const labels = segments.filter((segment) => segment.label).length
    if (labels > 0 && labels < segments.length) {
      nextErrors.push('Preencha o rótulo de todos os trechos ou remova todos.')
    }

    const { valid } = validateSegments(segments, tokens)
    if (!valid) {
      nextErrors.push('Os trechos estão em ordem inválida. Revise as seleções.')
    }

    return nextErrors
  }

  function buildSegmentsPayload() {
    return segments.map(({ localId, ...segment }) => ({
      ...segment,
      id: localId,
    }))
  }

  function handleSubmit() {
    const nextErrors = validateForm()

    if (nextErrors.length > 0) {
      setErrors(nextErrors)
      toast.error('Revise os campos destacados antes de salvar.')
      return
    }

    if (hasReference(reference, translation, editing ? verse?.id : null)) {
      setDuplicateOpen(true)
      return
    }

    const segmentsPayload = buildSegmentsPayload()

    if (editing) {
      const patch = reviseVerse(verse, {
        reference,
        translation,
        text: verseText,
        segments: segmentsPayload,
      })

      updateVerse(verse.id, patch)
      setSavedVerse({ ...verse, ...patch })
      setSnapshot(JSON.stringify({ reference, translation, segments }))
      setSuccessOpen(true)
      setErrors([])
      return
    }

    const created = createVerse({
      bookId: reference.bookId,
      chapter: reference.chapter,
      verse: reference.verse,
      text: verseText,
      translation,
      segments: segmentsPayload,
    })

    addVerse(created)
    setSavedVerse(created)
    setSuccessOpen(true)
    setErrors([])
  }

  function resetForm() {
    setReference(EMPTY_REFERENCE)
    setSegments([])
    setErrors([])
  }

  function handleBack() {
    if (dirty) {
      setBackConfirmOpen(true)
      return
    }
    navigate('/versiculos')
  }

  if (editing && !verse) return null

  const pendingIsTranslation = pendingChange?.type === 'translation'

  return (
    <PageContainer className="max-w-[1000px] space-y-5">
      {editing ? (
        <BackButton onClick={handleBack} />
      ) : (
        <BackButton to="/" label="Voltar ao Menu" />
      )}

      <Card className="space-y-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">
            {editing ? '✏️ Editar Versículo' : '✏️ Cadastro de Versículo'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm font-semibold leading-relaxed text-muted">
            {editing
              ? 'Ajuste os trechos, emojis, cores e rótulos. O progresso de aprendizado é mantido.'
              : 'Divida o versículo em trechos fáceis e conecte cada parte ao seu emoji ilustrativo!'}
          </p>

          {editing ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1.5 text-xs font-extrabold text-ink">
                <Pencil className="h-3.5 w-3.5" />
                {verse.referenceLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-extrabold text-accent">
                <BookMarked className="h-3.5 w-3.5" />
                {verse.translation}
              </span>
            </div>
          ) : null}
        </div>

        <ReferencePicker
          value={reference}
          onChange={requestReference}
          translation={translation}
          onTranslationChange={requestTranslation}
          verseOptions={verseOptions}
          loadingVerses={loadingChapter}
        />

        {showChapterError ? (
          <div className="flex flex-col gap-2 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-bold text-danger sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {chapterError}
            </span>
            <button
              type="button"
              onClick={retryChapter}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-extrabold text-danger"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tentar novamente
            </button>
          </div>
        ) : null}

        {verseLoading ? (
          <div className="flex items-center justify-center rounded-2xl bg-surface-muted py-6">
            <Spinner label="Carregando versículo…" />
          </div>
        ) : null}

        {verseError && !matchesOriginal ? (
          <div className="flex flex-col gap-2 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-bold text-danger sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {verseError}
            </span>
            <button
              type="button"
              onClick={retryVerse}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-extrabold text-danger"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tentar novamente
            </button>
          </div>
        ) : null}

        {verseText && !verseLoading ? (
          <div className="rounded-2xl border border-border bg-surface-muted/60 px-4 py-3">
            <p className="mb-1 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-muted">
              <BookOpen className="h-3.5 w-3.5" />
              {referenceLabel}
              <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] tracking-wide text-ink-soft">
                {translation}
              </span>
            </p>
            <p className="text-sm font-semibold leading-relaxed text-ink-soft">
              “{verseText}”
            </p>
          </div>
        ) : null}

        <SegmentList
          segments={segments}
          tokens={tokens}
          onAdd={addSegment}
          onRemove={removeSegment}
          onUpdate={updateSegment}
          canAdd={canAdd}
          addHint={addHint}
        />

        {errors.length > 0 ? (
          <div className="rounded-2xl bg-danger-soft px-4 py-3">
            <ul className="space-y-1 text-sm font-bold text-danger">
              {errors.map((error) => (
                <li key={error} className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {error}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="space-y-2 border-t border-border pt-5">
          <Button
            variant="accent"
            size="lg"
            fullWidth
            disabled={!canSubmit}
            onClick={handleSubmit}
            iconLeft={<CheckCircle2 className="h-5 w-5" />}
          >
            {editing ? 'Salvar alterações' : 'Cadastrar Versículo'}
          </Button>
          <p className="text-center text-xs font-semibold text-muted">
            {editing
              ? 'Salvar mantém o progresso de aprendizado e o histórico de revisões.'
              : 'Tudo pronto? Clique acima para cadastrar o versículo e gerar os jogos infantis!'}
          </p>
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(pendingChange)}
        title={pendingIsTranslation ? 'Trocar a versão da Bíblia?' : 'Trocar a referência?'}
        message={
          pendingIsTranslation
            ? 'Trocar a versão da Bíblia apaga todos os trechos já criados. Deseja continuar?'
            : 'Trocar a referência apaga todos os trechos já criados. Deseja continuar?'
        }
        confirmLabel={pendingIsTranslation ? 'Trocar versão' : 'Trocar referência'}
        cancelLabel="Cancelar"
        tone="danger"
        onConfirm={() => {
          if (!pendingChange) return
          if (pendingIsTranslation) {
            applyChange({ nextTranslation: pendingChange.value })
          } else {
            applyChange({ nextReference: pendingChange.value })
          }
          setPendingChange(null)
        }}
        onCancel={() => setPendingChange(null)}
      />

      <ConfirmDialog
        open={backConfirmOpen}
        title="Sair sem salvar?"
        message="Você tem alterações não salvas neste versículo. Se sair agora, elas serão perdidas."
        confirmLabel="Sair sem salvar"
        cancelLabel="Continuar editando"
        tone="danger"
        onConfirm={() => {
          setBackConfirmOpen(false)
          navigate('/versiculos')
        }}
        onCancel={() => setBackConfirmOpen(false)}
      />

      <DuplicateVerseModal
        open={duplicateOpen}
        referenceLabel={referenceLabel}
        translation={translation}
        onClose={() => setDuplicateOpen(false)}
      />

      <RegisterSuccessModal
        open={successOpen}
        referenceLabel={savedVerse?.referenceLabel ?? referenceLabel}
        title={
          editing
            ? 'Versículo atualizado! ✅'
            : 'Versículo cadastrado com sucesso! 🎉'
        }
        primaryLabel={editing ? 'Continuar editando' : 'Continuar cadastrando'}
        onClose={() => {
          setSuccessOpen(false)
          if (!editing) resetForm()
        }}
        onContinue={() => {
          setSuccessOpen(false)
          if (!editing) resetForm()
        }}
      />
    </PageContainer>
  )
}
