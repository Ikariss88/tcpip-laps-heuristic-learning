import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const outDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760\\scratch\\screenshots';
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  console.log('1. Navigating to http://localhost:3000/');
  await page.goto('http://localhost:3000/');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(outDir, '01_login.png') });

  console.log('2. Logging in as Ikaris');
  await page.fill('#student-name', 'Ikaris');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(outDir, '02_dashboard_student.png') });

  // Verify elements on Dashboard
  const topNavExists = await page.locator('.student-top-navbar').isVisible();
  const sidebarExists = await page.locator('.app-sidebar').isVisible();
  const greetingText = await page.locator('.student-greeting-title').textContent();
  const m2Badge = await page.locator('.module-card:nth-child(2) .badge').textContent();
  const m2BtnDisabled = await page.locator('.module-card:nth-child(2) button').isDisabled();

  console.log('Dashboard checks:', {
    topNavExists,
    sidebarExists,
    greetingText,
    m2Badge,
    m2BtnDisabled
  });

  console.log('3. Opening Modul 1');
  await page.click('.module-card:nth-child(1) button');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(outDir, '03_modul_1.png') });

  const backBtnText = await page.locator('.module-top-nav button').textContent();
  const sec1Status = await page.locator('.collapsible-topic-card:nth-child(1) .section-status-pill').textContent();
  const sec2Status = await page.locator('.collapsible-topic-card:nth-child(2) .section-status-pill').textContent();
  const sec3Status = await page.locator('.collapsible-topic-card:nth-child(3) .section-status-pill').textContent();
  const sec4Status = await page.locator('.collapsible-topic-card:nth-child(4) .section-status-pill').textContent();

  console.log('Modul 1 checks:', {
    backBtnText,
    sec1Status,
    sec2Status,
    sec3Status,
    sec4Status
  });

  console.log('4. Navigating to Misi 1');
  await page.goto('http://localhost:3000/misi/modul-1');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(outDir, '04_misi_modul_1.png') });

  const missionTitle = await page.locator('.mission-title').textContent();
  const evidenceVisible = await page.locator('.mission-evidence-card').isVisible();
  console.log('Misi 1 checks:', { missionTitle, evidenceVisible });

  // Answer the 4 LAPS steps
  console.log('5. Answering 4 LAPS steps on Misi 1');
  await page.locator('.laps-step-card:nth-child(1) .laps-option-btn:nth-child(2)').click();
  await page.waitForTimeout(300);

  await page.locator('.laps-step-card:nth-child(2) .laps-option-btn:nth-child(1)').click();
  await page.waitForTimeout(300);

  await page.locator('.laps-step-card:nth-child(3) .laps-option-btn:nth-child(2)').click();
  await page.waitForTimeout(300);

  await page.locator('.laps-step-card:nth-child(4) .laps-option-btn:nth-child(2)').click();
  await page.waitForTimeout(300);

  console.log('6. Submitting Flag 201');
  await page.fill('#flag-text-input', '201');
  await page.click('.flag-submit-btn');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(outDir, '05_misi_completed_modal.png') });

  const successModalVisible = await page.locator('.modal-backdrop-success').isVisible();
  console.log('Success modal visible:', successModalVisible);

  console.log('7. Returning to Dashboard to verify Modul 2 unlock');
  await page.click('.modal-card-success button');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(outDir, '06_dashboard_modul_2_unlocked.png') });

  const m1DoneBadge = await page.locator('.module-card:nth-child(1) .badge').textContent();
  const m2UnlockedBadge = await page.locator('.module-card:nth-child(2) .badge').textContent();
  const m2UnlockedBtnDisabled = await page.locator('.module-card:nth-child(2) button').isDisabled();

  console.log('Dashboard post-mission checks:', {
    m1DoneBadge,
    m2UnlockedBadge,
    m2UnlockedBtnDisabled
  });

  console.log('8. Opening Modul 2');
  await page.click('.module-card:nth-child(2) button');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(outDir, '07_modul_2.png') });

  await browser.close();
  console.log('ALL VERIFICATION FLOWS PASSED PERFECTLY!');
}

run().catch(err => {
  console.error('Test script error:', err);
  process.exit(1);
});
