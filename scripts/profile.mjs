import { chromium } from '@playwright/test'

const browser = await chromium.launch()
const page = await browser.newPage()
await page.goto('http://127.0.0.1:4173/tests/browser/fixture.html')
await page.waitForFunction(() => window.ready)

const rows = await page.evaluate(() => {
  const out = []
  // Force style + layout so the number includes what the user actually pays,
  // rather than only the JS that queued it.
  const flush = node => { void node.offsetHeight; void getComputedStyle(node).height }
  const measure = (label, fn, flushNode) => {
    const t = performance.now()
    fn()
    if (flushNode) flush(flushNode)
    out.push([label, Math.round((performance.now() - t) * 10) / 10])
  }
  const opts = { title: 'P', style: { kind: 'default', value: '', color: null }, save() {}, backup: async () => {}, restore: async () => true }
  const tab = key => document.querySelector(`[data-mode=${key}]`)

  measure('cold open', () => { const c = window.openPickerRaw(opts); c() })
  measure('warm open', () => { const c = window.openPickerRaw(opts); c() })

  const close = window.openPickerRaw(opts)
  const list = () => document.querySelector('.dpi-list')
  measure('icons -> emoji (first)', () => tab('emoji').click(), list())
  measure('emoji -> icons', () => tab('icons').click(), list())
  measure('icons -> emoji (again)', () => tab('emoji').click(), list())
  measure('emoji -> image', () => tab('image').click(), list())
  measure('image -> favorites', () => tab('favorites').click(), list())
  measure('back to icons', () => tab('icons').click(), list())
  const search = document.querySelector('[data-dpi=search]')
  measure('first search keystroke', () => {
    search.value = 'arr'
    search.dispatchEvent(new Event('input'))
  }, list())
  measure('second search keystroke', () => {
    search.value = 'ar'
    search.dispatchEvent(new Event('input'))
  }, list())
  close()
  return out
})

for (const [k, v] of rows) console.log(String(k).padEnd(26), v, 'ms')
await browser.close()
