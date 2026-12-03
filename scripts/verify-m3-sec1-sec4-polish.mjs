import { chromium } from 'playwright';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760';

async function main() {
  console.log('--- Verifying Modul 3 Bagian 1 & 4 Polish ---');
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

  // Setup progress so all Modul 3 sections are unlocked
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const uname = user.username || 'siswa_default';
    const progressKey = `tcpip_sequential_progress_${uname}`;
    localStorage.setItem(progressKey, JSON.stringify({
      'modul-1': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: true, completed: true },
      'modul-2': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: true, completed: true },
      'modul-3': { completedSections: [0, 1, 2, 3], started: true }
    }));
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('theme', 'light');
    localStorage.setItem('ids_lab_theme', 'light');
  });

  // Navigate to Modul 3
  console.log('Navigating to /modul/modul-3...');
  await page.goto('http://localhost:3000/modul/modul-3');
  await page.waitForTimeout(1000);

  // --------------------------------------------------------------------------
  // SECTION 1 (BAGIAN 1)
  // --------------------------------------------------------------------------
  console.log('\n--- Checking Bagian 1 ---');
  const sec1Card = page.locator('.collapsible-topic-card').nth(0);
  const sec1Body = sec1Card.locator('.section-body-collapsible');
  if (!(await sec1Body.isVisible())) {
    const sec1Toggle = sec1Card.locator('.section-header-toggle');
    await sec1Toggle.click();
    await page.waitForTimeout(500);
  }

  // 1. Verify Bagian 1 Benefits Grid
  const benefitCards = sec1Card.locator('.wireshark-benefit-card');
  const benefitCount = await benefitCards.count();
  console.log(`Found ${benefitCount} Wireshark benefit cards in Bagian 1.`);
  if (benefitCount !== 3) {
    throw new Error(`Expected 3 benefit cards, found ${benefitCount}`);
  }

  const titles = await sec1Card.locator('.wireshark-benefit-title').allInnerTexts();
  console.log('Benefit titles:', titles);

  // Check Bagian 1 Caption & Source
  const sec1Caption = await sec1Card.locator('.caption-desc-text').first().innerText();
  console.log('Sec 1 Caption:', sec1Caption);
  if (sec1Caption.includes('>')) {
    throw new Error(`Caption still contains '>' symbol: ${sec1Caption}`);
  }
  if (!sec1Caption.includes('File lalu Open')) {
    throw new Error(`Caption expected 'File lalu Open', got: ${sec1Caption}`);
  }

  const sec1Source = await sec1Card.locator('.caption-source-link').first().innerText();
  console.log('Sec 1 Source:', sec1Source);
  if (sec1Source.endsWith('.')) {
    throw new Error(`Sec 1 source link text has trailing dot: ${sec1Source}`);
  }

  // Check Bagian 1 code badge computed padding
  const codePadding = await page.evaluate(() => {
    const el = document.querySelector('.section-text code');
    if (!el) return null;
    const style = window.getComputedStyle(el);
    return {
      paddingLeft: style.paddingLeft,
      paddingRight: style.paddingRight,
      display: style.display,
      verticalAlign: style.verticalAlign
    };
  });
  console.log('Computed Code Badge Style:', codePadding);

  // Screenshot Bagian 1 in Light Mode
  await sec1Card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await sec1Card.screenshot({ path: path.join(ARTIFACTS_DIR, 'm3_sec1_benefits_caption_light.png') });
  console.log('Saved m3_sec1_benefits_caption_light.png');

  // Switch to Dark Theme
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    localStorage.setItem('ids_lab_theme', 'dark');
  });
  await page.waitForTimeout(400);
  await sec1Card.screenshot({ path: path.join(ARTIFACTS_DIR, 'm3_sec1_benefits_caption_dark.png') });
  console.log('Saved m3_sec1_benefits_caption_dark.png');

  // --------------------------------------------------------------------------
  // SECTION 4 (BAGIAN 4)
  // --------------------------------------------------------------------------
  console.log('\n--- Checking Bagian 4 ---');
  const sec4Card = page.locator('.collapsible-topic-card').nth(3);
  const sec4Body = sec4Card.locator('.section-body-collapsible');
  if (!(await sec4Body.isVisible())) {
    const sec4Toggle = sec4Card.locator('.section-header-toggle');
    await sec4Toggle.scrollIntoViewIfNeeded();
    await sec4Toggle.click();
    await page.waitForTimeout(500);
  }

  // Check Step 2 Subheading
  const sec4Text = await sec4Card.innerText();
  if (sec4Text.includes('Follow > TCP Stream')) {
    throw new Error(`Found 'Follow > TCP Stream' in Bagian 4 text!`);
  }
  if (!sec4Text.includes('Menu Follow lalu TCP Stream')) {
    throw new Error(`Expected 'Menu Follow lalu TCP Stream' in Bagian 4 text!`);
  }

  // Verify TCP Stream 2-column cards
  const tcpStreamCards = sec4Card.locator('.tcp-stream-card');
  const tcpStreamCount = await tcpStreamCards.count();
  console.log(`Found ${tcpStreamCount} TCP Stream color cards in Bagian 4.`);
  if (tcpStreamCount !== 2) {
    throw new Error(`Expected 2 TCP Stream cards, found ${tcpStreamCount}`);
  }

  const redCard = sec4Card.locator('.stream-card-request');
  const blueCard = sec4Card.locator('.stream-card-response');

  const redBorder = await redCard.evaluate(el => window.getComputedStyle(el).borderLeftColor);
  const blueBorder = await blueCard.evaluate(el => window.getComputedStyle(el).borderLeftColor);
  console.log('Red card borderLeftColor:', redBorder);
  console.log('Blue card borderLeftColor:', blueBorder);

  // Check Captions & Sources in Bagian 4
  const sec4Captions = await sec4Card.locator('.caption-desc-text').allInnerTexts();
  const sec4Sources = await sec4Card.locator('.caption-source-link').allInnerTexts();
  console.log('Sec 4 Captions:', sec4Captions);
  console.log('Sec 4 Sources:', sec4Sources);

  for (const cap of sec4Captions) {
    if (cap.includes('>')) {
      throw new Error(`Sec 4 caption still contains '>': ${cap}`);
    }
  }
  for (const src of sec4Sources) {
    if (src.endsWith('.')) {
      throw new Error(`Sec 4 source link text has trailing dot: ${src}`);
    }
  }

  // Screenshot Bagian 4 in Dark Mode
  await sec4Card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await sec4Card.screenshot({ path: path.join(ARTIFACTS_DIR, 'm3_sec4_stream_cards_dark.png') });
  console.log('Saved m3_sec4_stream_cards_dark.png');

  // Switch to Light Mode for Bagian 4
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('theme', 'light');
    localStorage.setItem('ids_lab_theme', 'light');
  });
  await page.waitForTimeout(400);
  await sec4Card.screenshot({ path: path.join(ARTIFACTS_DIR, 'm3_sec4_stream_cards_light.png') });
  console.log('Saved m3_sec4_stream_cards_light.png');

  console.log('\n--- All Bagian 1 & Bagian 4 verifications passed successfully! ---');
  await browser.close();
}

main().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
