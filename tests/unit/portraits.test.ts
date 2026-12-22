import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { initialsOf, portraitOf, portraits } from '../../src/lib/portraits'
import type { Official } from '../../src/lib/types'

const officials = readdirSync('data/officials')
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => JSON.parse(readFileSync(`data/officials/${f}`, 'utf8')) as Official[])
const dims = (src: string) => {
  const b = readFileSync(`public${src}`)
  expect(b.toString('ascii', 8, 16)).toBe('WEBPVP8 ')
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
}

describe('portraits', () => {
  it.each(Object.entries(portraits))('%s: roster person, local file, real size, source and licence', (personId, p) => {
    expect(officials.some((o) => o.personId === personId)).toBe(true)
    expect(existsSync(`public${p.src}`)).toBe(true)
    expect(dims(p.src)).toEqual([p.width, p.height])
    for (const u of [p.sourceUrl, p.licenseUrl]) expect(u).toMatch(/^https:\/\//)
    expect(p.author && p.license).toBeTruthy()
  })
  it('no image ships without a credit entry', () => {
    const used = new Set(Object.values(portraits).map((p) => p.src))
    for (const f of readdirSync('public/officials')) expect(used.has(`/officials/${f}`), f).toBe(true)
  })
  it('unknown people have no portrait', () => {
    expect(portraitOf('nobody')).toBeUndefined()
    expect(portraitOf('constructor')).toBeUndefined()
  })
  it.each([
    ['Rogelio Neil P. Roque', 'RR'],
    ['Jose Manuel "Joeman" Alba', 'JA'],
    ['Mario B. Albarece Jr.', 'MA'],
    ['Florencio Tadiar Flores JR', 'FF'],
    ['Ñiño', 'Ñ'],
    ['', ''],
  ])('initials of %s are %s', (name, want) => expect(initialsOf(name)).toBe(want))
})
