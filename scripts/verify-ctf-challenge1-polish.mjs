import { chromium } from 'playwright';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760';

async function main() {
  console.log('--- Verifying CTF Challenge 1: Follow the Leader Polish ---');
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

  // Unlock all 3 modules and missions so CTF is unlocked
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const uname = user.username || 'siswa_default';
    const progressKey = `tcpip_sequential_progress_${uname}`;
    localStorage.setItem(progressKey, JSON.stringify({
      'modul-1': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: true, completed: true },
      'modul-2': { completedSections: [0, 1, 2, 3], started: true, missionCompleted: true, completed: true },
      'modul-3': { completedSections: [0, 1, 2, 3], started: true, completed: true }
    }));
    // Clear previous telemetry to test fresh wrongAttempts
    const allTel = JSON.parse(localStorage.getItem('tcpip_research_telemetry_v1') || '{}');
    delete allTel[uname];
    localStorage.setItem('tcpip_research_telemetry_v1', JSON.stringify(allTel));
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('theme', 'light');
    localStorage.setItem('ids_lab_theme', 'light');
  });

  // Navigate to CTF Challenge 1
  console.log('Navigating to /misi/ctf-wireshark...');
  await page.goto('http://localhost:3000/misi/ctf-wireshark');
  await page.waitForTimeout(1000);

  // 1. Verify Button Texts (No emojis or ↗) and No Purple Drop-Shadow
  const downloadBtn = page.locator('a[download="FollowTheLeader.pcap"]');
  const refBtn = page.locator('a[href*="ctfacademy.github.io/network/challenge1"]');
  const streamBtn = page.locator('.wireshark-stream-btn');

  const downloadText = (await downloadBtn.innerText()).trim();
  const refText = (await refBtn.innerText()).trim();
  const streamText = (await streamBtn.innerText()).trim();

  console.log('Download button text:', downloadText);
  console.log('Reference button text:', refText);
  console.log('Stream button text:', streamText);

  if (downloadText !== 'Unduh File FollowTheLeader.pcap') {
    throw new Error(`Unexpected download button text: ${downloadText}`);
  }
  if (refText !== 'Referensi: CTF Academy Challenge 1') {
    throw new Error(`Unexpected reference button text: ${refText}`);
  }
  if (streamText !== 'Follow TCP Stream') {
    throw new Error(`Unexpected stream button text: ${streamText}`);
  }

  for (const [label, loc] of [['Download', downloadBtn], ['Reference', refBtn], ['Stream', streamBtn]]) {
    const shadow = await loc.evaluate(el => window.getComputedStyle(el).boxShadow);
    console.log(`${label} button boxShadow:`, shadow);
    if (shadow !== 'none') {
      throw new Error(`Expected boxShadow 'none' on ${label} button, got: ${shadow}`);
    }
  }

  // 2. Test Wrong Answer & Petunjuk Analisis + Telemetry on Stage 1
  console.log('\n--- Testing Stage 1 Wrong Answer & Scaffolding ---');
  const stage1Card = page.locator('.ctf-stage-card').nth(0);
  await stage1Card.locator('input').fill('192.168.1.1');
  await stage1Card.locator('button:has-text("Periksa Jawaban")').click();
  await page.waitForTimeout(300);

  const stage1Error = stage1Card.locator('.ctf-stage-feedback-box.feedback-error');
  if (!(await stage1Error.isVisible())) {
    throw new Error('Expected Stage 1 error feedback box to be visible!');
  }
  const errorText = await stage1Error.innerText();
  const errorStyles = await stage1Error.evaluate(el => {
    const cs = window.getComputedStyle(el);
    return { bg: cs.backgroundColor, border: cs.borderColor, color: cs.color };
  });
  console.log('Stage 1 Error Text:', errorText);
  console.log('Stage 1 Error Styles:', errorStyles);

  // Verify telemetry wrongAttempts = 1
  const wrongCount1 = await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const uname = user.username || 'siswa_default';
    const allTel = JSON.parse(localStorage.getItem('tcpip_research_telemetry_v1') || '{}');
    const tel = allTel[uname] || {};
    return tel.ctf?.stageAttempts?.['1']?.wrongAttempts || 0;
  });
  console.log('Telemetry Stage 1 wrongAttempts:', wrongCount1);
  if (wrongCount1 !== 1) {
    throw new Error(`Expected Stage 1 wrongAttempts to be 1, got ${wrongCount1}`);
  }

  // 3. Test Correct Answer on Stage 1 & Solved Card Cleanup
  console.log('\n--- Testing Stage 1 Correct Answer & Neutral Border ---');
  await stage1Card.locator('input').fill('10.0.2.5');
  await stage1Card.locator('button:has-text("Periksa Jawaban")').click();
  await page.waitForTimeout(400);

  // Check card border is neutral #e5e7eb (rgb(229, 231, 235))
  const solvedBorder = await stage1Card.evaluate(el => window.getComputedStyle(el).borderColor);
  console.log('Solved Stage 1 Card Border:', solvedBorder);
  if (solvedBorder !== 'rgb(229, 231, 235)') {
    throw new Error(`Expected neutral border rgb(229, 231, 235), got: ${solvedBorder}`);
  }

  // Verify NO small '✓ Terverifikasi' button in action row
  const actionRowText = await stage1Card.locator('.ctf-stage-action-row').innerText();
  console.log('Stage 1 Action Row Text:', JSON.stringify(actionRowText));
  if (actionRowText.includes('Terverifikasi')) {
    throw new Error(`Found unexpected 'Terverifikasi' inside action row!`);
  }

  // 4. Solve Stage 2 to unlock Stage 3 and check Stage 3 question
  console.log('\n--- Unlocking & Checking Stage 3 ---');
  const stage2Card = page.locator('.ctf-stage-card').nth(1);
  await stage2Card.locator('input').fill('41902');
  await stage2Card.locator('button:has-text("Periksa Jawaban")').click();
  await page.waitForTimeout(400);

  const stage3Card = page.locator('.ctf-stage-card').nth(2);
  const stage3Question = await stage3Card.locator('.ctf-stage-question').innerText();
  console.log('Stage 3 Question:', stage3Question);
  if (stage3Question.includes('GET / HTTP/1.1') || stage3Question.includes('HTTP')) {
    throw new Error(`Stage 3 question still leaks HTTP/GET: ${stage3Question}`);
  }

  // Test wrong answer on Stage 3
  await stage3Card.locator('input').fill('DNS');
  await stage3Card.locator('button:has-text("Periksa Jawaban")').click();
  await page.waitForTimeout(300);

  const stage3Error = stage3Card.locator('.ctf-stage-feedback-box.feedback-error');
  if (!(await stage3Error.isVisible())) {
    throw new Error('Expected Stage 3 error feedback box to be visible!');
  }

  // Solve Stage 3 and Stage 4 to unlock Stage 5
  await stage3Card.locator('input').fill('HTTP');
  await stage3Card.locator('button:has-text("Periksa Jawaban")').click();
  await page.waitForTimeout(400);

  const stage4Card = page.locator('.ctf-stage-card').nth(3);
  await stage4Card.locator('input').fill('200');
  await stage4Card.locator('button:has-text("Periksa Jawaban")').click();
  await page.waitForTimeout(400);

  // 5. Check Stage 5 Button Text (No 🚩) & Shadow
  console.log('\n--- Checking Stage 5 Button ---');
  const stage5Card = page.locator('.ctf-stage-card').nth(4);
  const flagBtn = stage5Card.locator('button');
  const flagBtnText = (await flagBtn.innerText()).trim();
  const flagBtnShadow = await flagBtn.evaluate(el => window.getComputedStyle(el).boxShadow);
  console.log('Stage 5 Flag Button Text:', flagBtnText);
  console.log('Stage 5 Flag Button Shadow:', flagBtnShadow);

  if (flagBtnText !== 'Kirim Flag CTF') {
    throw new Error(`Expected 'Kirim Flag CTF', got: ${flagBtnText}`);
  }
  if (flagBtnShadow !== 'none') {
    throw new Error(`Expected 'none' shadow on Flag button, got: ${flagBtnShadow}`);
  }

  // Take screenshots in Light Mode
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'ctf_challenge1_hero_light.png') });
  await stage1Card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'ctf_challenge1_cards_light.png') });

  // Switch to Dark Mode and screenshot
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    localStorage.setItem('ids_lab_theme', 'dark');
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'ctf_challenge1_cards_dark.png') });

  console.log('\n--- All CTF Challenge 1 verifications passed successfully! ---');
  await browser.close();
}

main().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
