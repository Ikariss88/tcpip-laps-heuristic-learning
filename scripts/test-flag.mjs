import { chromium } from 'playwright';
import path from 'path';

const artifactDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760';

async function testFlag() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 950 } });

  await page.goto('http://localhost:3000/');
  const input = page.locator('#student-name');
  if (await input.count() > 0 && await input.isVisible()) {
    await input.fill('Budi Santoso');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(500);
  }
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const uname = user.username || 'siswa_default';
    const progressKey = 'tcpip_sequential_progress_' + uname;
    localStorage.setItem(progressKey, JSON.stringify({
      'modul-1': { completedSections: [0, 1, 2, 3], started: true }
    }));
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('ids_lab_theme', 'light');
  });

  await page.goto('http://localhost:3000/misi/modul-1');
  await page.waitForTimeout(800);

  // Step 1
  const step1 = page.locator('.laps-step-card').nth(0);
  await step1.locator('.critical-blank-input').fill('TCP');
  await step1.locator('.critical-blank-input').press('Enter');
  await page.waitForTimeout(400);

  // Step 2
  const step2 = page.locator('.laps-step-card').nth(1);
  await step2.locator('.critical-blank-input').fill('1');
  await step2.locator('.critical-blank-input').press('Enter');
  await page.waitForTimeout(400);

  // Step 3
  const step3 = page.locator('.laps-step-card').nth(2);
  await step3.locator('.critical-blank-input').fill('HTTP');
  await step3.locator('.critical-blank-input').press('Enter');
  await page.waitForTimeout(400);

  // Step 4: Flag Box
  const flagCard = page.locator('.laps-step-card').nth(3);
  const flagBox = flagCard.locator('.critical-blank-box.box-flag-answer');
  console.log('Flag Box Bounds:', await flagBox.boundingBox());
  await flagBox.click();
  await page.waitForTimeout(300);
  await flagBox.screenshot({ path: path.join(artifactDir, 'all_inputs_flag_empty_light.png') });

  const flagInput = flagBox.locator('.critical-blank-input');
  await flagInput.fill('ctfa{paket_tcp_andal}');
  await page.waitForTimeout(200);
  await flagBox.screenshot({ path: path.join(artifactDir, 'all_inputs_flag_filled_light.png') });

  // Dark mode
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('ids_lab_theme', 'dark');
  });
  await page.waitForTimeout(300);
  await flagBox.screenshot({ path: path.join(artifactDir, 'all_inputs_flag_filled_dark.png') });

  await flagInput.fill('');
  await page.waitForTimeout(200);
  await flagBox.screenshot({ path: path.join(artifactDir, 'all_inputs_flag_empty_dark.png') });

  await browser.close();
  console.log('Flag screenshots captured successfully!');
}

testFlag();

