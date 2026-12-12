import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { integrate } from '../../src/integration.js'
import { defaultStyle } from '../../src/storage.js'

function row(id) {
  const el = document.createElement('div')
  el.dataset.rowKey = 'workspace:' + id
  el.innerHTML = '<span><svg class="native"></svg></span><span class="title">Project</span>'
  document.body.append(el)
  return el
}

let active = []

function setup(styles = {}) {
  const cleanup = vi.fn()
  const registered = []
  const ctx = {
    contextMenus: {
      register: vi.fn(options => { registered.push(options); return cleanup }),
    },
  }
  const api = {
    get: id => styles[id],
    render: () => {
      const span = document.createElement('span')
      span.className = 'rendered'
      return span
    },
    open: vi.fn(),
    label: () => 'Customize Project',
  }
  const integration = integrate(ctx, api)
  active.push(integration)
  return { integration, api, registered, cleanup }
}

describe('integration', () => {
  beforeEach(() => { document.body.innerHTML = '' })
  afterEach(() => { for (const integration of active) integration.dispose(); active = [] })

  it('registers one workspace menu entry', () => {
    const { registered, api } = setup()
    expect(registered).toHaveLength(1)
    expect(registered[0]).toMatchObject({ target: 'workspace', order: 100 })
    const items = registered[0].resolve({ workspaceId: 'abc', displayTitle: 'Title' })
    expect(items[0].label).toBe('Customize Project')
    expect(registered[0].resolve({})).toEqual([])
    items[0].run()
    expect(api.open).toHaveBeenCalledWith('abc', 'Title')
  })

  it('decorates only customized rows and restores on dispose', () => {
    const el = row('abc')
    const { integration } = setup({ abc: { kind: 'icon', value: 'rocket', color: '#ff0000' } })
    expect(el.querySelector('[data-dsh-project-icon-wrapper]')).not.toBeNull()
    expect(el.querySelector('svg.native').hasAttribute('data-dsh-project-hidden')).toBe(true)
    integration.dispose()
    active = active.filter(item => item !== integration)
    expect(el.querySelector('[data-dsh-project-icon-wrapper]')).toBeNull()
    expect(el.querySelector('svg.native').hasAttribute('data-dsh-project-hidden')).toBe(false)
  })

  it('leaves default rows untouched', () => {
    document.body.append(row('plain'))
    setup({ plain: defaultStyle() })
    expect(document.querySelector('[data-dsh-project-icon-wrapper]')).toBeNull()
  })

  it('keeps the title and click target intact', () => {
    const el = row('abc')
    let clicked = 0
    el.addEventListener('click', () => clicked++)
    setup({ abc: { kind: 'emoji', value: '🚀', color: null } })
    el.querySelector('.title').click()
    expect(clicked).toBe(1)
    expect(el.querySelector('.title').textContent).toBe('Project')
  })

  it('re-decorates rows re-rendered by the host', async () => {
    setup({ abc: { kind: 'emoji', value: '🚀', color: null } })
    document.body.append(row('abc'))
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(document.querySelector('[data-dsh-project-icon-wrapper]')).not.toBeNull()
  })

  it('settles after one pass instead of looping on its own mutations', async () => {
    document.body.append(row('abc'))
    const { integration } = setup({ abc: { kind: 'icon', value: 'rocket', color: null } })
    const render = vi.spyOn(integration, 'refresh')
    await new Promise(resolve => setTimeout(resolve, 20))
    expect(render).not.toHaveBeenCalled()
    expect(document.querySelectorAll('[data-dsh-project-icon-wrapper]')).toHaveLength(1)
  })
})
