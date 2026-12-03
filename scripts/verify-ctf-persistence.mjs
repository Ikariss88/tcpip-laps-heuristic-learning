import { chromium } from 'playwright';

async function main() {
  console.log('--- Verifying CTF Answer Persistence Across Navigation ---');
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

  // Unlock all 3 modules so CTF is unlocked (but CTF is not completed yet)
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const uname = user.username || 'siswa_default';
    const progressKey = `tcpip_sequential_progress_${uname}`;
    localStorage.setItem(progressKey, JSON.stringify({
      'modul-1': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: true, completed: true },
      'modul-2': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: true, completed: true },
      'modul-3': { completedSections: [0, 1, 2, 3], started: true, completed: true }
    }));
  });

  // 2. Navigate to CTF and answer Stage 1 & 2, plus partial draft on Stage 3
  console.log('Navigating to /misi/ctf-wireshark...');
  await page.goto('http://localhost:3000/misi/ctf-wireshark');
  await page.waitForTimeout(800);

  const stage1 = page.locator('.ctf-stage-card').nth(0);
  await stage1.locator('input').fill('10.0.2.5');
  await stage1.locator('button:has-text("Periksa Jawaban")').click();
  await page.waitForTimeout(400);

  const stage2 = page.locator('.ctf-stage-card').nth(1);
  await stage2.locator('input').fill('41902');
  await stage2.locator('button:has-text("Periksa Jawaban")').click();
  await page.waitForTimeout(400);

  const stage3 = page.locator('.ctf-stage-card').nth(2);
  await stage3.locator('input').fill('HT');
  await page.waitForTimeout(200);

  // 3. Navigate away to Dashboard and Modul 3
  console.log('Navigating to Dashboard and Modul 3...');
  await page.locator('button:has-text("Kembali ke Beranda")').click();
  await page.waitForTimeout(600);
  await page.goto('http://localhost:3000/modul/modul-3');
  await page.waitForTimeout(600);

  // 4. Return to CTF Challenge
  console.log('Returning to /misi/ctf-wireshark...');
  await page.goto('http://localhost:3000/misi/ctf-wireshark');
  await page.waitForTimeout(800);

  // 5. Verify Stage 1, Stage 2, and Stage 3 state persisted!
  const s1Class = await page.locator('.ctf-stage-card').nth(0).getAttribute('class');
  const s2Class = await page.locator('.ctf-stage-card').nth(1).getAttribute('class');
  const s1Val = await page.locator('.ctf-stage-card').nth(0).locator('input').inputValue();
  const s2Val = await page.locator('.ctf-stage-card').nth(1).locator('input').inputValue();
  const s3Val = await page.locator('.ctf-stage-card').nth(2).locator('input').inputValue();

  console.log('Stage 1 class:', s1Class, '| val:', s1Val);
  console.log('Stage 2 class:', s2Class, '| val:', s2Val);
  console.log('Stage 3 draft val:', s3Val);

  if (!s1Class.includes('stage-solved') || s1Val !== '10.0.2.5') {
    throw new Error('Stage 1 solved state or value did not persist!');
  }
  if (!s2Class.includes('stage-solved') || s2Val !== '41902') {
    throw new Error('Stage 2 solved state or value did not persist!');
  }
  if (s3Val !== 'HT') {
    throw new Error(`Stage 3 draft value expected 'HT', got '${s3Val}'`);
  }

  console.log('\n--- CTF Answer Persistence verification passed successfully! ---');
  await browser.close();
}

main().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});

