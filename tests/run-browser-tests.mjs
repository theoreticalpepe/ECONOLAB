import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(html);
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});
await new Promise(resolve => server.listen(4173, '127.0.0.1', resolve));

let browser;
const failures = [];
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', error => failures.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') failures.push(message.text());
  });

  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'load' });
  if (!(await page.title()).includes('ECONOLAB')) throw new Error('Page title missing');
  if (await page.locator('.nav button').count() !== 7) throw new Error('Expected seven navigation destinations');

  const pages = ['home', 'inflation', 'rates', 'trade', 'fiscal', 'shocks', 'learn'];
  for (const id of pages) {
    await page.locator(`[data-page="${id}"]`).click();
    if (!(await page.locator(`#${id}`).evaluate(el => el.classList.contains('active')))) {
      throw new Error(`Navigation failed for ${id}`);
    }
  }

  await page.locator('[data-page="inflation"]').click();
  const initialInflation = await page.locator('#infOut').innerText();
  await page.locator('#money').evaluate(el => {
    el.value = '20';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  if (await page.locator('#infOut').innerText() === initialInflation) throw new Error('Inflation slider did not update output');
  await page.locator('[data-reset="inflation"]').click();
  if (await page.locator('#money').inputValue() !== '6') throw new Error('Inflation reset failed');

  await page.locator('[data-page="rates"]').click();
  await page.locator('#policy').evaluate(el => {
    el.value = '10';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  if (await page.locator('#borrowOut').innerText() !== '12.0%') throw new Error('Interest-rate transmission output incorrect');

  await page.locator('[data-page="trade"]').click();
  await page.locator('#fx').evaluate(el => {
    el.value = '-20';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  if (!(parseFloat(await page.locator('#importOut').innerText()) > 0)) throw new Error('Currency depreciation did not raise modeled import pressure');

  await page.locator('[data-page="fiscal"]').click();
  await page.locator('#mpc').evaluate(el => {
    el.value = '0.9';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  if (await page.locator('#multOut').innerText() !== '10.00×') throw new Error('Fiscal multiplier calculation incorrect');
  const initialOutput = await page.locator('#mGDP').innerText();
  await page.locator('#spending').evaluate(el => {
    el.value = '20';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  if (await page.locator('#mGDP').innerText() === initialOutput) throw new Error('Headline output index did not update with fiscal settings');

  await page.locator('[data-page="shocks"]').click();
  await page.locator('#shockType').selectOption('supply');
  await page.locator('#severity').evaluate(el => {
    el.value = '80';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  if (!(parseFloat(await page.locator('#shockImpact').innerText()) < 0)) throw new Error('Supply shock should reduce modeled output');

  await page.locator('[data-page="learn"]').click();
  await page.locator('[data-concept="gdp"]').click();
  if (!(await page.locator('#conceptBody').innerText()).includes('Gross domestic product')) throw new Error('Concept library selection failed');

  for (const id of ['infChart', 'ratesChart', 'tradeChart', 'fiscalChart', 'shockChart']) {
    await page.locator(`#${id}`).evaluate(el => {
      if (el.width < 100 || el.height < 100) throw new Error(`Chart not rendered: ${id}`);
    });
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-page="home"]').click();
  const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  if (dimensions.scroll > dimensions.width + 2) throw new Error(`Mobile horizontal overflow: ${JSON.stringify(dimensions)}`);

  if (failures.length) throw new Error(`Browser errors: ${failures.join(' | ')}`);
  console.log('ECONOLAB browser QA passed: navigation, five simulators, calculations, reset, concept library, charts, console, and mobile layout.');
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
