import { describe, expect, it } from 'vitest'
import {
  createVerse,
  normalizeVerse,
  referenceIdentityKey,
  reviseVerse,
  verseIdentityKey,
} from './verseSchema'

const TEXT = 'No princípio Deus criou'

function makeSegments() {
  return [
    {
      id: 'seg-1',
      startToken: 0,
      endToken: 1,
      text: 'No princípio',
      emoji: '🌍',
      colorId: 'sky',
      label: 'Origem',
    },
    {
      id: 'seg-2',
      startToken: 2,
      endToken: 3,
      text: 'Deus criou',
      emoji: '🙌',
      colorId: 'amber',
      label: 'Ação',
    },
  ]
}

function makeRawVerse({ id = 'v1', translation } = {}) {
  const verse = createVerse({
    bookId: 1,
    chapter: 1,
    verse: 1,
    text: TEXT,
    segments: makeSegments(),
    translation: 'ARA',
  })

  return { ...verse, id, ...(translation ? { translation } : {}) }
}

describe('identidade do versículo', () => {
  it('distingue a mesma referência em versões diferentes', () => {
    const ara = makeRawVerse({ id: 'a' })
    const ntlh = makeRawVerse({ id: 'b', translation: 'NTLH' })

    expect(verseIdentityKey(ara)).not.toBe(verseIdentityKey(ntlh))
    expect(referenceIdentityKey(ara.reference, 'ARA')).toBe(
      verseIdentityKey(ara),
    )
  })

  it('normaliza versões desconhecidas para o padrão', () => {
    const semVersao = makeRawVerse({ id: 'c' })
    delete semVersao.translation

    expect(verseIdentityKey(semVersao)).toBe(
      referenceIdentityKey(semVersao.reference, 'ARA'),
    )
  })
})

describe('normalizeVerse', () => {
  it('assume ARA quando a versão não está presente', () => {
    const raw = makeRawVerse()
    delete raw.translation

    expect(normalizeVerse(raw).translation).toBe('ARA')
  })

  it('preserva versões conhecidas', () => {
    expect(normalizeVerse(makeRawVerse({ translation: 'NTLH' })).translation).toBe(
      'NTLH',
    )
  })

  it('cai em ARA quando a versão é inválida', () => {
    expect(
      normalizeVerse(makeRawVerse({ translation: 'XYZ' })).translation,
    ).toBe('ARA')
  })
})

describe('reviseVerse', () => {
  it('recalcula texto e trechos sem tocar em id, progresso ou criação', () => {
    const verse = makeRawVerse({ id: 'v1' })
    const patch = reviseVerse(verse, {
      reference: verse.reference,
      translation: 'NTLH',
      text: 'No começo Deus criou',
      segments: verse.segments,
    })

    expect(patch.translation).toBe('NTLH')
    expect(patch.tokens).toEqual(['No', 'começo', 'Deus', 'criou'])
    expect(patch.segments[0].text).toBe('No começo')
    expect(patch.segments.map((segment) => segment.id)).toEqual([
      'seg-1',
      'seg-2',
    ])
    expect(patch).not.toHaveProperty('id')
    expect(patch).not.toHaveProperty('progress')
    expect(patch).not.toHaveProperty('createdAt')
  })

  it('atualiza a referência quando ela muda', () => {
    const verse = makeRawVerse({ id: 'v1' })
    const patch = reviseVerse(verse, {
      reference: { bookId: 43, chapter: 3, verse: 16 },
      translation: 'ARA',
      text: TEXT,
      segments: verse.segments,
    })

    expect(patch.referenceLabel).toBe('João 3:16')
    expect(patch.reference.bookName).toBe('João')
  })
})
