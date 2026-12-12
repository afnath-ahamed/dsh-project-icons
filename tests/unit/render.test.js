import { describe, expect, it } from 'vitest'
import { ICON_NAMES } from '../../src/icons.js'
import { renderStyle } from '../../src/render.js'

describe('render', () => {
  it('ships a useful catalog without duplicates', () => {
    expect(ICON_NAMES.length).toBeGreaterThan(200)
    expect(new Set(ICON_NAMES).size).toBe(ICON_NAMES.length)
    expect(ICON_NAMES).toContain('rocket')
  })

  it('renders a default folder with optional color', () => {
    expect(renderStyle(undefined).dataset.dshProjectIcon).toBe('folder')
    expect(renderStyle({ kind: 'default', value: '', color: '#ff0000' }).getAttribute('stroke')).toBe('#ff0000')
  })

  it('renders icons with the chosen color', () => {
    const svg = renderStyle({ kind: 'icon', value: 'rocket', color: '#8b5cf6' }, 16)
    expect(svg.tagName.toLowerCase()).toBe('svg')
    expect(svg.getAttribute('width')).toBe('16')
    expect(svg.getAttribute('stroke')).toBe('#8b5cf6')
    expect(svg.querySelectorAll('path').length).toBeGreaterThan(0)
  })

  it('falls back to the folder for unknown icons', () => {
    const svg = renderStyle({ kind: 'icon', value: 'does-not-exist', color: null })
    expect(svg.dataset.dshProjectIcon).toBe('icon')
    expect(svg.querySelectorAll('path').length).toBeGreaterThan(0)
  })

  it('renders emoji and images safely', () => {
    const emoji = renderStyle({ kind: 'emoji', value: '🚀', color: null })
    expect(emoji.textContent).toBe('🚀')
    const img = renderStyle({ kind: 'image', value: 'data:image/png;base64,AAAA', color: null, round: true })
    expect(img.tagName).toBe('IMG')
    expect(img.className).toContain('dsh-project-icon-round')
  })
})
