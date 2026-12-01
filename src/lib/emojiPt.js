/**
 * Busca de emojis em português.
 *
 * O `@emoji-mart/data` só traz nomes e palavras-chave em inglês. Este módulo
 * mescla os termos em pt-BR (gerados por `npm run emoji:pt`) aos `keywords`
 * existentes, sem remover o inglês.
 */

const STOPWORDS = new Set([
  'a',
  'as',
  'o',
  'os',
  'ao',
  'aos',
  'à',
  'às',
  'de',
  'da',
  'das',
  'do',
  'dos',
  'e',
  'em',
  'na',
  'nas',
  'no',
  'nos',
  'num',
  'numa',
  'por',
  'para',
  'pra',
  'com',
  'sem',
  'que',
  'um',
  'uma',
  'uns',
  'umas',
])

/** Minúsculo e sem seletores de variação, igual ao `unified` do emoji-mart. */
export function normalizeEmojiKey(value) {
  return String(value ?? '')
    .toLowerCase()
    .split('-')
    .filter((part) => part && part !== 'fe0f' && part !== 'fe0e')
    .join('-')
}

export function stripDiacritics(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

function addTerms(keywords, seen, value) {
  const raw = String(value ?? '')
    .toLowerCase()
    .trim()

  if (!raw) return

  // O emoji-mart procura o início de cada entrada separada por vírgula.
  // Por isso cada palavra vira uma palavra-chave própria, com e sem acento.
  for (const variant of [raw, stripDiacritics(raw)]) {
    const words = variant
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean)

    for (const word of words) {
      if (word.length < 2 || STOPWORDS.has(word) || seen.has(word)) continue
      seen.add(word)
      keywords.push(word)
    }
  }
}

/**
 * Devolve uma cópia dos dados do emoji-mart com os termos em português
 * anexados aos `keywords`. O objeto original não é alterado.
 */
export function mergePortuguese(data, ptMap) {
  const sourceEmojis = data?.emojis
  const ptEmojis = ptMap?.emojis

  if (!sourceEmojis || !ptEmojis) return data

  const emojis = {}

  for (const [id, emoji] of Object.entries(sourceEmojis)) {
    const key = normalizeEmojiKey(emoji.skins?.[0]?.unified)
    const pt = key ? ptEmojis[key] : null

    if (!pt) {
      emojis[id] = emoji
      continue
    }

    // Remove o índice de busca em inglês que o emoji-mart possa ter gravado,
    // para que ele seja reconstruído com os novos termos.
    const { search: _search, ...base } = emoji
    const keywords = [...(emoji.keywords ?? [])]
    const seen = new Set(keywords.map((keyword) => String(keyword).toLowerCase()))

    addTerms(keywords, seen, pt.label)
    for (const tag of pt.tags ?? []) addTerms(keywords, seen, tag)

    emojis[id] = { ...base, keywords }
  }

  return { ...data, emojis }
}

let loadPromise = null

/**
 * Carrega o mapa pt-BR sob demanda e devolve os dados mesclados.
 * A promessa e o resultado são compartilhados entre todos os pickers.
 */
export function loadPortugueseEmojiData(data) {
  if (!loadPromise) {
    loadPromise = import('../data/emojiPt.json')
      .then((module) => mergePortuguese(data, module.default ?? module))
      .catch((error) => {
        loadPromise = null
        throw error
      })
  }

  return loadPromise
}
