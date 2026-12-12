// Estimates the per-callback cost of the sidebar mutation observer.
// The callback runs refresh(), whose dominant cost is a document-wide
// querySelectorAll; decorating a row is cheap because a signature guard skips
// unchanged rows. So time the query on a realistic-size document, plus the
// per-row work, and compare against a frame budget.
import { chromium } from '@playwright/test'

const browser = await chromium.launch()
const page = await browser.newPage()
await page.goto('http://127.0.0.1:4173/tests/browser/dsh-mock.html')
await page.waitForFunction(() => window.__pluginModule !== undefined)

const out = await page.evaluate(() => {
  // 40 workspace rows, as a busy profile might have.
  for (let i = 0; i < 40; i++) window.addRow('ws' + i, 'Workspace ' + i)
  // Bulk out the document the way a long conversation does.
  const stream = document.createElement('div')
  for (let i = 0; i < 4000; i++) {
    const node = document.createElement('div')
    node.innerHTML = '<span>message paragraph ' + i + '</span><span>tool output</span>'
    stream.append(node)
  }
  document.body.append(stream)

  const ROW = '[data-row-key^="workspace:"]'
  const time = (label, fn, iterations = 200) => {
    fn()
    const t = performance.now()
    for (let i = 0; i < iterations; i++) fn()
    return [label, Math.round(((performance.now() - t) / iterations) * 1000) / 1000]
  }

  return [
    ['document nodes', document.querySelectorAll('*').length],
    ['workspace rows', document.querySelectorAll(ROW).length],
    time('query rows only (ms)', () => document.querySelectorAll(ROW)),
    time('query + row reads (ms)', () => {
      for (const row of document.querySelectorAll(ROW)) {
        const holder = row.querySelector(':scope > span')
        if (holder) holder.querySelector(':scope > svg')
      }
    }),
  ]
})

for (const [k, v] of out) console.log(String(k).padEnd(24), v)
await browser.close()
