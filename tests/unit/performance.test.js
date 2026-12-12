import { describe, expect, it } from 'vitest'
import { integrate } from '../../src/integration.js'
import { defaultState, loadState, saveState } from '../../src/storage.js'

function memoryStorage() {
  const map = new Map()
  return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) }
}

describe('performance', () => {
  it('loads a large preference store quickly', () => {
    const styles = {}
    for (let i = 0; i < 500; i++) styles['workspace-' + i] = { kind: 'icon', value: 'rocket', color: '#8b5cf6' }
    const storage = memoryStorage()
    saveState({ ...defaultState(), styles }, storage)
    const start = performance.now()
    const state = loadState(storage)
    const elapsed = performance.now() - start
    expect(Object.keys(state.styles)).toHaveLength(500)
    expect(elapsed).toBeLessThan(100)
  })

  it('initializes and decorates 300 rows within budget', () => {
    for (let i = 0; i < 300; i++) {
      document.body.insertAdjacentHTML('beforeend',
        `<div data-row-key="workspace:w${i}"><span><svg></svg></span><span>Project ${i}</span></div>`)
    }
    const styles = {}
    for (let i = 0; i < 300; i++) styles['w' + i] = { kind: 'icon', value: 'rocket', color: null }
    const ctx = { contextMenus: { register: () => () => {} } }
    const start = performance.now()
    const integration = integrate(ctx, {
      get: id => styles[id],
      render: () => document.createElement('span'),
      open: () => {},
      label: () => 'Customize Project',
    })
    const elapsed = performance.now() - start
    expect(document.querySelectorAll('[data-dsh-project-icon-wrapper]')).toHaveLength(300)
    // Engineering target is 50 ms; jsdom in CI gets headroom.
    expect(elapsed).toBeLessThan(200)
    integration.dispose()
    document.body.innerHTML = ''
  })
})
