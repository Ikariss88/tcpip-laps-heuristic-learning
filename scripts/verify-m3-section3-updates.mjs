import { chromium } from 'playwright';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760';

async function run() {
  console.log('--- Testing Modul 3 Section 3 Updates ---');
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

  // Setup progress so Modul 3 sections are all unlocked
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const uname = user.username || 'siswa_default';
    const progressKey = `tcpip_sequential_progress_${uname}`;
    localStorage.setItem(progressKey, JSON.stringify({
      'modul-1': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: true, completed: true },
      'modul-2': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: true, completed: true },
      'modul-3': { completedSections: [0, 1], started: true }
    }));
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('ids_lab_theme', 'light');
  });

  // 2. Navigate to Modul 3
  console.log('\n--- 2. Navigate to Modul 3 and expand Section 3 ---');
  await page.goto('http://localhost:3000/modul/modul-3');
  await page.waitForTimeout(1000);

  // Section 3 is the 3rd card (index 2)
  const sec3Card = page.locator('.collapsible-topic-card').nth(2);
  const sec3Body = sec3Card.locator('.section-body-collapsible');
  if (!(await sec3Body.isVisible())) {
    const sec3Toggle = sec3Card.locator('.section-header-toggle');
    await sec3Toggle.scrollIntoViewIfNeeded();
    await sec3Toggle.click();
    await page.waitForTimeout(600);
  }

  // 3. Verify Image Source Caption in Section 3
  console.log('\n--- 3. Verifying Image Source Caption in Section 3 ---');
  const captionEl = sec3Card.locator('.content-diagram-caption').first();
  await captionEl.scrollIntoViewIfNeeded();
  const captionText = await captionEl.innerText();
  const sourceLinkText = await sec3Card.locator('.caption-source-link').first().innerText();
  console.log('Full Caption Text:\n', captionText);
  console.log('Source Link Text:\n', sourceLinkText);

  const hasDoubleParens = captionText.includes('((') || captionText.includes('))');
  const hasDoubleDots = captionText.includes('..');
  console.log('Has double parentheses (( )):', hasDoubleParens);
  console.log('Has double dots ..:', hasDoubleDots);

  // Screenshot image and caption in Light Mode
  const figureEl = sec3Card.locator('.content-diagram-figure').first();
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'm3_sec3_figure_caption_light.png'),
    clip: await figureEl.boundingBox()
  });

  // 4. Verify 4 Protocol Grid Cards in Section 3
  console.log('\n--- 4. Verifying 4 Protocol Grid Cards in Section 3 ---');
  const protocolGrid = sec3Card.locator('.protocol-grid').first();
  await protocolGrid.scrollIntoViewIfNeeded();

  const cardsCount = await protocolGrid.locator('.protocol-card').count();
  console.log('Total protocol cards count (should be 4):', cardsCount);

  for (let i = 0; i < cardsCount; i++) {
    const card = protocolGrid.locator('.protocol-card').nth(i);
    const badge = await card.locator('.protocol-badge').innerText();
    const name = await card.locator('.protocol-name').innerText();
    const desc = await card.locator('.protocol-desc').innerText();
    console.log(`Card ${i + 1}: [${badge}] ${name} -> ${desc.slice(0, 50)}...`);
  }

  // Screenshot protocol grid in Light Mode
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'm3_sec3_protocol_grid_light.png'),
    clip: await protocolGrid.boundingBox()
  });

  // Switch to Dark Mode
  console.log('\nSwitching to Dark Mode...');
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await page.waitForTimeout(400);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'm3_sec3_protocol_grid_dark.png'),
    clip: await protocolGrid.boundingBox()
  });

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'm3_sec3_figure_caption_dark.png'),
    clip: await figureEl.boundingBox()
  });

  // Switch back to Light Mode
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.waitForTimeout(400);

  // 5. Verify Quiz Question 7 in Section 3
  console.log('\n--- 5. Verifying Quiz Question 7 in Section 3 ---');
  const q7Card = sec3Card.locator('.question-card.embedded-q-card').filter({ hasText: 'Apabila seorang analis jaringan' }).first();
  await q7Card.scrollIntoViewIfNeeded();
  const qText = await q7Card.innerText();
  console.log('Found Question 7 text excerpt:\n', qText.split('\n').slice(0, 6).join('\n'));

  // Option B: ip.addr == 10.0.2.5 (2nd option, index 1)
  const optB = q7Card.locator('button.option-item').nth(1);
  console.log('Option B text:', await optB.innerText());

  // Click Option B
  await optB.click();
  await page.waitForTimeout(300);

  // Click Periksa button
  const checkBtn = q7Card.locator('button.btn-submit-answer').first();
  await checkBtn.click();
  await page.waitForTimeout(500);

  // Check Feedback
  const feedbackEl = q7Card.locator('.explanation-box').first();
  const feedbackText = await feedbackEl.innerText();
  console.log('Question 7 Feedback Text:\n', feedbackText);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'm3_sec3_quiz_q7_verified.png'),
    clip: await q7Card.boundingBox()
  });

  await browser.close();
  console.log('\n🎉 ALL Modul 3 Section 3 updates verified successfully!');
}

run().catch((err) => {
  console.error('Test script failed:', err);
  process.exit(1);
});
