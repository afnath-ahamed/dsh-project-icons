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

// DSH renders contextMenu.icon slots with React, so the slot component must
// return a React element, not a raw DOM node. React comes from the module
// factory's require argument; when it is unavailable we skip the icon instead
// of throwing, so the menu entry itself always survives.
function glyph(React, d) {
  return function Glyph() {
    return React.createElement('svg', {
      viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': 'true',
      style: { display: 'block' },
    }, React.createElement('path', {
      d, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3,
      strokeLinecap: 'round', strokeLinejoin: 'round',
    }))
  }
}

function registerMenuIcon(ctx, React) {
  if (!React || typeof React.createElement !== 'function') return
  const slots = ctx.slots !== undefined
    ? ctx.slots
    : (typeof ctx.get === 'function' ? ctx.get('slots') : undefined)
  if (slots === undefined || slots === null) return
  const CustomizeMenuIcon = glyph(
    React,
    'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
  )
  try {
    slots.inject('contextMenu.icon', function* () {
      yield slots.register(
        { name: 'contextMenu.icon', key: 'dsh-project-icons.edit' },
        CustomizeMenuIcon,
      )
    })
  } catch (e) {
    console.error('[dsh-project-icons] icon slot registration failed', e)
  }
}

function plugin(ctx, React) {
  let state = loadState()
  let integration

  registerMenuIcon(ctx, React)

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

export function apply(ctx, React) {
  ctx.effect(() => plugin(ctx, React), 'dsh-project icons')
}

if (typeof window !== 'undefined' && window.__ModuleLoader__) {
  window.__ModuleLoader__.load({
    id: PLUGIN_ID,
    factory(require) {
      let React
      try {
        React = typeof require === 'function' ? require('react') : undefined
      } catch {
        React = undefined
      }
      return { inject: ['contextMenus', 'slots'], apply: ctx => apply(ctx, React) }
    },
  })
}
