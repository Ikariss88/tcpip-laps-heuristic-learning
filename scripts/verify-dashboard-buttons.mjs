import { chromium } from 'playwright';
import path from 'path';

const artifactDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760';

async function main() {
  console.log('🧪 Verifying Dashboard Locked Buttons Text...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
  const page = await context.newPage();

  try {
    await page.goto('http://localhost:3000/');
    await page.fill('#student-name', 'Siswa Baru');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(800);

    // On Dashboard with 0 progress
    const moduleCards = page.locator('.module-card');
    const card1Btn = await moduleCards.nth(0).locator('button').innerText();
    const card2Btn = await moduleCards.nth(1).locator('button').innerText();
    const card3Btn = await moduleCards.nth(2).locator('button').innerText();

    console.log('Modul 1 Button Text:', card1Btn);
    console.log('Modul 2 Button Text:', card2Btn);
    console.log('Modul 3 Button Text:', card3Btn);

    if (card2Btn === 'Selesaikan Modul 1' && card3Btn === 'Selesaikan Modul 2') {
      console.log('✅ PASS: Locked buttons text is now "Selesaikan Modul 1" and "Selesaikan Modul 2"!');
    } else {
      console.error('❌ FAIL: Button text does not match!');
    }

    const modulesSection = page.locator('.student-modules-section');
    await modulesSection.screenshot({ path: path.join(artifactDir, 'dashboard_locked_buttons_verified.png') });

    console.log('🎉 Dashboard Verification Complete!');
  } catch (err) {
    console.error('❌ Error during dashboard test:', err);
  } finally {
    await browser.close();
  }
}

main();

