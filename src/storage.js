export const STORAGE_KEY = 'dsh-project-icons:state:v1'
export const SCHEMA_VERSION = 1
export const MAX_IMAGE_BYTES = 24 * 1024
export const MAX_TOTAL_IMAGE_BYTES = 1.5 * 1024 * 1024
const MAX_TEXT = 64 * 1024
const KINDS = new Set(['default', 'icon', 'emoji', 'image'])
const LANGUAGES = new Set(['auto', 'en', 'zh'])
const HEX = /^#[0-9a-f]{6}$/i

export function defaultState() {
  return { schemaVersion: SCHEMA_VERSION, styles: {}, favorites: [], recent: [], colors: [], language: 'auto' }
}

export function defaultStyle() {
  return { kind: 'default', value: '', color: null }
}

function strings(value, limit) {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter(v => typeof v === 'string' && v.length <= MAX_TEXT))].slice(0, limit)
}

// Accepts only known fields and clamps sizes. Never throws: bad entries are
// dropped so a corrupted store cannot break the sidebar.
export function normalizeStyle(raw) {
  if (!raw || typeof raw !== 'object' || !KINDS.has(raw.kind)) return null
  const kind = raw.kind
  const value = typeof raw.value === 'string' && raw.value.length <= MAX_IMAGE_BYTES * 3 ? raw.value : ''
  if ((kind === 'icon' || kind === 'emoji') && (value === '' || value.length > 64)) return null
  if (kind === 'image' && !/^data:image\/(png|jpeg|webp);base64,/.test(value)) return null
  if (kind === 'image' && value.length > MAX_IMAGE_BYTES * 1.5) return null
  const color = typeof raw.color === 'string' && HEX.test(raw.color) ? raw.color.toLowerCase() : null
  const style = { kind, value: kind === 'default' ? '' : value, color }
  if (kind === 'image' && raw.round === true) style.round = true
  return style
}

export function normalizeState(raw) {
  const state = defaultState()
  if (!raw || typeof raw !== 'object') return state
  if (raw.styles && typeof raw.styles === 'object') {
    let total = 0
    for (const [id, value] of Object.entries(raw.styles)) {
      if (typeof id !== 'string' || id.length === 0 || id.length > 256) continue
      const style = normalizeStyle(value)
      if (!style) continue
      if (style.kind === 'image') {
        total += style.value.length
        if (total > MAX_TOTAL_IMAGE_BYTES) continue
      }
      state.styles[id] = style
    }
  }
  state.favorites = strings(raw.favorites, 100)
  state.recent = strings(raw.recent, 20)
  state.colors = strings(raw.colors, 20).filter(c => HEX.test(c)).map(c => c.toLowerCase())
  state.language = LANGUAGES.has(raw.language) ? raw.language : 'auto'
  return state
}

export function loadState(storage = globalThis.localStorage) {
  try {
    const text = storage?.getItem(STORAGE_KEY)
    return text ? normalizeState(JSON.parse(text)) : defaultState()
  } catch {
    return defaultState()
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  const clean = normalizeState(state)
  storage?.setItem(STORAGE_KEY, JSON.stringify(clean))
  return clean
}

export function setStyle(state, workspaceId, style) {
  const next = { ...state, styles: { ...state.styles } }
  const clean = normalizeStyle(style)
  if (!clean || clean.kind === 'default') delete next.styles[workspaceId]
  else next.styles[workspaceId] = clean
  return next
}

export function exportState(state) {
  return JSON.stringify({ ...normalizeState(state), exportedAt: new Date().toISOString() }, null, 2)
}

// Throws with a user-facing reason when the file is not a usable export.
export function parseImport(text) {
  let raw
  try { raw = JSON.parse(text) } catch { throw new Error('invalid-json') }
  if (!raw || typeof raw !== 'object' || !raw.styles || typeof raw.styles !== 'object') throw new Error('invalid-format')
  return normalizeState(raw)
}
