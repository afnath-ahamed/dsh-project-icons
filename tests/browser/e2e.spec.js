import { expect, test } from '@playwright/test'

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)
const STATE_KEY = 'dsh-project-icons:state:v1'

// Drives the real built bundle (client.js) against a mocked DSH sidebar, so this
// covers integration behaviour the source-level tests cannot: menu registration,
// row decoration, persistence and teardown.
async function boot(page, { styles = null } = {}) {
  // Only seed storage on the first document in this tab: everything else would
  // also run on reload and wipe the state the persistence test is checking.
  await page.addInitScript(([key, value]) => {
    if (sessionStorage.getItem('e2e-seeded') !== null) return
    sessionStorage.setItem('e2e-seeded', '1')
    localStorage.clear()
    if (value !== null) localStorage.setItem(key, value)
  }, [STATE_KEY, styles])
  await page.goto('/tests/browser/dsh-mock.html')
  await page.waitForFunction(() => window.__pluginModule !== undefined)
  await page.evaluate(() => { window.bootPlugin(); window.addRow('abc', 'My Project') })
}

test.describe('end to end', () => {
  // The fixture stands in for the shared module table, which a real client fills
  // with React 19: DSH dropped React 18 in 0.2.3-alpha.2. Pinning the version here
  // keeps the suite from quietly passing against a runtime the app no longer uses,
  // which is exactly what it did while the fixture still loaded React's UMD build.
  test('the fixture provides the React 19 the real client does', async ({ page }) => {
    await boot(page)
    const version = await page.evaluate(() => window.React?.version ?? null)
    expect(version, 'the fixture exposed no React at all').not.toBeNull()
    expect(version).toMatch(/^19\./)
  })

  test('registers one workspace menu entry, labelled and icon-keyed', async ({ page }) => {
    await boot(page)
    const info = await page.evaluate(() => ({
      items: window.plugin.items('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }),
      slots: window.plugin.iconSlots(),
    }))
    expect(info.items).toHaveLength(1)
    expect(info.items[0].label).toBe('Customize Project')
    expect(info.items[0].icon).toEqual({ key: 'dsh-project-icons.edit' })
    expect(info.slots).toBe(1)
  })

  test('menu action opens the dialog for that workspace', async ({ page }) => {
    await boot(page)
    await page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))
    await expect(page.locator('dialog.dpi-picker')).toBeVisible()
    await expect(page.locator('.dpi-name')).toHaveText('My Project')
  })

  // If React is unavailable the icon is skipped, but the feature must still work:
  // losing a decoration is acceptable, losing the menu entry is not.
  test('works without React, just without the menu icon', async ({ page }) => {
    await boot(page)
    const info = await page.evaluate(() => {
      window.plugin.dispose()
      // boot() already added the row; rebooting must not duplicate it.
      const plugin = window.bootPlugin(false)
      return { items: plugin.items('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }).length, slots: plugin.iconSlots() }
    })
    expect(info.items).toBe(1)
    expect(info.slots).toBe(0)

    await page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))
    await expect(page.locator('dialog.dpi-picker')).toBeVisible()
    await page.locator('[data-dpi=search]').fill('rocket')
    await page.locator('[data-icon=rocket]').click()
    await page.locator('[data-dpi=save]').click()
    await expect(page.locator('[data-row-key="workspace:abc"] [data-dsh-project-icon-wrapper]')).toHaveCount(1)
  })

  test('picks an icon and a colour, then decorates the sidebar row', async ({ page }) => {
    await boot(page)
    await page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))
    await page.locator('[data-dpi=search]').fill('rocket')
    await page.locator('[data-icon=rocket]').click()
    await page.locator('[data-dpi=hex]').fill('#8b5cf6')
    await page.locator('[data-dpi=save]').click()

    await expect(page.locator('dialog.dpi-picker')).toHaveCount(0)
    const row = page.locator('[data-row-key="workspace:abc"]')
    await expect(row.locator('[data-dsh-project-icon-wrapper] svg')).toHaveCount(1)
    expect(await row.locator('[data-dsh-project-icon-wrapper] svg').getAttribute('stroke')).toBe('#8b5cf6')
    await expect(row.locator('svg.native')).toBeHidden()
  })

  // Regression for 0.2.4/0.2.5: the plugin marked the native folder glyph with
  // data-dsh-project-hidden but shipped no CSS rule to act on it, so the folder
  // and the custom icon were both drawn. Check the computed style *and* that a
  // rule exists to produce it: toBeHidden() can pass for unrelated reasons (a
  // zero-size or detached node), which is exactly how that release slipped by.
  test('the hidden attribute is backed by CSS that outranks the sidebar', async ({ page }) => {
    await boot(page, { styles: JSON.stringify({ styles: { abc: { kind: 'icon', value: 'rocket', color: '#ff0000' } } }) })
    await expect(page.locator('[data-row-key="workspace:abc"] [data-dsh-project-icon-wrapper]')).toHaveCount(1)

    // Stand in for DSH's own sidebar CSS, with a more specific selector and
    // later source order than the plugin's rule. The fix leans on !important,
    // so it has to win regardless of either.
    await page.addStyleTag({ content: '#sidebar div[data-row-key] span svg.native { display: inline-block }' })

    const probe = await page.evaluate(() => {
      const row = document.querySelector('[data-row-key="workspace:abc"]')
      const native = row.querySelector('svg[data-dsh-project-hidden]')
      const custom = row.querySelector('[data-dsh-project-icon-wrapper] svg')
      const rules = []
      for (const sheet of document.styleSheets) {
        let cssRules
        try { cssRules = sheet.cssRules } catch { continue }
        for (const rule of cssRules) {
          if (rule.selectorText && rule.selectorText.includes('data-dsh-project-hidden')) rules.push(rule.cssText)
        }
      }
      return {
        display: native ? getComputedStyle(native).display : null,
        custom: custom ? getComputedStyle(custom).display : null,
        rules,
      }
    })

    // Without the rule the attribute is purely decorative and the bug is back.
    expect(probe.rules.join(' '), 'no CSS rule consumes data-dsh-project-hidden').toContain('display: none')
    expect(probe.display).toBe('none')
    // Exactly one glyph may remain: the custom one.
    expect(probe.custom).not.toBe('none')
  })

  test('persists across a reload', async ({ page }) => {
    await boot(page)
    await page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))
    await page.locator('[data-dpi=search]').fill('rocket')
    await page.locator('[data-icon=rocket]').click()
    await page.locator('[data-dpi=save]').click()

    await page.reload()
    await page.waitForFunction(() => window.__pluginModule !== undefined)
    await page.evaluate(() => { window.bootPlugin(); window.addRow('abc', 'My Project') })
    await expect(page.locator('[data-row-key="workspace:abc"] [data-dsh-project-icon-wrapper]')).toHaveCount(1)
  })

  test('saves an emoji and an uploaded image', async ({ page }) => {
    await boot(page)
    const open = () => page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))

    await open()
    await page.locator('[data-mode=emoji]').click()
    await page.locator('[data-dpi=emoji-input]').fill('🚀')
    await page.locator('[data-dpi=save]').click()
    await expect(page.locator('[data-row-key="workspace:abc"] .dpi-emoji')).toHaveText('🚀')

    await open()
    await page.locator('[data-mode=image]').click()
    await page.locator('input[data-dpi=upload]').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: PNG })
    await page.locator('[data-dpi=save]').click()
    const img = page.locator('[data-row-key="workspace:abc"] img.dsh-project-icon-image')
    await expect(img).toHaveCount(1)
    expect(await img.getAttribute('src')).toMatch(/^data:image\/png;base64,/)
  })

  test('reset restores the native folder icon', async ({ page }) => {
    await boot(page, { styles: JSON.stringify({ styles: { abc: { kind: 'icon', value: 'rocket', color: '#ff0000' } } }) })
    await expect(page.locator('[data-row-key="workspace:abc"] [data-dsh-project-icon-wrapper]')).toHaveCount(1)

    await page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))
    await page.locator('[data-dpi=reset]').click()
    await page.locator('[data-dpi=save]').click()

    await expect(page.locator('[data-row-key="workspace:abc"] [data-dsh-project-icon-wrapper]')).toHaveCount(0)
    await expect(page.locator('[data-row-key="workspace:abc"] svg.native')).toBeVisible()
  })

  test('favourites and search filter the grid', async ({ page }) => {
    await boot(page)
    await page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))

    await page.locator('[data-dpi=search]').fill('rocket')
    await expect(page.locator('.dpi-grid [data-icon]')).toHaveCount(1)

    await page.locator('[data-icon=rocket]').click()
    await page.locator('[data-dpi=favorite]').click()
    await page.locator('[data-mode=favorites]').click()
    await expect(page.locator('.dpi-grid [data-icon]')).toHaveCount(1)

    await page.locator('[data-mode=icons]').click()
    await page.locator('[data-dpi=search]').fill('zzzznope')
    await expect(page.locator('.dpi-empty')).toBeVisible()
  })

  test('language switch relabels the dialog and the menu entry', async ({ page }) => {
    await boot(page)
    await page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))
    await page.locator('[data-dpi=language]').selectOption('zh')
    await expect(page.locator('dialog.dpi-picker h2')).toHaveText('自定义项目')
    await page.locator('[data-dpi=save]').click()

    const label = await page.evaluate(() =>
      window.plugin.items('workspace', { workspaceId: 'abc', displayTitle: 'My Project' })[0].label)
    expect(label).toBe('自定义项目')
  })

  test('exports settings as a JSON download', async ({ page }) => {
    await boot(page, { styles: JSON.stringify({ styles: { abc: { kind: 'icon', value: 'rocket', color: null } } }) })
    await page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))
    const download = page.waitForEvent('download')
    await page.locator('[data-dpi=backup]').click()
    const file = await download
    expect(file.suggestedFilename()).toMatch(/^dsh-project-icons-\d{4}-\d{2}-\d{2}\.json$/)
    expect(file.suggestedFilename()).toMatch(/\.json$/)
  })

  test('imports settings after confirmation and applies them', async ({ page }) => {
    await boot(page)
    page.on('dialog', dialog => dialog.accept())
    await page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))
    await page.locator('input[data-dpi=restore]').setInputFiles({
      name: 'backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ styles: { abc: { kind: 'icon', value: 'rocket', color: null } } })),
    })
    await expect(page.locator('dialog.dpi-picker')).toHaveCount(0)
    await expect(page.locator('[data-row-key="workspace:abc"] [data-dsh-project-icon-wrapper]')).toHaveCount(1)
  })

  test('a rejected import leaves settings untouched and reports why', async ({ page }) => {
    await boot(page)
    await page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))
    await page.locator('input[data-dpi=restore]').setInputFiles({
      name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"nope":1}'),
    })
    await expect(page.locator('dialog.dpi-picker')).toBeVisible()
    await expect(page.locator('.dpi-notice')).toContainText(/invalid-format|failed/i)
    await expect(page.locator('[data-row-key="workspace:abc"] [data-dsh-project-icon-wrapper]')).toHaveCount(0)
  })

  test('survives corrupted stored settings', async ({ page }) => {
    await boot(page, { styles: '{{{ not json' })
    const rows = page.locator('[data-row-key="workspace:abc"]')
    await expect(rows).toHaveCount(1)
    await expect(rows.locator('[data-dsh-project-icon-wrapper]')).toHaveCount(0)
    // The menu must still work with a blank state.
    await page.evaluate(() => window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize'))
    await expect(page.locator('dialog.dpi-picker')).toBeVisible()
  })

  // A full localStorage must not look like a successful save, and must not
  // half-apply the choice to the sidebar.
  //
  // Shadow setItem on Storage.prototype, not on the localStorage instance:
  // Object.defineProperty(localStorage, 'setItem', ...) reports success in
  // Firefox but has no effect, because Firefox's localStorage is an exotic
  // object that cannot be shadowed per instance. The prototype form fails the
  // write in both engines, which is what this test needs.
  test('reports a storage failure instead of silently losing the choice', async ({ page }) => {
    await boot(page)
    const broke = await page.evaluate(() => {
      Storage.prototype.setItem = function () {
        throw new DOMException('quota exceeded', 'QuotaExceededError')
      }
      let works = true
      try { localStorage.setItem('probe', '1') } catch { works = false }
      window.plugin.run('workspace', { workspaceId: 'abc', displayTitle: 'My Project' }, 'customize')
      return works
    })
    // Guard against the test passing for the wrong reason: if the override did
    // not actually break storage, the assertions below would be meaningless.
    expect(broke, 'setItem override did not take effect in this engine').toBe(false)

    await page.locator('[data-dpi=search]').fill('rocket')
    await page.locator('[data-icon=rocket]').click()
    await page.locator('[data-dpi=save]').click()

    await expect(page.locator('dialog.dpi-picker')).toBeVisible()
    await expect(page.locator('.dpi-notice')).toBeVisible()
    await expect(page.locator('[data-row-key="workspace:abc"] [data-dsh-project-icon-wrapper]')).toHaveCount(0)
  })

  test('dispose removes decoration and menu entries', async ({ page }) => {
    await boot(page, { styles: JSON.stringify({ styles: { abc: { kind: 'icon', value: 'rocket', color: '#ff0000' } } }) })
    await expect(page.locator('[data-row-key="workspace:abc"] [data-dsh-project-icon-wrapper]')).toHaveCount(1)

    const after = await page.evaluate(() => {
      window.plugin.dispose()
      return {
        items: window.plugin.items('workspace', { workspaceId: 'abc', displayTitle: 'x' }).length,
        wrappers: document.querySelectorAll('[data-dsh-project-icon-wrapper]').length,
        hidden: document.querySelectorAll('[data-dsh-project-hidden]').length,
        styles: document.querySelectorAll('style[data-plugin-css="dsh-project-icons"]').length,
      }
    })
    expect(after).toEqual({ items: 0, wrappers: 0, hidden: 0, styles: 0 })
  })

  test('leaves an uncustomised workspace row untouched', async ({ page }) => {
    await boot(page)
    await page.evaluate(() => window.addRow('plain', 'Plain'))
    const plain = page.locator('[data-row-key="workspace:plain"]')
    await expect(plain.locator('[data-dsh-project-icon-wrapper]')).toHaveCount(0)
    await expect(plain.locator('svg.native')).not.toHaveAttribute('data-dsh-project-hidden', '')
    await expect(plain.locator('.title')).toHaveText('Plain')
  })
})
