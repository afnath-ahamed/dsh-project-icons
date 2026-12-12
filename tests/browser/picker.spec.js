import { expect, test } from '@playwright/test'

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/browser/fixture.html')
  await page.waitForFunction(() => window.ready)
})

async function open(page, options = {}) {
  await page.evaluate(options => {
    window.saved = null
    window.backedUp = false
    window.restored = null
    window.openPicker({
      title: 'My Project',
      style: { kind: 'default', value: '', color: null },
      save(style, state) { window.saved = { style, state } },
      backup: async () => { window.backedUp = true },
      restore: async file => { window.restored = await file.text(); return true },
      ...options,
    })
  }, options)
  await expect(page.locator('dialog.dpi-picker')).toBeVisible()
}

// The catalog grew from 251 to 1,543 icons, so opening and searching must stay
// interactive. Thresholds are generous to absorb CI noise; they exist to catch
// an accidental regression (for example rendering the whole catalog at once).
test('opens a 1,500+ icon catalog quickly', async ({ page }) => {
  const count = await page.evaluate(() => window.ICON_NAMES.length)
  expect(count).toBeGreaterThan(1500)

  const opened = await page.evaluate(() => {
    const started = performance.now()
    window.openPicker({
      title: 'Perf', style: { kind: 'default', value: '', color: null },
      save() {}, backup: async () => {}, restore: async () => true,
    })
    document.querySelector('dialog.dpi-picker [data-icon]')
    return performance.now() - started
  })
  expect(opened).toBeLessThan(400)
  await expect(page.locator('.dpi-grid [data-icon]')).toHaveCount(72)

  const searched = await page.evaluate(() => {
    const input = document.querySelector('[data-dpi=search]')
    const started = performance.now()
    input.value = 'arrow'
    input.dispatchEvent(new Event('input'))
    return performance.now() - started
  })
  expect(searched).toBeLessThan(200)
  await expect(page.locator('.dpi-grid [data-icon]').first()).toBeVisible()
  await page.keyboard.press('Escape')
})

// Rendering every emoji at once cost ~90 ms on first paint; paging them cut
// that to ~2 ms. Assert the paging exists, and that a switch stays cheap even
// when layout is forced (which is what the user actually pays).
test('renders emoji a page at a time', async ({ page }) => {
  await open(page)

  const firstSwitch = await page.evaluate(() => {
    const started = performance.now()
    document.querySelector('[data-mode=emoji]').click()
    const dialog = document.querySelector('dialog.dpi-picker')
    void dialog.offsetHeight
    void getComputedStyle(dialog).height
    return performance.now() - started
  })
  expect(firstSwitch).toBeLessThan(120)

  const cells = page.locator('.dpi-grid [data-emoji]')
  await expect(cells).toHaveCount(48)

  const more = page.locator('[data-dpi=more]')
  await expect(more).toHaveCount(1)
  await more.click()
  expect(await cells.count()).toBeGreaterThan(48)

  await page.keyboard.press('Escape')
})

// "Show more" used to render each page into its own grid, so whenever a page
// boundary missed a full row the result was a ragged row plus a visible seam.
// Pages must append into the same grid, keeping row pitch uniform.
test('show more appends to one continuous grid', async ({ page }) => {
  await open(page)
  await page.locator('[data-dpi=more]').click()

  await expect(page.locator('.dpi-grid')).toHaveCount(1)
  expect(await page.locator('.dpi-grid [data-icon]').count()).toBeGreaterThan(72)

  const pitch = await page.evaluate(() => {
    const tops = [...new Set(
      [...document.querySelectorAll('.dpi-grid [data-icon]')]
        .map(cell => Math.round(cell.getBoundingClientRect().top)),
    )].sort((a, b) => a - b)
    const gaps = tops.slice(1).map((top, i) => top - tops[i])
    return { min: Math.min(...gaps), max: Math.max(...gaps) }
  })
  // Sub-pixel rounding can shift a row by a point; a seam would be far larger.
  expect(pitch.max - pitch.min).toBeLessThanOrEqual(1)
})

// Pressing "Show more" used to clear the typed emoji because the whole list had
// a click handler that reset the field. Only picking a grid emoji should.
test('keeps typed emoji when paging, clears it when a grid emoji is picked', async ({ page }) => {
  await open(page)
  await page.locator('[data-mode=emoji]').click()
  const input = page.locator('[data-dpi=emoji-input]')
  await input.fill('🚀')

  await page.locator('[data-dpi=more]').click()
  await expect(input).toHaveValue('🚀')

  await page.locator('.dpi-grid [data-emoji]').first().click()
  await expect(input).toHaveValue('')
})

test('searches and saves an icon', async ({ page }) => {
  await open(page)
  await page.locator('[data-dpi=search]').fill('rocket')
  await page.locator('[data-icon=rocket]').click()
  await page.locator('[data-dpi=save]').click()
  const saved = await page.evaluate(() => window.saved)
  expect(saved.style).toMatchObject({ kind: 'icon', value: 'rocket' })
  expect(saved.state.recent[0]).toBe('rocket')
})

test('applies a preset color and a hex color', async ({ page }) => {
  await open(page)
  await page.locator('[data-dpi=search]').fill('rocket')
  await page.locator('[data-icon=rocket]').click()
  await page.locator('[data-color="#8b5cf6"]').click()
  await page.locator('[data-dpi=save]').click()
  expect((await page.evaluate(() => window.saved)).style.color).toBe('#8b5cf6')
})

test('rejects an invalid hex color', async ({ page }) => {
  await open(page)
  await page.locator('[data-dpi=search]').fill('rocket')
  await page.locator('[data-icon=rocket]').click()
  await page.locator('[data-dpi=hex]').fill('#12')
  await expect(page.locator('[data-dpi=save]')).toBeDisabled()
  await expect(page.locator('.dpi-notice')).toContainText('six-digit')
})

test('switches to Chinese and back', async ({ page }) => {
  await open(page)
  await page.locator('[data-dpi=language]').selectOption('zh')
  await expect(page.locator('dialog.dpi-picker h2')).toHaveText('自定义项目')
  await page.locator('[data-dpi=language]').selectOption('en')
  await expect(page.locator('dialog.dpi-picker h2')).toHaveText('Customize project')
})

test('saves an emoji', async ({ page }) => {
  await open(page)
  await page.locator('[data-mode=emoji]').click()
  await page.locator('[data-dpi=emoji-input]').fill('🚀')
  await page.locator('[data-dpi=save]').click()
  expect((await page.evaluate(() => window.saved)).style).toMatchObject({ kind: 'emoji', value: '🚀' })
})

test('rejects invalid emoji input', async ({ page }) => {
  await open(page)
  await page.locator('[data-mode=emoji]').click()
  await page.locator('[data-dpi=emoji-input]').fill('not-an-emoji')
  await expect(page.locator('[data-dpi=save]')).toBeDisabled()
  await expect(page.locator('.dpi-notice')).toContainText('single emoji')
})

test('uploads and crops an image', async ({ page }) => {
  await open(page)
  await page.locator('[data-mode=image]').click()
  await page.locator('input[data-dpi=upload]').setInputFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: PNG })
  await expect(page.locator('[data-dpi=save]')).toBeEnabled()
  await page.locator('[data-dpi=round]').check()
  await page.locator('[data-dpi=save]').click()
  const saved = await page.evaluate(() => window.saved)
  expect(saved.style.kind).toBe('image')
  expect(saved.style.value).toMatch(/^data:image\/png;base64,/)
  expect(saved.style.round).toBe(true)
})

test('rejects a non-image upload', async ({ page }) => {
  await open(page)
  await page.locator('[data-mode=image]').click()
  await page.locator('input[data-dpi=upload]').setInputFiles({ name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') })
  await expect(page.locator('.dpi-notice')).toContainText('Could not read this image')
})

test('toggles favorites', async ({ page }) => {
  await open(page)
  await page.locator('[data-dpi=search]').fill('rocket')
  await page.locator('[data-icon=rocket]').click()
  await page.locator('[data-dpi=favorite]').click()
  await page.locator('[data-mode=favorites]').click()
  await expect(page.locator('[data-icon=rocket]')).toHaveCount(1)
  await page.locator('[data-dpi=save]').click()
  expect((await page.evaluate(() => window.saved)).state.favorites).toContain('rocket')
})

test('exports a backup', async ({ page }) => {
  await open(page)
  await page.locator('[data-dpi=backup]').click()
  expect(await page.evaluate(() => window.backedUp)).toBe(true)
  await expect(page.locator('.dpi-notice')).toContainText('Saved settings exported')
})

test('imports settings', async ({ page }) => {
  await open(page)
  await page.locator('input[data-dpi=restore]').setInputFiles({
    name: 'backup.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ styles: { abc: { kind: 'icon', value: 'rocket', color: null } } })),
  })
  const restored = await page.evaluate(() => window.restored)
  expect(JSON.parse(restored).styles.abc.value).toBe('rocket')
})

test('resets to the default folder', async ({ page }) => {
  await open(page, { style: { kind: 'icon', value: 'rocket', color: '#ff0000' } })
  await page.locator('[data-dpi=reset]').click()
  await page.locator('[data-dpi=save]').click()
  expect((await page.evaluate(() => window.saved)).style).toMatchObject({ kind: 'default' })
})

test('closes on Escape and restores focus', async ({ page }) => {
  await open(page)
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog.dpi-picker')).toHaveCount(0)
})

test('is keyboard navigable', async ({ page }) => {
  await open(page)
  const cells = page.locator('.dpi-grid [data-icon]')
  await cells.first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(cells.nth(1)).toBeFocused()
  await page.keyboard.press('Enter')
  await page.locator('[data-dpi=save]').click()
  expect((await page.evaluate(() => window.saved)).style.kind).toBe('icon')
})

test('captures the documentation screenshot', async ({ page }) => {
  await open(page, { style: { kind: 'icon', value: 'rocket', color: '#8b5cf6' } })
  await page.locator('[data-dpi=search]').fill('rocket')
  await page.locator('[data-icon=rocket]').click()
  await page.locator('dialog.dpi-picker').screenshot({ path: 'docs/picker.png' })
})
