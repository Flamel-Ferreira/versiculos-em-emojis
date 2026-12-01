import { describe, expect, it } from 'vitest'
import emojiData from '@emoji-mart/data'
import ptMap from '../data/emojiPt.json'
import {
  mergePortuguese,
  normalizeEmojiKey,
  stripDiacritics,
} from './emojiPt'

function fixture() {
  return {
    emojis: {
      heart: {
        id: 'heart',
        name: 'Red Heart',
        keywords: ['love', 'red'],
        skins: [{ unified: '2764-FE0F' }],
      },
      dog: {
        id: 'dog',
        name: 'Dog Face',
        keywords: ['animal', 'dog'],
        skins: [{ unified: '1F436' }],
      },
      unknown: {
        id: 'unknown',
        name: 'Unknown',
        keywords: ['mystery'],
        skins: [{ unified: '1F999' }],
      },
    },
  }
}

const ptFixture = {
  emojis: {
    '2764': {
      label: 'coração vermelho',
      tags: ['amor', 'coração'],
    },
    '1f436': {
      label: 'rosto de cachorro',
      tags: ['animal', 'cachorro', 'rosto'],
    },
  },
}

describe('normalizeEmojiKey', () => {
  it('minúscula e remove seletores de variação', () => {
    expect(normalizeEmojiKey('2764-FE0F')).toBe('2764')
    expect(normalizeEmojiKey('1F468-200D-2764-FE0F')).toBe('1f468-200d-2764')
    expect(normalizeEmojiKey('1F3F3-FE0E')).toBe('1f3f3')
  })

  it('tolera valores vazios', () => {
    expect(normalizeEmojiKey(null)).toBe('')
    expect(normalizeEmojiKey(undefined)).toBe('')
  })
})

describe('stripDiacritics', () => {
  it('remove acentos sem alterar o restante', () => {
    expect(stripDiacritics('coração')).toBe('coracao')
    expect(stripDiacritics('África')).toBe('Africa')
  })
})

describe('mergePortuguese', () => {
  it('adiciona termos em português e mantém os termos em inglês', () => {
    const merged = mergePortuguese(fixture(), ptFixture)
    const heart = merged.emojis.heart.keywords

    expect(heart).toContain('love')
    expect(heart).toContain('red')
    expect(heart).toContain('coração')
    expect(heart).toContain('coracao')
    expect(heart).toContain('vermelho')
    expect(heart).toContain('amor')
  })

  it('separa palavras para a busca por prefixo do emoji-mart', () => {
    const merged = mergePortuguese(fixture(), ptFixture)
    const dog = merged.emojis.dog.keywords

    expect(dog).toContain('cachorro')
    expect(dog).toContain('rosto')
    expect(`,${dog.join(',')}`).toContain(',cachorro')
  })

  it('não duplica palavras já existentes nem as palavras vazias', () => {
    const merged = mergePortuguese(fixture(), ptFixture)
    const dog = merged.emojis.dog.keywords

    expect(dog.filter((word) => word === 'animal')).toHaveLength(1)
    expect(dog).not.toContain('de')
    expect(new Set(dog).size).toBe(dog.length)
  })

  it('remove o índice de busca em inglês para forçar a reconstrução', () => {
    const input = fixture()
    input.emojis.heart.search = ',red heart,love'
    const merged = mergePortuguese(input, ptFixture)

    expect(merged.emojis.heart).not.toHaveProperty('search')
  })

  it('não altera os dados originais', () => {
    const input = fixture()
    const merged = mergePortuguese(input, ptFixture)

    expect(input.emojis.heart.keywords).toEqual(['love', 'red'])
    expect(merged.emojis.heart.keywords).not.toBe(input.emojis.heart.keywords)
  })

  it('mantém intactos os emojis sem tradução', () => {
    const input = fixture()
    const merged = mergePortuguese(input, ptFixture)

    expect(merged.emojis.unknown).toBe(input.emojis.unknown)
  })
})

describe('dados reais em português', () => {
  const merged = mergePortuguese(emojiData, ptMap)

  it('cobre todos os emojis do emoji-mart', () => {
    expect(Object.keys(merged.emojis)).toHaveLength(
      Object.keys(emojiData.emojis).length,
    )
  })

  it('permite buscar emojis comuns em português', () => {
    const expectations = [
      ['dog', 'cachorro'],
      ['fire', 'fogo'],
      ['pray', 'rezar'],
      ['heart', 'coração'],
      ['heart', 'coracao'],
      ['book', 'livro'],
      ['sheep', 'ovelha'],
      ['rocket', 'foguete'],
    ]

    for (const [id, term] of expectations) {
      expect(merged.emojis[id]?.keywords).toContain(term)
    }
  })

  it('continua permitindo a busca em inglês', () => {
    for (const id of ['dog', 'fire']) {
      for (const keyword of emojiData.emojis[id].keywords) {
        expect(merged.emojis[id].keywords).toContain(keyword)
      }
    }

    expect(merged.emojis.dog.name).toBe(emojiData.emojis.dog.name)
  })
})
