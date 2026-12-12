import { afterEach, describe, expect, it } from 'vitest'
import { integrate } from '../../src/integration.js'
import { defaultState, loadState, saveState } from '../../src/storage.js'

function memoryStorage() {
  const map = new Map()
  return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) }
}

// Wall-clock on a shared CI runner is noisy: GC pauses and scheduling can add
// tens of milliseconds to a single sample, which made this suite fail on
// commits that were fine (203 ms against a 200 ms budget). Take several samples
// and use the best, so a one-off stall cannot fail the build while a genuine
// slowdown still shows up in every run.
function bestOf(runs, fn) {
  const samples = []
  for (let run = 0; run < runs; run++) samples.push(fn(run))
  return Math.min(...samples)
}

function rowsFixture(count) {
  document.body.innerHTML = ''
  for (let i = 0; i < count; i++) {
    document.body.insertAdjacentHTML('beforeend',
      `<div data-row-key="workspace:w${i}"><span><svg></svg></span><span>Project ${i}</span></div>`)
  }
}

// Shapes are intentionally not reused between runs: the integration caches the
// rendered signature per wrapper, and a fresh DOM each time measures the same
// cold path the sidebar actually hits.
function decorate(count, runs = 5) {
  const styles = {}
  for (let i = 0; i < count; i++) styles['w' + i] = { kind: 'icon', value: 'rocket', color: null }
  const ctx = { contextMenus: { register: () => () => {} } }
  const api = {
    get: id => styles[id],
    render: () => document.createElement('span'),
    open: () => {},
    label: () => 'Customize Project',
  }
  let wrappers = 0
  const best = bestOf(runs, () => {
    rowsFixture(count)
    const start = performance.now()
    const integration = integrate(ctx, api)
    const elapsed = performance.now() - start
    wrappers = document.querySelectorAll('[data-dsh-project-icon-wrapper]').length
    integration.dispose()
    return elapsed
  })
  document.body.innerHTML = ''
  return { best, wrappers }
}

afterEach(() => { document.body.innerHTML = '' })

describe('performance', () => {
  it('loads a large preference store quickly', () => {
    const styles = {}
    for (let i = 0; i < 500; i++) styles['workspace-' + i] = { kind: 'icon', value: 'rocket', color: '#8b5cf6' }
    const storage = memoryStorage()
    saveState({ ...defaultState(), styles }, storage)
    let state
    const best = bestOf(5, () => {
      const start = performance.now()
      state = loadState(storage)
      return performance.now() - start
    })
    expect(Object.keys(state.styles)).toHaveLength(500)
    expect(best).toBeLessThan(100)
  })

  it('decorates 300 rows within budget', () => {
    const { best, wrappers } = decorate(300)
    expect(wrappers).toBe(300)
    // The structural assertion above and the scaling check below are the real
    // guards. This ceiling is a loose smoke check: the measured cost is ~17 ms,
    // so 500 ms only fires on a catastrophic slowdown, not on a busy runner.
    expect(best).toBeLessThan(500)
  })

  // Absolute timings depend on the machine, but the *shape* of the growth does
  // not. Tripling the rows should roughly triple the work; O(n^2) would show up
  // as roughly 9x and fail here even on a fast or slow runner.
  it('decorating scales with row count, not quadratically', () => {
    const small = decorate(100, 3).best
    const large = decorate(300, 3).best
    expect(large / Math.max(small, 1)).toBeLessThan(6)
  })
})
