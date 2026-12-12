import { chromium } from '@playwright/test'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 900, height: 900 } })
await page.goto('http://127.0.0.1:4173/tests/browser/fixture.html')
await page.waitForFunction(() => window.ready)

await page.evaluate(() => {
  window.openPicker({
    title: 'Layout check', style: { kind: 'default', value: '', color: null },
    save() {}, backup: async () => {}, restore: async () => true,
  })
})

// Measure the seam: the vertical gap between the last cell of page 1 and the
// first cell of page 2, compared with the normal row gap.
const before = await page.evaluate(() => {
  const cells = [...document.querySelectorAll('.dpi-grid [data-icon]')]
  const boxes = cells.slice(0, 12).map(c => c.getBoundingClientRect())
  const rowGap = boxes[6] ? Math.round(boxes[6].top - boxes[0].top) : null
  return { count: cells.length, rowPitch: rowGap, grids: document.querySelectorAll('.dpi-grid').length }
})

await page.locator('[data-dpi=more]').click()

const after = await page.evaluate(() => {
  const cells = [...document.querySelectorAll('.dpi-grid [data-icon]')]
  const rects = cells.map(c => c.getBoundingClientRect())
  // Find the largest vertical gap between consecutive cells on different rows.
  const tops = [...new Set(rects.map(r => Math.round(r.top)))]
  const gaps = []
  for (let i = 1; i < tops.length; i++) gaps.push(tops[i] - tops[i - 1])
  const normal = gaps.slice().sort((a, b) => a - b)[Math.floor(gaps.length / 2)]
  return {
    count: cells.length,
    grids: document.querySelectorAll('.dpi-grid').length,
    normalPitch: normal,
    maxPitch: Math.max(...gaps),
    perRow: rects.filter(r => Math.round(r.top) === Math.round(rects[0].top)).length,
  }
})

await page.locator('.dpi-list').screenshot({ path: 'docs/grid-check.png' })
console.log('before :', JSON.stringify(before))
console.log('after  :', JSON.stringify(after))
await browser.close()
