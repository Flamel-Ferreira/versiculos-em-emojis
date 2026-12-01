/**
 * Gera `src/data/emojiPt.json` a partir do emojibase-data (MIT).
 *
 * O arquivo é enxuto de propósito: apenas hexcode, rótulo e tags em português,
 * e somente para emojis que existem no conjunto do emoji-mart usado pelo app.
 *
 * Uso: npm run emoji:pt
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const EMOJIBASE_SOURCE =
  'https://cdn.jsdelivr.net/npm/emojibase-data@18.0.0/pt/data.json'
const EMOJI_MART_DATA = 'node_modules/@emoji-mart/data/sets/15/native.json'
const OUTPUT = 'src/data/emojiPt.json'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** Minúsculo e sem seletores de variação, igual ao `unified` do emoji-mart. */
function normalizeKey(value) {
  return String(value ?? '')
    .toLowerCase()
    .split('-')
    .filter((part) => part && part !== 'fe0f' && part !== 'fe0e')
    .join('-')
}

async function main() {
  const emojiMart = JSON.parse(
    await readFile(path.join(root, EMOJI_MART_DATA), 'utf8'),
  )

  const available = new Set(
    Object.values(emojiMart.emojis)
      .map((emoji) => normalizeKey(emoji.skins?.[0]?.unified))
      .filter(Boolean),
  )

  const response = await fetch(EMOJIBASE_SOURCE)
  if (!response.ok) {
    throw new Error(
      `Falha ao baixar ${EMOJIBASE_SOURCE}: ${response.status} ${response.statusText}`,
    )
  }

  const entries = await response.json()
  const emojis = {}
  let skipped = 0

  for (const entry of entries) {
    const key = normalizeKey(entry.hexcode)
    const label = typeof entry.label === 'string' ? entry.label.trim() : ''

    if (!key || !label || !available.has(key)) {
      skipped += 1
      continue
    }

    emojis[key] = {
      label,
      tags: Array.isArray(entry.tags)
        ? entry.tags.filter((tag) => typeof tag === 'string' && tag.trim())
        : [],
    }
  }

  const output = {
    source: 'emojibase-data@18.0.0',
    license: 'MIT',
    emojis,
  }

  const target = path.join(root, OUTPUT)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, `${JSON.stringify(output)}\n`, 'utf8')

  const matched = Object.keys(emojis).length
  const bytes = Buffer.byteLength(JSON.stringify(output))
  console.log(
    `emojiPt.json: ${matched}/${available.size} emojis do emoji-mart com dados em pt (${skipped} entradas ignoradas, ${(bytes / 1024).toFixed(0)} kB).`,
  )
}

await main()
