import { chromium } from 'playwright';

async function test() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/');
  await page.fill('#student-name', 'Ikaris');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1000);

  // Click on Modul 1
  const m1Btn = page.locator('button:has-text("Mulai Belajar Materi"), button:has-text("Buka Kembali Materi")').first();
  await m1Btn.click();
  await page.waitForTimeout(1000);

  const info = await page.evaluate(() => {
    return {
      cardsCount: document.querySelectorAll('.collapsible-topic-card').length,
      toggleArrow: document.querySelector('.section-toggle-arrow')?.textContent,
      firstTitle: document.querySelector('.section-title')?.textContent,
      hasBagianPill: document.querySelector('.section-num-pill') !== null,
      firstSourceLink: document.querySelector('.caption-source-link')?.textContent,
      submitBtnText: document.querySelector('.btn-submit-answer')?.textContent
    };
  });
  console.log('Result in Modul 1:', info);
  await browser.close();
}

test();
