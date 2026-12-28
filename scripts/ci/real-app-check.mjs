// Verifies dsh-project-icons inside a real DeepSeek Harness web app.
//
// CI boots `dsh --profile web` with the plugin installed into an isolated
// DSH_HOME, then runs this script against the printed URL. Every step prints
// PASS or FAIL; any failure exits non-zero so the job fails.
import { chromium } from '@playwright/test'

const url = process.argv[2]
if (!url) {
  console.error('usage: node real-app-check.mjs <dsh web url with token>')
  process.exit(2)
}

const results = []
function check(name, ok, detail = '') {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  :: ${detail}` : ''}`)
}

const browser = await chromium.launch()
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
const pageErrors = []
page.on('pageerror', (error) => pageErrors.push(String(error).slice(0, 200)))

const clickByText = (text) => page.evaluate((label) => {
  const el = [...document.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === label)
  if (!el) return false
  el.click()
  return true
}, text)

const openMenu = async () => {
  for (let attempt = 0; attempt < 5; attempt++) {
    if (await page.locator('[role="menu"]').count()) return true
    const clicked = await page.evaluate(() => {
      const row = document.querySelector('[data-row-key^="workspace:"]')
      const trigger = row?.querySelector('[data-context-menu-trigger]')
      if (!trigger) return false
      trigger.click()
      return true
    })
    if (clicked) {
      try {
        await page.waitForSelector('[role="menu"]', { state: 'visible', timeout: 4000 })
        return true
      } catch {
        // The menu may still be resolving its entries; retry.
      }
    } else {
      await page.waitForTimeout(500)
    }
  }
  return Boolean(await page.locator('[role="menu"]').count())
}

const menuItems = () => page.evaluate(() => {
  const menu = document.querySelector('[role="menu"]')
  return menu ? [...menu.querySelectorAll('[role="menuitem"]')].map((el) => (el.textContent || '').trim()) : []
})

const glyphState = () => page.evaluate(() => {
  const row = document.querySelector('[data-row-key^="workspace:"]')
  if (!row) return { missingRow: true }
  const holder = row.querySelector(':scope > span')
  if (!holder) return { missingHolder: true }
  const native = holder.querySelector(':scope > svg')
  const wrapper = holder.querySelector('[data-dsh-project-icon-wrapper]')
  const visible = (el) => {
    if (!el) return false
    const style = getComputedStyle(el)
    const rect = el.getBoundingClientRect()
    return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
  }
  const visibleGlyphs = [...holder.children]
    .filter((child) => visible(child) && (child.tagName === 'SVG' || child.hasAttribute('data-dsh-project-icon-wrapper')))
    .length
  return {
    wrapper: Boolean(wrapper),
    nativeDisplay: native ? getComputedStyle(native).display : 'no-native',
    nativeVisible: visible(native),
    wrapperVisible: visible(wrapper),
    visibleGlyphs,
  }
})

const waitForState = async (read, ok, timeout = 8000) => {
  const deadline = Date.now() + timeout
  let value = await read()
  while (!ok(value) && Date.now() < deadline) {
    await page.waitForTimeout(150)
    value = await read()
  }
  return value
}

const waitForPicker = async () => {
  try {
    await page.waitForSelector('dialog.dpi-picker', { state: 'visible', timeout: 8000 })
  } catch {
    // Reported by the picker dialog check below.
  }
}

try {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 })
  await page.waitForSelector('[data-row-key^="workspace:"]', { timeout: 90000 })
  await page.waitForTimeout(3000)
  await page.waitForSelector('style[data-plugin-css="dsh-project-icons"]', { timeout: 15000 }).catch(() => {})

  check('plugin stylesheet is injected', await page.evaluate(
    () => Boolean(document.querySelector('style[data-plugin-css="dsh-project-icons"]')),
  ))

  await clickByText('Continue')
  await page.waitForTimeout(400)

  await openMenu()
  const items = await menuItems()
  check('workspace menu shows Customize Project', items.includes('Customize Project'), JSON.stringify(items))

  const slotIcon = await page.evaluate(() => {
    const menu = document.querySelector('[role="menu"]')
    const item = menu && [...menu.querySelectorAll('[role="menuitem"]')].find((el) => /Customize Project/i.test(el.textContent || ''))
    const svg = item && item.querySelector('svg')
    return Boolean(svg && svg.getAttribute('viewBox') === '0 0 16 16')
  })
  check('menu entry renders the plugin slot icon', slotIcon)

  await page.evaluate(() => {
    const menu = document.querySelector('[role="menu"]')
    const item = menu && [...menu.querySelectorAll('[role="menuitem"]')].find((el) => /Customize Project/i.test(el.textContent || ''))
    item?.click()
  })
  await waitForPicker()
  check('picker dialog opens', await page.evaluate(() => Boolean(document.querySelector('dialog.dpi-picker'))))

  const pickedIcon = await page.evaluate(() => {
    const dialog = document.querySelector('dialog.dpi-picker')
    const cell = dialog && dialog.querySelector('.dpi-grid button')
    if (!cell) return null
    const label = (cell.getAttribute('aria-label') || cell.textContent || '').trim()
    cell.click()
    return label
  })
  const pickedColor = await page.evaluate(() => {
    const dialog = document.querySelector('dialog.dpi-picker')
    const swatches = dialog ? [...dialog.querySelectorAll('.dpi-swatches button')] : []
    const swatch = swatches.find((b) => b.dataset.color) || swatches[0]
    if (!swatch) return null
    swatch.click()
    return swatch.dataset.color || ''
  })
  check('icon and color can be selected', Boolean(pickedIcon) && pickedColor !== null, `${pickedIcon} / ${pickedColor}`)

  check('Save closes the dialog', await page.evaluate(() => {
    const dialog = document.querySelector('dialog.dpi-picker')
    const button = dialog && [...dialog.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === 'Save')
    if (!button) return false
    button.click()
    return true
  }))
  await page.waitForFunction(() => !document.querySelector('dialog.dpi-picker'), null, { timeout: 8000 }).catch(() => {})

  const afterSave = await waitForState(
    glyphState,
    (state) => state.visibleGlyphs === 1 && state.wrapper && !state.nativeVisible,
  )
  check(
    'exactly one glyph is visible after Save',
    afterSave.visibleGlyphs === 1 && afterSave.wrapper && !afterSave.nativeVisible,
    `visible=${afterSave.visibleGlyphs} native=${afterSave.nativeDisplay}`,
  )

  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-row-key^="workspace:"]', { timeout: 90000 })
  await page.waitForSelector('style[data-plugin-css="dsh-project-icons"]', { timeout: 15000 }).catch(() => {})
  const afterReload = await waitForState(
    glyphState,
    (state) => state.visibleGlyphs === 1 && state.wrapper && !state.nativeVisible,
  )
  check(
    'icon survives a page reload',
    afterReload.visibleGlyphs === 1 && afterReload.wrapper && !afterReload.nativeVisible,
    `visible=${afterReload.visibleGlyphs} native=${afterReload.nativeDisplay}`,
  )

  await openMenu()
  await page.evaluate(() => {
    const menu = document.querySelector('[role="menu"]')
    const item = menu && [...menu.querySelectorAll('[role="menuitem"]')].find((el) => /Customize Project/i.test(el.textContent || ''))
    item?.click()
  })
  await waitForPicker()
  const resetClicked = await page.evaluate(() => {
    const dialog = document.querySelector('dialog.dpi-picker')
    const button = dialog && [...dialog.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === 'Reset')
    if (!button) return false
    button.click()
    return true
  })
  await page.waitForTimeout(300)
  await page.evaluate(() => {
    const dialog = document.querySelector('dialog.dpi-picker')
    const button = dialog && [...dialog.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === 'Save')
    button?.click()
  })
  await page.waitForFunction(() => !document.querySelector('dialog.dpi-picker'), null, { timeout: 8000 }).catch(() => {})
  const afterReset = await waitForState(
    glyphState,
    (state) => !state.wrapper && state.nativeVisible,
  )
  check(
    'Reset restores the native folder glyph',
    resetClicked && !afterReset.wrapper && afterReset.nativeVisible,
    `wrapper=${afterReset.wrapper} native=${afterReset.nativeDisplay}`,
  )

  check('no page errors', pageErrors.length === 0, pageErrors.join(' | '))
} catch (error) {
  check('check ran to completion', false, String(error).slice(0, 400))
} finally {
  await browser.close()
}

const failed = results.filter((result) => !result.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exit(failed.length === 0 ? 0 : 1)
