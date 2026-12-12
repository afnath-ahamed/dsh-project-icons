import { describe, expect, it } from 'vitest'
import {
  MAX_IMAGE_BYTES, STORAGE_KEY, defaultState, exportState, loadState, normalizeState,
  normalizeStyle, parseImport, saveState, setStyle,
} from '../../src/storage.js'

const image = 'data:image/png;base64,' + 'A'.repeat(1000)

function memoryStorage() {
  const map = new Map()
  return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), map }
}

describe('storage', () => {
  it('starts empty', () => {
    expect(defaultState()).toEqual({ schemaVersion: 1, styles: {}, favorites: [], recent: [], colors: [], language: 'auto' })
  })

  it('round-trips through localStorage', () => {
    const storage = memoryStorage()
    const state = setStyle(defaultState(), 'abc', { kind: 'icon', value: 'rocket', color: '#8B5CF6' })
    saveState(state, storage)
    expect(loadState(storage).styles.abc).toEqual({ kind: 'icon', value: 'rocket', color: '#8b5cf6' })
  })

  it('survives corrupted storage', () => {
    const storage = memoryStorage()
    storage.setItem(STORAGE_KEY, '{not json')
    expect(loadState(storage)).toEqual(defaultState())
  })

  it('drops unknown and malformed styles', () => {
    const state = normalizeState({
      styles: {
        a: { kind: 'icon', value: 'rocket', color: 'red' },
        b: { kind: 'nonsense', value: 'x' },
        c: { kind: 'image', value: 'https://evil.example/x.png' },
        d: { kind: 'emoji', value: '🚀' },
      },
      favorites: ['rocket', 42, 'rocket'],
      colors: ['#ff0000', 'nope'],
      language: 'klingon',
    })
    expect(state.styles.a).toEqual({ kind: 'icon', value: 'rocket', color: null })
    expect(state.styles.b).toBeUndefined()
    expect(state.styles.c).toBeUndefined()
    expect(state.styles.d.kind).toBe('emoji')
    expect(state.favorites).toEqual(['rocket'])
    expect(state.colors).toEqual(['#ff0000'])
    expect(state.language).toBe('auto')
  })

  it('rejects oversized images and enforces the total budget', () => {
    expect(normalizeStyle({ kind: 'image', value: 'data:image/png;base64,' + 'A'.repeat(MAX_IMAGE_BYTES * 2) })).toBeNull()
    const big = 'data:image/png;base64,' + 'A'.repeat(20 * 1024)
    const styles = {}
    for (let i = 0; i < 100; i++) styles['w' + i] = { kind: 'image', value: big }
    const total = Object.values(normalizeState({ styles }).styles)
      .reduce((sum, s) => sum + s.value.length, 0)
    expect(total).toBeLessThanOrEqual(1.5 * 1024 * 1024)
  })

  it('removes a style when reset to default', () => {
    const state = setStyle(defaultState(), 'abc', { kind: 'icon', value: 'rocket', color: null })
    expect(setStyle(state, 'abc', { kind: 'default', value: '', color: null }).styles.abc).toBeUndefined()
  })

  it('exports and imports', () => {
    const state = setStyle(defaultState(), 'abc', { kind: 'emoji', value: '🚀', color: null })
    const imported = parseImport(exportState(state))
    expect(imported.styles.abc).toEqual({ kind: 'emoji', value: '🚀', color: null })
  })

  it('rejects invalid imports', () => {
    expect(() => parseImport('nope')).toThrow('invalid-json')
    expect(() => parseImport('{"hello":1}')).toThrow('invalid-format')
  })
})
