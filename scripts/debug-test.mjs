import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/');
  await page.fill('#student-name', 'Budi Santoso');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(800);

  const sessionUser = await page.evaluate(() => localStorage.getItem('tcpip_session_user'));
  console.log('tcpip_session_user:', sessionUser);

  const parsed = JSON.parse(sessionUser);
  const progressKey = `tcpip_sequential_progress_${parsed.username}`;
  console.log('progressKey will be:', progressKey);

  // Set progress and reload
  await page.evaluate((pk) => {
    localStorage.setItem(pk, JSON.stringify({
      'modul-1': { completedSections: [0, 1, 2, 3], started: true }
    }));
  }, progressKey);

  await page.locator('.module-card').first().locator('button').first().click();
  await page.waitForTimeout(800);

  const headers = page.locator('.section-header-toggle');
  console.log('Headers count:', await headers.count());

  await headers.nth(3).click();
  await page.waitForTimeout(500);

  const hsCount = await page.locator('.handshake-widget').count();
  console.log('Handshake widgets count:', hsCount);

  await browser.close();
}

main().catch(console.error);
