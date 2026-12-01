import { QUIZ_MAX_OPTIONS, QUIZ_MIN_VERSES } from '../config/theme'
import { shuffle } from './shuffle'

export const OPTION_LETTERS = ['A', 'B', 'C', 'D']

/** Identidade da referência bíblica, ignorando a versão. */
export function verseReferenceId(verse) {
  const reference = verse?.reference
  if (reference && reference.bookId != null) {
    return `${reference.bookId}:${reference.chapter}:${reference.verse}`
  }
  return verse?.referenceLabel ?? ''
}

export function countDistinctReferences(verses = []) {
  return new Set(verses.map(verseReferenceId)).size
}

/**
 * O quiz só faz sentido com 3 referências distintas: duas versões do mesmo
 * versículo não podem aparecer como opções diferentes.
 */
export function hasEnoughQuizVerses(verses = []) {
  return countDistinctReferences(verses) >= QUIZ_MIN_VERSES
}

/**
 * Monta as opções do Quiz (SPEC 10.6 / P3 / P24).
 *
 * - Exige pelo menos 3 referências distintas.
 * - Total de opções = min(4, candidatos + 1).
 * - Distratores nunca repetem a referência do alvo, mesmo em outra versão.
 * - Sempre embaralhado; as letras são atribuídas após o embaralhamento.
 */
export function buildQuizOptions(target, verses = []) {
  if (!target || !Array.isArray(verses)) return []

  const targetReference = verseReferenceId(target)
  const others = verses.filter(
    (verse) =>
      verse.id !== target.id && verseReferenceId(verse) !== targetReference,
  )

  if (others.length < QUIZ_MIN_VERSES - 1) return []

  const optionCount = Math.min(QUIZ_MAX_OPTIONS, others.length + 1)
  const distractorCount = optionCount - 1
  const distractors = shuffle(others).slice(0, distractorCount)

  return shuffle([target, ...distractors]).map((verse, index) => ({
    verseId: verse.id,
    referenceLabel: verse.referenceLabel,
    translation: verse.translation ?? null,
    text: verse.fullText,
    letter: OPTION_LETTERS[index] ?? String(index + 1),
  }))
}

export function getQuizOptionCount(total) {
  return Math.min(QUIZ_MAX_OPTIONS, Math.max(0, total))
}
