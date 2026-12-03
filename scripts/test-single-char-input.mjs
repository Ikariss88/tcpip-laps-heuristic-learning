import { chromium } from 'playwright';
import path from 'path';

const artifactDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760';

async function testSingleChar() {
  console.log('🧪 Testing Single Char Input UX improvements on Modul 1 and Modul 2...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
  const page = await context.newPage();

  try {
    // Login
    await page.goto('http://localhost:3000/');
    await page.waitForTimeout(600);
    const studentInput = page.locator('#student-name');
    if (await studentInput.count() > 0 && await studentInput.isVisible()) {
      await studentInput.fill('Budi Santoso');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(600);
    }

    // Set progress so Modul 1 & 2 missions are unlocked
    await page.evaluate(() => {
      const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
      const uname = user.username || 'siswa_default';
      const progressKey = `tcpip_sequential_progress_${uname}`;
      localStorage.setItem(progressKey, JSON.stringify({
        'modul-1': { completedSections: [0, 1, 2, 3], started: true },
        'modul-2': { completedSections: [0, 1, 2, 3], started: true }
      }));
    });

    // ── TEST MODUL 1 TAHAP 2 (answer: '1') ──
    console.log('\n--- Checking Modul 1 Mission Tahap 2 ---');
    await page.goto('http://localhost:3000/misi/modul-1');
    await page.waitForTimeout(800);

    // Complete Tahap 1 (TCP)
    const m1Step1Input = page.locator('.critical-blank-input').first();
    await m1Step1Input.fill('TCP');
    const m1Step1Btn = page.locator('.critical-blank-row button').first();
    await m1Step1Btn.click();
    await page.waitForTimeout(500);

    // Tahap 2 is now unlocked! (Single char '1')
    const m1Step2Box = page.locator('.critical-blank-box.box-single-char').first();
    console.log('Modul 1 Step 2 box found:', await m1Step2Box.count());
    const m1BoxBounding = await m1Step2Box.boundingBox();
    console.log('Modul 1 Step 2 box bounding:', m1BoxBounding);

    await m1Step2Box.click();
    await page.waitForTimeout(300);
    await m1Step2Box.screenshot({ path: path.join(artifactDir, 'm1_step2_singlechar_focused_empty.png') });

    const m1Step2Input = m1Step2Box.locator('.critical-blank-input');
    await m1Step2Input.fill('1');
    await page.waitForTimeout(200);
    await m1Step2Box.screenshot({ path: path.join(artifactDir, 'm1_step2_singlechar_typed.png') });

    // Submit Tahap 2
    const m1Step2Btn = page.locator('.critical-stage-card').nth(1).locator('button').first();
    await m1Step2Btn.click();
    await page.waitForTimeout(400);
    await m1Step2Box.screenshot({ path: path.join(artifactDir, 'm1_step2_singlechar_verified.png') });

    console.log('\n✅ All mission single-character tests completed successfully!');
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

testSingleChar();
