import { chromium } from 'playwright';
import path from 'path';

const outDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760\\scratch\\screenshots\\audit';
import fs from 'fs';
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  // Login as student
  await page.goto('http://localhost:3000/');
  await page.fill('#student-name', 'Ikaris');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1000);

  // Modul 1
  await page.goto('http://localhost:3000/modul/modul-1');
  await page.waitForTimeout(1000);

  // Section 1
  const sec1 = page.locator('.collapsible-topic-card:nth-child(1)');
  await sec1.scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, 'audit_m1_s1.png') });

  // Unlock all sections in Modul 1 by setting localStorage
  await page.evaluate(() => {
    const key = 'tcpip_sequential_progress_Ikaris';
    const data = JSON.parse(localStorage.getItem(key) || '{}');
    data['modul-1'] = { completedSections: [0, 1, 2, 3], missionCompleted: true, completed: true };
    data['modul-2'] = { completedSections: [0, 1, 2, 3], missionCompleted: true, completed: true };
    localStorage.setItem(key, JSON.stringify(data));
  });

  await page.reload();
  await page.waitForTimeout(1000);

  // Open Section 2
  await page.locator('.collapsible-topic-card:nth-child(2) .section-header-toggle').click();
  await page.waitForTimeout(500);
  await page.locator('.collapsible-topic-card:nth-child(2) .content-figure').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, 'audit_m1_s2_img.png') });

  // Open Section 3
  await page.locator('.collapsible-topic-card:nth-child(3) .section-header-toggle').click();
  await page.waitForTimeout(500);
  await page.locator('.collapsible-topic-card:nth-child(3) .content-figure').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, 'audit_m1_s3_img.png') });

  // Open Section 4
  await page.locator('.collapsible-topic-card:nth-child(4) .section-header-toggle').click();
  await page.waitForTimeout(500);
  await page.locator('.collapsible-topic-card:nth-child(4) .content-figure').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, 'audit_m1_s4_img.png') });

  // Modul 2
  await page.goto('http://localhost:3000/modul/modul-2');
  await page.waitForTimeout(1000);

  // Section 1
  await page.locator('.collapsible-topic-card:nth-child(1) .content-figure').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, 'audit_m2_s1_img.png') });

  // Open Section 2
  await page.locator('.collapsible-topic-card:nth-child(2) .section-header-toggle').click();
  await page.waitForTimeout(500);
  await page.locator('.collapsible-topic-card:nth-child(2) .content-figure').first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, 'audit_m2_s2_img.png') });

  // Open Section 3
  await page.locator('.collapsible-topic-card:nth-child(3) .section-header-toggle').click();
  await page.waitForTimeout(500);
  await page.locator('.collapsible-topic-card:nth-child(3) .content-figure').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, 'audit_m2_s3_img.png') });

  // Open Section 4
  await page.locator('.collapsible-topic-card:nth-child(4) .section-header-toggle').click();
  await page.waitForTimeout(500);
  await page.locator('.collapsible-topic-card:nth-child(4) .content-figure').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, 'audit_m2_s4_img.png') });

  await browser.close();
  console.log('Audit screenshots captured!');
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});

