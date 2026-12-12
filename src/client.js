import CSS from './picker.css'
import { ICON_NAMES } from './icons.js'
import { integrate } from './integration.js'
import { openPicker } from './picker.js'
import { renderStyle } from './render.js'
import {
  defaultStyle, exportState, loadState, parseImport, saveState, setStyle,
} from './storage.js'

const PLUGIN_ID = 'dsh-project-icons'

function detectLanguage(state) {
  if (state.language === 'en' || state.language === 'zh') return state.language
  const ui = document.documentElement?.lang || navigator.language || 'en'
  return /^zh/i.test(ui) ? 'zh' : 'en'
}

function download(text) {
  const blob = new Blob([text], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `dsh-project-icons-${new Date().toISOString().slice(0, 10)}.json`
  document.body.append(link)
  link.click()
  setTimeout(() => {
    link.remove()
    URL.revokeObjectURL(url)
  }, 1000)
}

// Builds an SVG glyph node for a contextMenu.icon slot. Mirrors the pattern
// used by @sevenjustin/dsh-session-delete so DSH renders it natively.
function glyph(d) {
  return function Glyph() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', '0 0 16 16')
    svg.setAttribute('width', '16')
    svg.setAttribute('height', '16')
    svg.setAttribute('fill', 'none')
    svg.setAttribute('stroke', 'currentColor')
    svg.setAttribute('stroke-width', '1.5')
    svg.setAttribute('stroke-linecap', 'round')
    svg.setAttribute('stroke-linejoin', 'round')
    svg.setAttribute('aria-hidden', 'true')
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', d)
    svg.append(path)
    return svg
  }
}

function plugin(ctx) {
  let state = loadState()
  let integration

  // Icon for the "Customize Project" context menu item: folder-with-wand.
  // Matches the visual language of native menu items (Rename, Archive, Delete).
  const CustomizeMenuIcon = glyph(
    'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
  )

  // Register contextMenu.icon slot safely: get slots, wrap in try/catch,
  // use a generator function (required by DSH slot API).
  const slots = ctx.slots !== undefined ? ctx.slots : ctx.get('slots')
  if (slots !== undefined && slots !== null) {
    try {
      slots.inject('contextMenu.icon', function* () {
        yield slots.register({ name: 'contextMenu.icon', key: 'dsh-project-icons.edit' }, CustomizeMenuIcon)
      })
    } catch (e) {
      console.error('[dsh-project-icons] icon slot registration failed', e)
    }
  }

  const styleEl = document.createElement('style')
  styleEl.setAttribute('data-plugin-css', PLUGIN_ID)
  styleEl.textContent = CSS
  document.head.append(styleEl)

  const api = {
    get: workspaceId => state.styles[workspaceId],
    render: renderStyle,
    refresh: () => integration.refresh(),
    label: () => (detectLanguage(state) === 'zh' ? '自定义项目' : 'Customize Project'),
    open(workspaceId, title) {
      openPicker({
        title,
        style: state.styles[workspaceId] || defaultStyle(),
        state,
        lang: detectLanguage(state),
        icons: ICON_NAMES,
        render: renderStyle,
        save(style, prefs) {
          state = saveState(setStyle(prefs, workspaceId, style))
          integration.refresh()
        },
        backup: async () => download(exportState(state)),
        restore: async file => {
          const next = parseImport(await file.text())
          const ask = detectLanguage(state) === 'zh'
            ? '导入将替换当前全部项目图标设置。继续？'
            : 'Importing replaces all current project icon settings. Continue?'
          if (!window.confirm(ask)) return false
          state = saveState(next)
          integration.refresh()
          return true
        },
      })
    },
  }

  integration = integrate(ctx, api)
  return () => {
    integration.dispose()
    styleEl.remove()
  }
}

export function apply(ctx) {
  ctx.effect(() => plugin(ctx), 'dsh-project icons')
}

if (typeof window !== 'undefined' && window.__ModuleLoader__) {
  window.__ModuleLoader__.load({
    id: PLUGIN_ID,
    factory() {
      return { inject: ['contextMenus', 'slots'], apply }
    },
  })
}
