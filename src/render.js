import { renderIcon } from './icons.js'

// Renders an appearance to a detached DOM node. Falls back to the native
// folder icon when anything is unknown, so a bad preference is harmless.
export function renderStyle(style, size = 18) {
  const kind = style?.kind
  if (kind === 'icon' && style.value) {
    const svg = renderIcon(style.value, size, style.color)
    svg.setAttribute('data-dsh-project-icon', kind)
    return svg
  }
  if (kind === 'emoji' && style.value) {
    const span = document.createElement('span')
    span.className = 'dpi-emoji'
    span.style.fontSize = Math.round(size * 0.85) + 'px'
    span.style.lineHeight = '1'
    span.textContent = style.value
    span.setAttribute('data-dsh-project-icon', kind)
    return span
  }
  if (kind === 'image' && style.value) {
    const img = document.createElement('img')
    img.className = 'dsh-project-icon-image' + (style.round ? ' dsh-project-icon-round' : '')
    img.width = size
    img.height = size
    img.alt = ''
    img.decoding = 'async'
    img.src = style.value
    img.setAttribute('data-dsh-project-icon', kind)
    return img
  }
  const svg = renderIcon('folder', size, style?.color || null)
  svg.setAttribute('data-dsh-project-icon', 'folder')
  return svg
}
