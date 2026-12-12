import { ICONS } from './icon-catalog.js'

export const ICON_NAMES = Object.keys(ICONS)

const SVG_NS = 'http://www.w3.org/2000/svg'
// Compact catalog rows are "tag|k=v,k=v;tag|..." — decode once per icon then
// cache, so opening the picker or re-rendering a row costs no parsing.
const decoded = new Map()

function decode(name) {
  const cached = decoded.get(name)
  if (cached !== undefined) return cached
  const source = ICONS[name]
  if (source === undefined) return null
  const children = source.split(';').map(segment => {
    const bar = segment.indexOf('|')
    const tag = bar < 0 ? segment : segment.slice(0, bar)
    const attrs = {}
    if (bar >= 0) {
      for (const pair of segment.slice(bar + 1).split(',')) {
        const at = pair.indexOf('=')
        if (at <= 0) continue
        attrs[pair.slice(0, at)] = pair.slice(at + 1)
      }
    }
    return [tag, attrs]
  })
  decoded.set(name, children)
  return children
}

// Builds an SVG node for a catalog icon. Uses createElementNS so it works in
// any document (including jsdom) instead of innerHTML.
export function renderIcon(name, size = 20, color = null) {
  const doc = document
  const svg = doc.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('xmlns', SVG_NS)
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', color || 'currentColor')
  svg.setAttribute('stroke-width', '2')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('focusable', 'false')
  for (const [tag, attrs] of decode(name) || decode('folder') || []) {
    const child = doc.createElementNS(SVG_NS, tag)
    for (const key in attrs) child.setAttribute(key, attrs[key])
    svg.append(child)
  }
  return svg
}
