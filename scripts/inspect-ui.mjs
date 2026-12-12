import puppeteer from 'puppeteer-core';

const BASE = 'http://localhost:4173';

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });

async function dump(url, label) {
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 1200));
  const info = await page.evaluate(() => {
    const inputs = [...document.querySelectorAll('input,select,textarea')].map((el) => ({
      tag: el.tagName.toLowerCase(),
      type: el.type,
      name: el.name,
      id: el.id,
      placeholder: el.placeholder || '',
      ariaLabel: el.getAttribute('aria-label') || '',
    }));
    const buttons = [...document.querySelectorAll('button,a[role="button"]')]
      .map((el) => (el.innerText || '').trim())
      .filter(Boolean)
      .slice(0, 40);
    const text = document.body.innerText.replace(/\n{2,}/g, '\n').slice(0, 900);
    return { inputs, buttons, text };
  });
  console.log(`\n===== ${label} (${url}) =====`);
  console.log('INPUTS:', JSON.stringify(info.inputs, null, 1));
  console.log('BUTTONS:', JSON.stringify(info.buttons));
  console.log('TEXT:', info.text.replace(/\n/g, ' | '));
}

await dump(`${BASE}/login`, 'login');
await dump(`${BASE}/login?tab=signup`, 'signup');
await dump(`${BASE}/slots`, 'slots');
await browser.close();
