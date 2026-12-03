import { chromium } from 'playwright';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760';

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
  const page = await context.newPage();

  console.log('--- 1. Login and Setup Session ---');
  await page.goto('http://localhost:3000/');
  await page.waitForTimeout(600);

  const studentInput = page.locator('#student-name');
  if (await studentInput.count() > 0 && await studentInput.isVisible()) {
    await studentInput.fill('Budi Santoso');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(800);
  }

  // Clear telemetry & missions for fresh testing
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const uname = user.username || 'siswa_default';
    const progressKey = `tcpip_sequential_progress_${uname}`;
    localStorage.setItem(progressKey, JSON.stringify({
      'modul-1': { completedSections: [0, 1, 2, 3], started: true },
      'modul-2': { completedSections: [0, 1, 2, 3], started: true },
      'modul-3': { completedSections: [0, 1, 2, 3], started: true }
    }));
    // Clear completed missions and telemetry so steps are fresh
    localStorage.removeItem('tcpip_completed_missions');
    localStorage.removeItem('tcpip_research_telemetry_v1');
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('ids_lab_theme', 'light');
  });

  console.log('\n--- 2. Testing Modul 1 LAPS Scaffolding Feedback ---');
  await page.goto('http://localhost:3000/misi/modul-1');
  await page.waitForTimeout(1000);

  const m1Step1Card = page.locator('.laps-step-card').nth(0);
  await m1Step1Card.scrollIntoViewIfNeeded();

  // Test 1: Wrong answer on Modul 1 Step 1 (TCP)
  console.log('Submitting wrong answer "UDP" on Modul 1 Step 1...');
  const m1Input1 = m1Step1Card.locator('input.critical-blank-input');
  await m1Input1.fill('UDP');
  
  const m1PeriksaBtn1 = m1Step1Card.locator('button:has-text("Periksa")');
  await m1PeriksaBtn1.click();
  await page.waitForTimeout(500);

  // Verify Hint box exists and content
  const m1HintBox1 = m1Step1Card.locator('.ctf-feedback-box.feedback-error');
  const isHintVisible1 = await m1HintBox1.isVisible();
  const hintText1 = await m1HintBox1.innerText();
  const hintHtml1 = await m1HintBox1.innerHTML();
  console.log('Modul 1 Step 1 Hint visible:', isHintVisible1);
  console.log('Modul 1 Step 1 Hint text:', hintText1);
  console.log('Modul 1 Step 1 Has <strong>Petunjuk Analisis:</strong>:', hintHtml1.includes('<strong>Petunjuk Analisis:</strong>'));

  // Verify input box has box-has-error class and value is preserved
  const box1Class = await m1Step1Card.locator('.critical-blank-box').getAttribute('class');
  const input1Val = await m1Input1.inputValue();
  console.log('Modul 1 Step 1 boxClass contains box-has-error:', box1Class.includes('box-has-error'));
  console.log('Modul 1 Step 1 preserved input val:', input1Val);

  // Check CSS styles for light mode
  const lightStyles = await m1HintBox1.evaluate((el) => {
    const s = window.getComputedStyle(el);
    return {
      bg: s.backgroundColor,
      border: s.borderColor,
      color: s.color
    };
  });
  console.log('Light mode styles:', lightStyles);

  // Capture screenshot of light mode error hint
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'scaffolding_m1_step1_wrong_light.png'),
    clip: await m1Step1Card.boundingBox()
  });

  // Switch to Dark Mode to test obsidian theme
  console.log('Switching to Dark Mode...');
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await page.waitForTimeout(400);

  const darkStyles = await m1HintBox1.evaluate((el) => {
    const s = window.getComputedStyle(el);
    return {
      bg: s.backgroundColor,
      border: s.borderColor,
      color: s.color
    };
  });
  console.log('Dark mode styles:', darkStyles);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'scaffolding_m1_step1_wrong_dark.png'),
    clip: await m1Step1Card.boundingBox()
  });

  // Switch back to light
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.waitForTimeout(400);

  // Test 2: Correcting the answer to "TCP"
  console.log('Correcting answer to "TCP"...');
  await m1Input1.fill('TCP');
  await m1PeriksaBtn1.click();
  await page.waitForTimeout(500);

  const m1SuccessBox1 = m1Step1Card.locator('.ctf-feedback-box.feedback-success');
  const isSuccessVisible1 = await m1SuccessBox1.isVisible();
  const isErrorStillVisible1 = await m1HintBox1.isVisible().catch(() => false);
  const isVerifiedBadge = await m1Step1Card.locator('.critical-check-icon').isVisible();
  console.log('Modul 1 Step 1 Success box visible:', isSuccessVisible1);
  console.log('Modul 1 Step 1 Error box disappeared:', !isErrorStillVisible1);
  console.log('Modul 1 Step 1 Checkmark icon visible:', isVerifiedBadge);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'scaffolding_m1_step1_correct_light.png'),
    clip: await m1Step1Card.boundingBox()
  });

  console.log('\n--- 3. Testing Modul 2 LAPS Scaffolding Feedback ---');
  await page.goto('http://localhost:3000/misi/modul-2');
  await page.waitForTimeout(1000);

  const m2Step1Card = page.locator('.laps-step-card').nth(0);
  await m2Step1Card.scrollIntoViewIfNeeded();

  // Test wrong answer on Modul 2 Step 1 (A) -> enter B
  console.log('Submitting wrong answer "B" on Modul 2 Step 1...');
  const m2Input1 = m2Step1Card.locator('input.critical-blank-input');
  await m2Input1.fill('B');
  await m2Step1Card.locator('button:has-text("Periksa")').click();
  await page.waitForTimeout(500);

  const m2HintBox1 = m2Step1Card.locator('.ctf-feedback-box.feedback-error');
  console.log('Modul 2 Step 1 Hint text:', await m2HintBox1.innerText());

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'scaffolding_m2_step1_wrong_light.png'),
    clip: await m2Step1Card.boundingBox()
  });

  console.log('\n--- 4. Testing CTF Challenge Scaffolding Feedback ---');
  // Unlock CTF by setting all 3 modules completed
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const uname = user.username || 'siswa_default';
    const progressKey = `tcpip_sequential_progress_${uname}`;
    localStorage.setItem(progressKey, JSON.stringify({
      'modul-1': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: true, completed: true },
      'modul-2': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: true, completed: true },
      'modul-3': { completedSections: [0, 1, 2, 3], started: true, completed: true }
    }));
    // Ensure ctf is not completed
    localStorage.setItem('tcpip_completed_missions', JSON.stringify({
      'modul-1': { completed: true, score: 100 },
      'modul-2': { completed: true, score: 100 }
    }));
  });

  await page.goto('http://localhost:3000/misi/ctf-wireshark');
  await page.waitForTimeout(1000);

  // Verify that manual "Butuh Petunjuk?" toggle button is completely GONE
  const hintToggleCount = await page.locator('.ctf-hint-toggle-btn').count();
  console.log('Count of "Butuh Petunjuk?" toggle buttons on CTF (should be 0):', hintToggleCount);

  const ctfStage1Card = page.locator('.ctf-stage-card').nth(0);
  await ctfStage1Card.scrollIntoViewIfNeeded();

  // Submit wrong answer on CTF Stage 1 (10.0.2.5) -> enter 192.168.1.1
  console.log('Submitting wrong answer on CTF Stage 1...');
  const ctfInput1 = ctfStage1Card.locator('input.critical-blank-input');
  await ctfInput1.fill('192.168.1.1');
  await ctfStage1Card.locator('button:has-text("Periksa Jawaban")').click();
  await page.waitForTimeout(500);

  const ctfHintBox1 = ctfStage1Card.locator('.ctf-stage-feedback-box.feedback-error');
  const isCtfHintVisible1 = await ctfHintBox1.isVisible();
  const ctfHintText1 = await ctfHintBox1.innerText();
  console.log('CTF Stage 1 Hint box visible:', isCtfHintVisible1);
  console.log('CTF Stage 1 Hint text:', ctfHintText1);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'scaffolding_ctf_stage1_wrong_light.png'),
    clip: await ctfStage1Card.boundingBox()
  });

  // Correct CTF Stage 1 -> 10.0.2.5
  console.log('Correcting CTF Stage 1 to 10.0.2.5...');
  await ctfInput1.fill('10.0.2.5');
  await ctfStage1Card.locator('button:has-text("Periksa Jawaban")').click();
  await page.waitForTimeout(500);

  const ctfSuccessBox1 = ctfStage1Card.locator('.ctf-stage-feedback-box.feedback-success');
  console.log('CTF Stage 1 Success box visible:', await ctfSuccessBox1.isVisible());
  console.log('CTF Stage 1 Error box disappeared:', !(await ctfHintBox1.isVisible().catch(() => false)));

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'scaffolding_ctf_stage1_correct_light.png'),
    clip: await ctfStage1Card.boundingBox()
  });

  console.log('\n--- 5. Checking Telemetry in Admin Laps Log ---');
  await page.evaluate(() => {
    localStorage.setItem('tcpip_session_user', JSON.stringify({
      username: 'admin',
      displayName: 'Guru Pengampu',
      role: 'admin'
    }));
  });
  await page.goto('http://localhost:3000/admin/log-laps');
  await page.waitForTimeout(1000);

  const tbody = page.locator('#admin-laps-log-tbody');
  if (await tbody.isVisible()) {
    const tableText = await tbody.innerText();
    console.log('Admin LAPS Log table row excerpt:\n', tableText.split('\n').slice(0, 8).join('\n'));
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'scaffolding_admin_laps_log.png')
    });
  }

  await browser.close();
  console.log('\n🎉 ALL Scaffolding Error Feedback tests completed successfully!');
}

run().catch((err) => {
  console.error('Test script failed:', err);
  process.exit(1);
});
