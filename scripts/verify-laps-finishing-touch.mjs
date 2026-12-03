import { chromium } from 'playwright';

async function main() {
  console.log('--- Verifying LAPS Finishing Touch (Modul 1 & Modul 2) ---');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
  const page = await context.newPage();

  // 1. Login
  await page.goto('http://localhost:3000/');
  await page.waitForTimeout(600);

  const studentInput = page.locator('#student-name');
  if (await studentInput.count() > 0 && await studentInput.isVisible()) {
    await studentInput.fill('Budi Santoso');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(800);
  }

  // Unlock Modul 1 and Modul 2 missions
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const uname = user.username || 'siswa_default';
    const progressKey = `tcpip_sequential_progress_${uname}`;
    localStorage.setItem(progressKey, JSON.stringify({
      'modul-1': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: false, completed: false },
      'modul-2': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: false, completed: false }
    }));
  });

  // --- CHECK MODUL 1 ---
  console.log('\n--- Checking Modul 1 LAPS (/misi/modul-1) ---');
  await page.goto('http://localhost:3000/misi/modul-1');
  await page.waitForTimeout(800);

  // Solve Tahap 1 to unlock Tahap 2
  const m1Step1 = page.locator('.laps-step-card').nth(0);
  await m1Step1.locator('input').fill('TCP');
  await m1Step1.locator('button:has-text("Periksa")').click();
  await page.waitForTimeout(400);

  // Check Tahap 2
  const m1Step2 = page.locator('.laps-step-card').nth(1);
  const m1Q2Text = await m1Step2.locator('.laps-step-question').innerText();
  console.log('M1 Step 2 Question:', m1Q2Text);
  if (m1Q2Text.includes('Seq=0')) {
    throw new Error('M1 Step 2 still leaks Seq=0!');
  }

  const m1Step2Margin = await m1Step2.locator('.pcap-inline-ref').first().evaluate(el => window.getComputedStyle(el).margin);
  console.log('M1 Step 2 Badge margin:', m1Step2Margin);
  if (m1Step2Margin !== '0px') {
    throw new Error(`Expected 0px margin on .pcap-inline-ref, got ${m1Step2Margin}`);
  }

  // Solve Tahap 2 to unlock Tahap 3
  await m1Step2.locator('input').fill('1');
  await m1Step2.locator('button:has-text("Periksa")').click();
  await page.waitForTimeout(400);

  // Check Tahap 3
  const m1Step3 = page.locator('.laps-step-card').nth(2);
  const m1Q3Badges = await m1Step3.locator('.pcap-inline-ref').allInnerTexts();
  console.log('M1 Step 3 Badges:', m1Q3Badges);
  if (m1Q3Badges.length !== 2 || m1Q3Badges[0] !== 'Paket No. 4' || m1Q3Badges[1] !== 'Paket No. 6') {
    throw new Error(`Expected ['Paket No. 4', 'Paket No. 6'], got ${JSON.stringify(m1Q3Badges)}`);
  }

  // --- CHECK MODUL 2 ---
  console.log('\n--- Checking Modul 2 LAPS (/misi/modul-2) ---');
  await page.goto('http://localhost:3000/misi/modul-2');
  await page.waitForTimeout(800);

  // Check Tahap 1
  const m2Step1 = page.locator('.laps-step-card').nth(0);
  const m2Q1Text = await m2Step1.locator('.laps-step-question').innerText();
  console.log('M2 Step 1 Question:', m2Q1Text);
  if (m2Q1Text.includes('10.0.5.10') || m2Q1Text.includes('10.x.x.x')) {
    throw new Error('M2 Step 1 still leaks IP 10.0.5.10 or 10.x.x.x!');
  }

  // Solve Tahap 1 & 2 to unlock Tahap 3
  await m2Step1.locator('input').fill('A');
  await m2Step1.locator('button:has-text("Periksa")').click();
  await page.waitForTimeout(400);

  const m2Step2 = page.locator('.laps-step-card').nth(1);
  await m2Step2.locator('input').fill('10.0.5.20');
  await m2Step2.locator('button:has-text("Periksa")').click();
  await page.waitForTimeout(400);

  // Check Tahap 3
  const m2Step3 = page.locator('.laps-step-card').nth(2);
  const m2Q3Text = await m2Step3.locator('.laps-step-question').innerText();
  const m2Q3Badges = await m2Step3.locator('.pcap-inline-ref').allInnerTexts();
  console.log('M2 Step 3 Question:', m2Q3Text);
  console.log('M2 Step 3 Badges:', m2Q3Badges);
  if (m2Q3Badges.length !== 1) {
    throw new Error(`Expected Paket No. 4 to appear only ONCE in M2 Step 3, got ${m2Q3Badges.length}`);
  }

  // Solve Tahap 3 to unlock Tahap 4
  await m2Step3.locator('input').fill('10.0.5.10');
  await m2Step3.locator('button:has-text("Periksa")').click();
  await page.waitForTimeout(400);

  // Check Tahap 4
  const m2Step4 = page.locator('.laps-step-card').nth(3);
  const m2Q4Html = await m2Step4.locator('.laps-step-question').innerHTML();
  if (m2Q4Html.includes('</button> ,')) {
    throw new Error('Found space before comma after badge in M2 Step 4!');
  }
  console.log('M2 Step 4 HTML verified (no space before comma).');

  console.log('\n--- All LAPS Finishing Touch verifications passed! ---');
  await browser.close();
}

main().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});

