import { chromium } from 'playwright';

async function check() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/');
  await page.fill('#student-name', 'Ikaris');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1000);
  const info = await page.evaluate(() => {
    return {
      sessionUser: localStorage.getItem('tcpip_session_user'),
      keys: Object.keys(localStorage)
    };
  });
  console.log('Session info:', info);
  await browser.close();
}

check();

