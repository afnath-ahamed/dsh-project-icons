import { chromium } from '@playwright/test'

const browser = await chromium.launch()
const page = await browser.newPage()
await page.goto('http://127.0.0.1:4173/tests/browser/fixture.html')
await page.waitForFunction(() => window.ready)

const result = await page.evaluate(() => {
  const measure = (label, fn) => {
    const started = performance.now()
    fn()
    return [label, Math.round((performance.now() - started) * 10) / 10]
  }
  const out = []
  out.push(['catalog icons', window.ICON_NAMES.length])
  out.push(measure('open picker (ms)', () => window.openPicker({
    title: 'Perf', style: { kind: 'default', value: '', color: null },
    save() {}, backup: async () => {}, restore: async () => true,
  })))
  const input = document.querySelector('[data-dpi=search]')
  out.push(measure('search "arrow" (ms)', () => {
    input.value = 'arrow'
    input.dispatchEvent(new Event('input'))
  }))
  out.push(['result count', document.querySelectorAll('.dpi-grid [data-icon]').length])
  out.push(measure('clear search (ms)', () => {
    input.value = ''
    input.dispatchEvent(new Event('input'))
  }))
  out.push(measure('switch to emoji tab (ms)', () => {
    document.querySelector('[data-mode=emoji]').click()
  }))
  out.push(measure('switch to favorites tab (ms)', () => {
    document.querySelector('[data-mode=favorites]').click()
  }))
  return out
})

for (const [label, value] of result) console.log(String(label).padEnd(28), value)
await browser.close()
