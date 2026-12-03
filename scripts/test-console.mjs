import { chromium } from 'playwright';

async function test() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER PAGE ERROR:', err));

  await page.goto('http://localhost:3000/');
  await page.fill('#student-name', 'Ikaris');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1000);

  // Navigate using SPA router
  await page.evaluate(() => {
    window.location.hash = ''; // check
    // or router.navigate
  });

  const btn = page.locator('button:has-text("Mulai Belajar Materi"), button:has-text("Buka Kembali Materi")').first();
  console.log('Button visible?', await btn.isVisible());
  if (await btn.isVisible()) {
    await btn.click();
    await page.waitForTimeout(1000);
    console.log('URL after click:', page.url());
  }

  await browser.close();
}

test();

