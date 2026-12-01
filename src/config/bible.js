export const BIBLE_API_BASE = 'https://bolls.life'

/**
 * Traduções disponíveis na API pública (bolls.life).
 *
 * A ordem desta lista é a ordem exibida no seletor e o primeiro item é o
 * padrão da aplicação. Apenas traduções com o texto completo foram incluídas
 * (as marcadas como `ablated` na API foram deliberadamente omitidas).
 */
export const BIBLE_TRANSLATIONS = [
  { id: 'ARA', label: 'ARA', name: 'Almeida Revista e Atualizada' },
  { id: 'NAA', label: 'NAA', name: 'Nova Almeida Atualizada' },
  { id: 'NTLH', label: 'NTLH', name: 'Nova Tradução na Linguagem de Hoje' },
  { id: 'VFL', label: 'VFL', name: 'Versão Fácil de Ler' },
  { id: 'NVT', label: 'NVT', name: 'Nova Versão Transformadora' },
  { id: 'ARC09', label: 'ARC', name: 'Almeida Revista e Corrigida' },
  { id: 'ACF11', label: 'ACF', name: 'Almeida Corrigida Fiel' },
]

export const DEFAULT_TRANSLATION = BIBLE_TRANSLATIONS[0].id

/** Compatibilidade com o nome antigo (tradução fixa). */
export const BIBLE_TRANSLATION = DEFAULT_TRANSLATION

const TRANSLATION_BY_ID = Object.fromEntries(
  BIBLE_TRANSLATIONS.map((translation) => [translation.id, translation]),
)

export function isKnownTranslation(id) {
  return Boolean(id && TRANSLATION_BY_ID[id])
}

/** Nunca devolve um id desconhecido: cai no padrão. */
export function normalizeTranslation(id) {
  return isKnownTranslation(id) ? id : DEFAULT_TRANSLATION
}

export function getTranslation(id) {
  return TRANSLATION_BY_ID[normalizeTranslation(id)]
}

/** Rótulo curto (usado em etiquetas e chips). */
export function translationLabel(id) {
  return getTranslation(id).label
}

/** Opções para o componente Select. */
export function translationOptions() {
  return BIBLE_TRANSLATIONS.map((translation) => ({
    value: translation.id,
    label: `${translation.label} — ${translation.name}`,
  }))
}

export const REQUEST_TIMEOUT_MS = 12000
export const REQUEST_RETRIES = 1
