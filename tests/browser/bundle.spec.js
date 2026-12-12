import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

// Regression guard: externalising a module makes esbuild emit a `require` shim
// that throws at load time in the browser, which silently removes every menu
// entry the plugin contributes. The bundle must never contain one.
test('bundle loads without a dynamic require shim', () => {
  const source = readFileSync(new URL('../../client.js', import.meta.url), 'utf8')
  expect(source).not.toContain('Dynamic require')
})

// Exercises the built IIFE bundle the way DSH loads it, not just the sources.
test('built bundle registers, applies and decorates a workspace row', async ({ page }) => {
  await page.addInitScript(() => {
    window.__ModuleLoader__ = { load: module => { window.loadedModule = module } }
  })
  await page.goto('/tests/browser/blank.html')
  await page.addScriptTag({ url: '/client.js' })

  const info = await page.evaluate(() => {
    localStorage.setItem('dsh-project-icons:state:v1', JSON.stringify({
      styles: { abc: { kind: 'icon', value: 'rocket', color: '#ff0000' } },
    }))
    const module = window.loadedModule
    const cleanups = []
    const ctx = {
      contextMenus: { register: () => () => {} },
      slots: { inject: () => () => {} },
      effect: fn => { cleanups.push(fn()) },
    }
    const factory = module.factory()
    factory.apply(ctx)
    document.body.insertAdjacentHTML('beforeend',
      '<div data-row-key="workspace:abc"><span><svg class="native"></svg></span><span>Title</span></div>')
    return { id: module.id, inject: factory.inject }
  })

  expect(info.id).toBe('dsh-project-icons')
  expect(info.inject).toContain('contextMenus')
  await expect(page.locator('[data-dsh-project-icon-wrapper]')).toHaveCount(1)
  await expect(page.locator('[data-dsh-project-icon-wrapper] svg')).toHaveCount(1)
  await expect(page.locator('svg.native')).toHaveAttribute('data-dsh-project-hidden', '')
  await expect(page.locator('style[data-plugin-css="dsh-project-icons"]')).toHaveCount(1)
})
