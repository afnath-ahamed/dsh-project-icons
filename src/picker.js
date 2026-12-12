// UI is constructed on demand. All preferences remain drafts until Save.
const messages = {
  en: {
    heading: 'Customize project', language: 'Language', auto: 'Automatic', close: 'Close',
    icons: 'Icons', emoji: 'Emoji', image: 'Image', favorites: 'Favorites', source: 'Icon source',
    recent: 'Recent', all: 'All icons', category: 'Category', search: 'Search icons…',
    none: 'No matches. Try another search or category.', more: 'Show more',
    empty: 'Select an icon, then use the star beside the preview to save it here.',
    add: 'Add to favorites', remove: 'Remove from favorites', folder: 'Default folder',
    paste: 'Type or paste one emoji', invalidEmoji: 'Enter a single emoji.',
    upload: 'Choose an image', drop: 'or drop an image here', round: 'Circular crop',
    limits: 'PNG, JPEG or WebP · up to 5 MB and 16 megapixels. Cropped to a square on this device.',
    badImage: 'Could not read this image. Choose a smaller PNG, JPEG or WebP.',
    color: 'Icon color', system: 'System color', custom: 'Pick a custom color', hex: 'Hex color',
    badColor: 'Use a six-digit hex color, e.g. #8b5cf6.', recentColors: 'Recent colors',
    backup: 'Export saved settings', restore: 'Import settings', reset: 'Reset', cancel: 'Cancel', save: 'Save',
    error: 'Could not complete this action.', busy: 'Working…', saved: 'Saved settings exported.',
  },
  zh: {
    heading: '自定义项目', language: '语言', auto: '跟随系统', close: '关闭',
    icons: '图标', emoji: '表情', image: '图片', favorites: '收藏', source: '图标来源',
    recent: '最近使用', all: '全部图标', category: '分类', search: '搜索图标…',
    none: '没有匹配项，请尝试其他关键词或分类。', more: '显示更多',
    empty: '选择图标后，点击预览旁的星标即可收藏。', add: '添加收藏', remove: '取消收藏', folder: '默认文件夹',
    paste: '输入或粘贴一个表情', invalidEmoji: '请输入单个表情。',
    upload: '选择图片', drop: '或将图片拖放至此', round: '圆形裁剪',
    limits: 'PNG、JPEG 或 WebP · 不超过 5 MB 和 1600 万像素。在本机裁剪为正方形。',
    badImage: '无法读取图片，请选择较小的 PNG、JPEG 或 WebP 图片。',
    color: '图标颜色', system: '系统颜色', custom: '自定义颜色', hex: '十六进制颜色',
    badColor: '请输入六位十六进制颜色，例如 #8b5cf6。', recentColors: '最近使用的颜色',
    backup: '导出已保存设置', restore: '导入设置', reset: '重置', cancel: '取消', save: '保存',
    error: '操作失败。', busy: '处理中…', saved: '已导出保存的设置。',
  },
}

const categories = [
  ['Tech', '科技', /code|terminal|git|database|server|cloud|cpu|laptop|monitor|smartphone|wifi|bot|brain|network|circuit|binary|chip|keyboard|computer|bug/],
  ['Work', '工作', /briefcase|building|chart|wallet|bank|coin|dollar|receipt|credit|calendar|clock|clipboard|list|check|contact|mail|inbox|file|folder|presentation/],
  ['Study', '学习', /school|book|graduation|pencil|pen|notebook|atom|flask|microscope|test-tube|calculator|library|ruler|brain|lightbulb/],
  ['Creative', '创意', /palette|paint|brush|pen|music|camera|film|video|image|guitar|drum|piano|headphone|mic|audio|clapper|play|swatch|design/],
  ['Outdoors', '户外', /mountain|tree|leaf|sprout|flower|sun|moon|cloud|rain|snow|wind|bike|car|train|ship|plane|map|globe|compass|tent|rocket|earth/],
  ['Personal', '生活', /house|home|user|heart|star|smile|dog|cat|coffee|pizza|apple|cake|gift|game|trophy|medal|shopping|shirt|gem|food/],
]
const synonyms = [
  [/code|terminal|git-|laptop/, 'coding developer programming 开发 编程 代码'],
  [/brain|bot|cpu/, 'ai intelligence 智能 人工智能'], [/globe|earth|server/, 'web website 网站 网络'],
  [/wallet|coin|dollar|bank/, 'money finance 金融 钱'], [/graduation|book|school/, 'education study 读书 教育'],
  [/rocket/, 'launch 火箭'], [/heart/, '爱心'], [/star/, '星星'], [/folder/, '文件夹'], [/house|home/, '家'],
  [/music|headphone/, '音乐'], [/camera|image/, '图片 照片'], [/game/, '游戏'], [/video|play/, 'youtube 视频'],
]
const emojiGroups = [
  ['Faces', '表情', '😀 😁 😂 🤩 🥳 😎 🤓 🧐 🤔 🤗 😴 🫠 🥹 😇 😍 🤖 👻 👽 🧑‍💻 👩‍🎨 👍 ✌️ 👏 💪 🙌 ❤️ 🧡 💛 💚 💙 💜 🖤'],
  ['Objects', '物品', '🚀 💻 📱 🎮 🎧 🎹 🎬 📸 🎨 📚 📖 📝 📌 📂 📊 💼 💡 🔭 🔬 🧪 💎 ⚙️ 🔧 🛠️ 🔑 ✏️ 🎓 🧠 🪄 🏆 🎯 🧩'],
  ['Nature', '自然', '🌱 🌲 🍀 🌵 🍄 🌸 🌻 🌍 🌙 ⭐ ☀️ 🌈 ☁️ ❄️ 🌊 🔥 ⚡ 🐱 🐶 🦊 🐼 🦋 🦄 🐝 🐳 🦉 🐧 🐢 🐉 🦖 🦀'],
  ['Places', '地点', '🏠 🏢 🏫 🏕️ ⛰️ 🏝️ 🏰 🗼 🗺️ 🧭 🚗 🚲 ✈️ 🚂 ⛵ 🛰️ 🪐 🎡 🛒 ☕ 🍵 🍎 🍕 🍰 🥑 ⚽ 🏀 🎸 🥇 🎁 ✨'],
]
const palette = `64748b 78716c ef4444 f97316 f59e0b eab308 84cc16 22c55e 10b981 14b8a6 06b6d4 0ea5e9 3b82f6 6366f1 8b5cf6 a855f7 d946ef ec4899 f43f5e 171717
94a3b8 a8a29e fca5a5 fdba74 fcd34d fde047 bef264 86efac 6ee7b7 5eead4 67e8f9 7dd3fc 93c5fd a5b4fc c4b5fd d8b4fe f0abfc f9a8d4 fda4af ffffff`.split(/\s+/).map(s => '#' + s)
const isHex = s => /^#[0-9a-f]{6}$/i.test(s)
const prepend = (item, items, limit) => [item, ...items.filter(x => x !== item)].slice(0, limit)
const defaultStyle = () => ({ kind: 'default', value: '', color: null })
const pretty = name => name.replaceAll('-', ' ')

// Read frame dimensions before decoding. Never load user-supplied URLs, SVG or HTML.
function imageSize(data, type) {
  const u16 = i => data.getUint16(i)
  const le = i => data.getUint16(i, true)
  const tag = i => data.getUint32(i)
  if (type === 'image/png' && tag(0) === 0x89504e47 && tag(4) === 0x0d0a1a0a && tag(12) === 0x49484452) {
    return [tag(16), tag(20)]
  }
  if (type === 'image/jpeg' && u16(0) === 0xffd8) {
    for (let p = 2; p < data.byteLength && data.getUint8(p) === 255;) {
      while (data.getUint8(p) === 255) p++
      const marker = data.getUint8(p++)
      if ([192, 193, 194].includes(marker)) return [u16(p + 5), u16(p + 3)]
      if (u16(p) < 2 || marker === 218) break
      p += u16(p)
    }
  }
  if (type === 'image/webp' && tag(0) === 0x52494646 && tag(8) === 0x57454250) {
    if (tag(12) === 0x56503820) return [le(26) & 16383, le(28) & 16383]
    if (tag(12) === 0x5650384c) return [(le(21) & 16383) + 1, ((data.getUint32(21, true) >>> 14) & 16383) + 1]
    if (tag(12) === 0x56503858) return [25, 28].map(i => 1 + le(i - 1) + data.getUint8(i + 1) * 65536)
  }
  throw Error('format')
}
async function thumbnail(file) {
  if (!file || file.size > 5 * 1024 * 1024) throw Error('size')
  const [w, h] = imageSize(new DataView(await file.arrayBuffer()), file.type)
  if (!w || !h || w * h > 16000000 || Math.max(w, h) > 16384) throw Error('dimensions')
  const img = await createImageBitmap(file)
  try {
    const side = Math.min(img.width, img.height)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 64, 64)
    return canvas.toDataURL('image/png')
  } finally { img.close() }
}

function el(tag, cls, text) {
  const node = document.createElement(tag)
  if (cls) node.className = 'dpi-' + cls
  if (text != null) node.textContent = text
  return node
}
function label(node, text) {
  node.setAttribute('aria-label', text)
  node.title = text
  return node
}
function control(tag, key, text) {
  const node = el(tag, key)
  node.dataset.dpi = key
  return label(node, text)
}
function button(key, text, click) {
  const node = control('button', key, text)
  node.type = 'button'
  node.textContent = text
  node.onclick = click
  return node
}
function select(key, text, options, value, change) {
  const node = control('select', key, text)
  for (const [id, title] of options) node.add(new Option(title, id))
  node.value = value
  node.onchange = () => change(node.value)
  return node
}
function pressed(node, on) { node.setAttribute('aria-pressed', String(on)) }

// One tab stop per grid. Arrow keys follow actual column count after resizes.
function navigable(grid) {
  const focusCell = node => {
    const old = grid.querySelector('[tabindex="0"]')
    if (old) old.tabIndex = -1
    node.tabIndex = 0
  }
  const initial = grid.querySelector('[aria-pressed="true"]') || grid.firstElementChild
  if (initial) focusCell(initial)
  grid.onfocusin = e => { if (e.target.parentNode === grid) focusCell(e.target) }
  grid.onkeydown = e => {
    const nodes = [...grid.children]
    const index = nodes.indexOf(e.target)
    if (index < 0) return
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, ArrowDown: index + cols,
      ArrowUp: index - cols, Home: 0, End: nodes.length - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    nodes[next]?.focus()
  }
}

export function openPicker({ title, style, state, save, backup, restore, lang, icons, render }) {
  const dialog = el('dialog', 'picker')
  const previous = document.activeElement
  let draft = { ...defaultStyle(), ...style }
  const prefs = { ...state, favorites: [...state.favorites], recent: [...state.recent], colors: [...state.colors] }
  const names = new Set(icons)
  const index = icons.map(name => ({ name, text: [pretty(name), ...synonyms.filter(([re]) => re.test(name)).map(a => a[1]),
    ...categories.filter(([, , re]) => re.test(name)).map(([en, zh]) => en.toLowerCase() + ' ' + zh)].join(' ') }))
  let mode = ['image', 'emoji'].includes(draft.kind) ? draft.kind : 'icons'
  let query = '', filter = '', emojiGroup = '', disposed = false, busy = false
  let t, zh, preview, caption, star, panel, colors, notice, hex, nativeColor, confirm, tabs, body
  function cleanup() {
    if (disposed) return
    disposed = true
    if (dialog.open) dialog.close()
    dialog.remove()
    if (previous?.isConnected) previous.focus({ preventScroll: true })
  }
  dialog.onclose = cleanup
  dialog.oncancel = e => { e.preventDefault(); if (!busy) cleanup() }
  dialog.onkeydown = e => e.stopPropagation()
  function message(text = '', error = false) {
    notice.textContent = text
    notice.classList.toggle('dpi-error', error)
  }
  function fail(e) { message(e?.message || t.error, true) }
  async function run(fn) {
    if (busy) return
    busy = true
    dialog.setAttribute('aria-busy', 'true')
    body.inert = true
    message(t.busy)
    try { await fn() } catch (e) { if (!disposed) fail(e) }
    finally {
      busy = false
      body.inert = false
      dialog.removeAttribute('aria-busy')
    }
  }
  function refresh() {
    const isIcon = draft.kind === 'icon'
    preview.replaceChildren(render(draft, 34))
    caption.textContent = isIcon ? pretty(draft.value) : draft.kind === 'default' ? t.folder : t[draft.kind]
    const favorite = prefs.favorites.includes(draft.value)
    star.hidden = !isIcon
    star.textContent = favorite ? '★' : '☆'
    label(star, favorite ? t.remove : t.add)
    pressed(star, favorite)
    colors.hidden = !isIcon && draft.kind !== 'default'
    hex.value = draft.color || ''
    hex.removeAttribute('aria-invalid')
    nativeColor.value = draft.color || '#8b5cf6'
    confirm.disabled = false
    for (const b of dialog.querySelectorAll('[data-color]')) pressed(b, b.dataset.color === (draft.color || '').toLowerCase())
    for (const b of dialog.querySelectorAll('[data-icon]')) pressed(b, isIcon && b.dataset.icon === draft.value)
    for (const b of dialog.querySelectorAll('[data-emoji]')) pressed(b, draft.kind === 'emoji' && b.dataset.emoji === draft.value)
    for (const b of tabs.children) pressed(b, b.dataset.mode === mode)
    message()
  }
  function pick(kind, value, round = false) {
    draft = { kind, value, color: kind === 'icon' ? draft.color : null }
    if (kind === 'image') draft.round = round
    refresh()
  }
  // Cells are appended into one grid so rows stay continuous across pages.
  // A separate grid per "Show more" page leaves a ragged final row and a visible
  // seam wherever the page boundary does not land on a full row.
  function addCells(box, items, emoji = false) {
    const kind = emoji ? 'emoji' : 'icon'
    const first = box.children.length
    for (const value of items) {
      const cell = button('cell', emoji ? value : pretty(value), () => pick(kind, value))
      cell.tabIndex = -1
      cell.dataset[kind] = value
      pressed(cell, draft.kind === kind && draft.value === value)
      if (!emoji) cell.replaceChildren(render({ kind, value, color: null }, 20))
      box.append(cell)
    }
    // Keep exactly one tab stop per grid: if the grid had none (first page or a
    // page appended to an empty grid), make the first new cell focusable.
    if (box.querySelector('[tabindex="0"]') === null && box.children[first] !== undefined) {
      box.children[first].tabIndex = 0
    }
  }
  function grid(items, emoji = false) {
    const box = el('div', 'grid')
    addCells(box, items, emoji)
    navigable(box)
    return box
  }
  function listing() {
    const row = el('div', 'row')
    const input = control('input', 'search', t.search)
    input.type = 'search'
    input.placeholder = t.search
    input.value = query
    const list = el('div', 'list')
    const cat = select('category', t.category, [['', t.all], ...categories.map(c => [c[0], c[+zh]])], filter,
      value => { filter = value; populate() })
    row.append(input, cat)
    panel.append(row, list)
    input.oninput = () => { query = input.value; populate() }
    function populate() {
      list.replaceChildren()
      list.scrollTop = 0
      const words = query.trim().toLowerCase().split(/[\s-]+/).filter(Boolean)
      const re = categories.find(c => c[0] === filter)?.[2]
      const fav = mode === 'favorites'
      const recent = !fav && !words.length && !filter ? prefs.recent.filter(x => names.has(x)).slice(0, 6) : []
      if (recent.length) list.append(el('div', 'sub', t.recent), grid(recent))
      const results = index.filter(({name, text}) => (!fav || prefs.favorites.includes(name)) && (!re || re.test(name)) &&
        words.every(word => text.includes(word)) && !recent.includes(name)).map(i => i.name)
      if (!results.length) {
        if (!recent.length) list.append(el('p', 'empty', fav && !prefs.favorites.length ? t.empty : t.none))
        return
      }
      list.append(el('div', 'sub', `${fav ? t.favorites : cat.selectedOptions[0].textContent} · ${results.length}`))
      const box = el('div', 'grid')
      navigable(box)
      const more = button('more', t.more, () => appendPage(true))
      list.append(box, more)
      function appendPage(focus) {
        const start = box.children.length
        addCells(box, results.splice(0, 72))
        if (!results.length) more.remove()
        if (focus && box.children[start] !== undefined) box.children[start].focus()
      }
      appendPage(false)
    }
    populate()
  }
  function emojis() {
    const row = el('div', 'row')
    const input = control('input', 'emoji-input', t.paste)
    input.placeholder = t.paste
    input.maxLength = 32
    const list = el('div', 'list')
    // Emoji glyphs are rasterised on first paint, which is the single most
    // expensive step in the dialog (~90 ms for the whole set at once). Render a
    // page at a time instead, so switching tabs stays responsive.
    function show() {
      list.replaceChildren()
      list.scrollTop = 0
      const items = emojiGroups.filter(c => !emojiGroup || emojiGroup === c[0]).flatMap(c => c[2].split(' '))
      const box = el('div', 'grid')
      navigable(box)
      const more = button('more', t.more, () => appendPage(true))
      list.append(box, more)
      function appendPage(focus) {
        const start = box.children.length
        addCells(box, items.splice(0, 48), true)
        if (!items.length) more.remove()
        if (focus && box.children[start] !== undefined) box.children[start].focus()
      }
      appendPage(false)
    }
    const cat = select('category', t.category, [['', t.emoji], ...emojiGroups.map(c => [c[0], c[+zh]])], emojiGroup,
      value => { emojiGroup = value; show() })
    input.oninput = () => {
      const v = input.value.trim()
      if (!v) { refresh(); return }
      if ([...new Intl.Segmenter().segment(v)].length === 1 && /[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u.test(v)) pick('emoji', v)
      else { message(t.invalidEmoji, true); confirm.disabled = true }
    }
    // Clear the typed text only when a grid emoji was chosen, so it cannot
    // contradict the selection. Clearing on any click also wiped the input when
    // the user pressed "Show more".
    list.onclick = event => {
      if (event.target.closest('[data-emoji]') !== null) input.value = ''
    }
    row.append(input, cat)
    panel.append(row, list)
    show()
  }
  function fileInput(key, title, accept, handler) {
    const input = control('input', key, title)
    input.type = 'file'
    input.accept = accept
    input.hidden = true
    input.onchange = () => {
      const file = input.files?.[0]
      input.value = ''
      if (file) handler(file)
    }
    return input
  }
  function images() {
    const round = control('input', 'round', t.round)
    round.type = 'checkbox'
    round.checked = !!draft.round
    round.onchange = () => { if (draft.kind === 'image') pick('image', draft.value, round.checked) }
    const option = el('label', 'round-label')
    option.append(round, t.round)
    const load = file => run(async () => {
      let data
      try { data = await thumbnail(file) } catch { throw Error(t.badImage) }
      const used = Object.values(prefs.styles).reduce((total, s) => total + (s.kind === 'image' ? s.value.length : 0), 0)
      const replacing = style?.kind === 'image' ? style.value.length : 0
      if (data.length > 24576 || used - replacing + data.length > 1572864) {
        throw Error(zh ? '图片存储超限。单张最多 24 KB，全部项目合计 1.5 MB。请先移除部分图片。' : 'Image storage limit: 24 KB per thumbnail, 1.5 MB total. Remove some project images first.')
      }
      if (!disposed) pick('image', data, round.checked)
    })
    const file = fileInput('upload', t.upload, 'image/png,image/jpeg,image/webp', load)
    const zone = button('drop', t.upload, () => file.click())
    zone.append(el('span', 'hint', t.drop))
    zone.ondragover = e => { e.preventDefault(); zone.classList.add('dpi-over') }
    zone.ondragleave = () => zone.classList.remove('dpi-over')
    zone.ondrop = e => {
      e.preventDefault()
      e.stopPropagation()
      zone.classList.remove('dpi-over')
      load(e.dataTransfer.files[0])
    }
    panel.append(file, zone, option, el('div', 'hint', t.limits))
  }
  function showPanel() {
    panel.replaceChildren()
    if (mode === 'image') images()
    else if (mode === 'emoji') emojis()
    else listing()
    refresh()
  }
  function buildColors() {
    colors = el('section', 'colors')
    const row = el('div', 'row')
    row.append(el('strong', 'grow', t.color))
    function change(value) { draft.color = value; refresh() }
    nativeColor = control('input', 'color', t.custom)
    nativeColor.type = 'color'
    nativeColor.oninput = () => change(nativeColor.value)
    hex = control('input', 'hex', t.hex)
    hex.placeholder = '#RRGGBB'
    hex.maxLength = 7
    hex.spellcheck = false
    hex.oninput = () => {
      const value = hex.value.trim().replace(/^#?/, '#').toLowerCase()
      if (!hex.value) change(null)
      else if (isHex(value)) change(value)
      else { hex.setAttribute('aria-invalid', 'true'); confirm.disabled = true; message(t.badColor, true) }
    }
    row.append(nativeColor, hex)
    colors.append(row)
    function swatches(values, title) {
      const strip = label(el('div', 'swatches'), title)
      strip.setAttribute('role', 'group')
      for (const color of values) {
        const b = button('swatch', color || t.system, () => change(color))
        b.textContent = color ? '' : '∅'
        b.tabIndex = -1
        b.dataset.color = color || ''
        if (color) b.style.backgroundColor = color
        pressed(b, draft.color === color)
        strip.append(b)
      }
      navigable(strip)
      colors.append(strip)
    }
    swatches([null, ...palette], t.color)
    const recent = prefs.colors.filter(isHex).slice(0, 8)
    if (recent.length) { colors.append(el('div', 'sub', t.recentColors)); swatches(recent, t.recentColors) }
  }
  function commit() {
    if (busy || confirm.disabled) return
    const next = { ...prefs }
    if (draft.kind === 'icon') next.recent = prepend(draft.value, prefs.recent, 12)
    if (draft.color) next.colors = prepend(draft.color, prefs.colors, 8)
    try { save({ ...draft }, next); cleanup() } catch (e) { fail(e) }
  }
  function build() {
    zh = /^zh/i.test(['en', 'zh'].includes(prefs.language) ? prefs.language : lang)
    t = zh ? messages.zh : messages.en
    dialog.lang = zh ? 'zh-CN' : 'en'
    dialog.setAttribute('aria-label', t.heading)
    body = el('div', 'body')
    const header = el('header', 'row')
    const language = select('language', t.language, [['auto', t.auto], ['en', 'English'], ['zh', '简体中文']],
      prefs.language || 'auto', value => { prefs.language = value; build(); dialog.querySelector('select').focus() })
    const close = button('close', t.close, cleanup)
    close.textContent = '×'
    header.append(el('h2', 'grow', t.heading), language, close)
    const hero = el('div', 'hero')
    preview = control('div', 'preview', t.heading)
    const name = el('div', 'grow')
    caption = el('span', 'caption')
    caption.setAttribute('aria-live', 'polite')
    name.append(el('strong', 'name', title), caption)
    star = button('favorite', t.add, () => {
      const value = draft.value
      prefs.favorites = prefs.favorites.includes(value) ? prefs.favorites.filter(x => x !== value) : [value, ...prefs.favorites]
      if (mode === 'favorites') showPanel()
      else refresh()
    })
    hero.append(preview, name, star)
    tabs = label(el('div', 'tabs'), t.source)
    tabs.setAttribute('role', 'group')
    for (const key of ['icons', 'emoji', 'image', 'favorites']) {
      const tab = button('mode', t[key], () => { mode = key; showPanel() })
      tab.dataset.mode = key
      tabs.append(tab)
    }
    panel = el('section', 'panel')
    buildColors()
    const tools = el('div', 'tools')
    const file = fileInput('restore', t.restore, '.json,application/json', f => run(async () => {
      const result = await restore(f)
      if (result !== false) cleanup()
      else message()
    }))
    tools.append(button('backup', t.backup, () => run(async () => { await backup(); message(t.saved) })),
      button('import', t.restore, () => file.click()), file)
    const footer = el('footer', 'row')
    confirm = button('save', t.save, commit)
    footer.append(button('reset', t.reset, () => {
      draft = defaultStyle(); mode = 'icons'; query = filter = ''; showPanel()
    }), button('cancel', t.cancel, cleanup), confirm)
    notice = el('div', 'notice')
    notice.setAttribute('role', 'status')
    body.append(header, hero, tabs, panel, colors, tools, footer)
    dialog.replaceChildren(body, notice)
    showPanel()
  }
  build()
  document.body.append(dialog)
  try {
    dialog.showModal()
    dialog.querySelector('.dpi-search, .dpi-emoji-input, .dpi-drop')?.focus({ preventScroll: true })
  } catch (error) { cleanup(); throw error }
  return cleanup
}
