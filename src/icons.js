import { ICONS } from './icon-catalog.js'

export const ICON_NAMES = Object.keys(ICONS)

// Builds an SVG node for a catalog icon. Uses createElementNS so it works in
// any document (including jsdom) instead of innerHTML.
export function renderIcon(name, size = 20, color = null) {
  const doc = document
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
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
  for (const [tag, attrs] of ICONS[name] || ICONS.folder) {
    const child = doc.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [key, value] of Object.entries(attrs)) child.setAttribute(key, String(value))
    svg.append(child)
  }
  return svg
}
