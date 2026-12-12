import { chromium } from 'playwright';
import { writeFileSync, readFileSync } from 'node:fs';

async function convert() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  const svg = readFileSync('docs/banner.svg', 'utf8');
  await page.setContent(`<!doctype html><html><body style="margin:0">${svg}</body></html>`);
  await page.screenshot({ path: 'docs/banner.png', type: 'png' });
  await browser.close();
  console.log('done');
}
convert().catch(e => { console.error(e); process.exit(1); });
