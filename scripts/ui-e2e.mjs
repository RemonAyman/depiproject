import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const BASE = 'http://localhost:4173';
const OUT = '/downloads/depi/shots';
fs.mkdirSync(OUT, { recursive: true });

const RUN = Date.now().toString().slice(-5);
const PLAYER = {
  name: `لاعب واجهة ${RUN}`,
  phone: '01099887766',
  email: `ui.player.${RUN}@test.local`,
  password: 'Test1234!',
};
const OWNER = { email: 'owner@mal3ab.app', password: 'owner1234' };

const results = [];
const rec = (id, name, ok, note = '') => {
  results.push({ id, name, ok, note });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id.padEnd(8)} ${name}${note ? ' — ' + note : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 950 });
page.on('pageerror', (e) => console.log('  [page error]', String(e).slice(0, 160)));

async function clickByText(text) {
  return page.evaluate((t) => {
    const els = [...document.querySelectorAll('button, a, [role="button"], input[type="submit"]')];
    const el = els.find((x) => (x.innerText || x.value || '').trim().includes(t) && !x.disabled);
    if (!el) return false;
    el.scrollIntoView({ block: 'center' });
    el.click();
    return true;
  }, text);
}

async function submitForm(re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern);
    const form = document.querySelector('form');
    if (!form) return false;
    const btn = [...form.querySelectorAll('button')].find(
      (b) => !b.disabled && (b.type === 'submit' || rx.test(b.innerText || ''))
    );
    if (!btn) return false;
    btn.scrollIntoView({ block: 'center' });
    btn.click();
    return true;
  }, re);
}

async function shot(name) {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
}

async function bodyText() {
  return page.evaluate(() => document.body.innerText);
}

try {
  // ===== 1) تسجيل لاعب من الواجهة =====
  await page.goto(`${BASE}/login?tab=signup`, { waitUntil: 'networkidle2' });
  await sleep(800);
  await page.type('#sname', PLAYER.name);
  await page.type('#sphone', PLAYER.phone);
  await page.type('#semail', PLAYER.email);
  await page.type('#spass', PLAYER.password);
  const passInputs = await page.$$('input[type="password"]');
  if (passInputs[1]) await passInputs[1].type(PLAYER.password);
  const submitted = await submitForm('إنشاء حساب|تسجيل');
  console.log('  [signup submit clicked]', submitted);
  await sleep(3000);
  let text = await bodyText();
  rec('UI-01', 'تسجيل لاعب من الواجهة', text.includes(PLAYER.name) && !text.includes('كلمة المرور غير'), page.url());

  // ===== 2) صفحة المواعيد =====
  await page.goto(`${BASE}/slots`, { waitUntil: 'networkidle2' });
  await sleep(2000);
  const slotInfo = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-testid^="slot-card-"]')];
    const free = cards.find((c) => !c.disabled);
    if (!free) return { found: false, total: cards.length };
    const id = free.getAttribute('data-testid').replace('slot-card-', '');
    const phoneEl = document.querySelector(`[data-testid="slot-phone-${id}"]`);
    return { found: true, total: cards.length, id, label: free.innerText.replace(/\n/g, ' '), phone: phoneEl?.innerText?.trim() || '' };
  });
  rec('UI-02', 'صفحة المواعيد بتعرض مواعيد من الـ API', slotInfo.found, `مواعيد=${slotInfo.total}`);

  // ===== 3) فتح الموعد وقراءة رقم التحويل =====
  if (slotInfo.found) {
    await page.click(`[data-testid="slot-card-${slotInfo.id}"]`);
    await sleep(1200);
    const modal = await page.evaluate(() => ({
      phone: document.querySelector('[data-testid="modal-owner-phone"]')?.innerText?.trim() || '',
      price: document.querySelector('[data-testid="modal-total-price"]')?.innerText?.trim() || '',
      hasConfirm: Boolean(document.querySelector('[data-testid="confirm-booking-btn"]')),
    }));
    rec('UI-03', 'رقم صاحب الملعب ظاهر في نافذة الحجز', Boolean(modal.phone), `phone=${modal.phone} price=${modal.price}`);
    await shot('01-booking-modal');

    // ===== 4) تأكيد الحجز =====
    if (modal.hasConfirm) {
      await page.click('[data-testid="confirm-booking-btn"]');
      await sleep(3000);
      text = await bodyText();
      const booked = /تم تأكيد الحجز|تذكرة|BK-/.test(text);
      rec('UI-04', 'تأكيد الحجز من الواجهة', booked, text.match(/BK-[A-Z0-9]+/)?.[0] || '');
      await shot('02-after-booking');
    }
  }

  // ===== 5) الموعد اتقفل ومش قابل للاختيار =====
  await page.goto(`${BASE}/slots`, { waitUntil: 'networkidle2' });
  await sleep(1800);
  const locked = await page.evaluate((id) => {
    const el = document.querySelector(`[data-testid="slot-card-${id}"]`);
    return el ? { disabled: el.disabled, text: el.innerText.replace(/\n/g, ' ') } : null;
  }, slotInfo.id);
  rec('UI-05', 'الموعد بقى محجوز وغير قابل للاختيار', Boolean(locked?.disabled), locked?.text?.slice(0, 60) || 'not found');
  await shot('03-slot-locked');

  // ===== 6) حجوزاتي =====
  await page.goto(`${BASE}/my-bookings`, { waitUntil: 'networkidle2' });
  await sleep(1800);
  text = await bodyText();
  const mineOk = text.includes(slotInfo.label.split(' ').slice(0, 1).join('')) || /BK-/.test(text) || text.includes(PLAYER.name);
  rec('UI-06', 'صفحة حجوزاتي بتعرض الحجز', mineOk && !text.includes('لسه معندكش'), text.slice(0, 120).replace(/\n/g, ' | '));
  await shot('04-my-bookings');

  // ===== 7) خروج ودخول المالك =====
  await clickByText('تسجيل الخروج');
  await sleep(1500);
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
  await sleep(800);
  await clickByText('تعبئة دخول المالك');
  await sleep(700);
  const loggedIn = await submitForm('دخول');
  console.log('  [login submit clicked]', loggedIn);
  await sleep(3500);
  text = await bodyText();
  rec('UI-07', 'دخول حساب المالك من الواجهة', text.includes('صاحب ملعب النصر') || page.url().includes('/owner'), page.url());

  // ===== 8) لوحة المالك بتشوف الحجز =====
  await page.goto(`${BASE}/owner`, { waitUntil: 'networkidle2' });
  await sleep(2500);
  text = await bodyText();
  const ownerSees = text.includes(PLAYER.name) || /BK-/.test(text);
  rec('UI-08', 'لوحة صاحب الملعب شايفة حجز اللاعب', ownerSees, text.slice(0, 200).replace(/\n/g, ' | '));
  await shot('05-owner-dashboard');

  // ===== 9) إلغاء الحجز من اللوحة =====
  const cancelClicked = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('*')].filter((el) =>
      (el.innerText || '').includes('BK-') && el.children.length < 12
    );
    const btns = [...document.querySelectorAll('button')].filter((b) => (b.innerText || '').includes('إلغاء'));
    if (!btns.length) return false;
    btns[0].click();
    return true;
  });
  await sleep(2000);
  if (cancelClicked) {
    await clickByText('تأكيد');
    await sleep(2500);
  }
  await page.goto(`${BASE}/slots`, { waitUntil: 'networkidle2' });
  await sleep(1800);
  const afterCancel = await page.evaluate((id) => {
    const el = document.querySelector(`[data-testid="slot-card-${id}"]`);
    return el ? { disabled: el.disabled, text: el.innerText.replace(/\n/g, ' ') } : null;
  }, slotInfo.id);
  rec('UI-09', 'الموعد رجع متاح بعد الإلغاء من اللوحة', afterCancel ? !afterCancel.disabled : false, `cancelClicked=${cancelClicked} ${afterCancel?.text?.slice(0, 50) || ''}`);
  await shot('06-after-cancel');
} catch (err) {
  console.log('SCRIPT ERROR:', String(err).slice(0, 300));
} finally {
  const pass = results.filter((r) => r.ok).length;
  console.log(`\n=== UI: ${pass} نجحت من ${results.length} ===`);
  await browser.close();
}
