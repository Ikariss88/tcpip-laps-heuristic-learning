import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

async function runTest() {
  const outDir = path.resolve('scratch/screenshots/new_changes_verification');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  console.log('🧪 Starting Verification of New Requested Changes...');
  const results = {};

  try {
    // 1. Visit App & Login
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    // Fill login
    const nameInput = page.locator('#student-name');
    if (await nameInput.isVisible()) {
      await nameInput.fill('Budi Santoso');
      await page.locator('button[type="submit"]').click();
      await page.waitForTimeout(600);
    }

    // A. Check Beranda Before Starting
    console.log('\n--- Checking Beranda Initial State ---');
    await page.waitForSelector('.module-card');

    // Check 1: List style of Pokok Bahasan
    const listStyle = await page.locator('.module-sections-preview-list').first().evaluate((el) => {
      return window.getComputedStyle(el).listStyleType;
    });
    results.pokokBahasanNoBullet = listStyle === 'none';
    console.log(`✓ Pokok Bahasan list-style is none (No bullets): ${results.pokokBahasanNoBullet}`);

    // Check 2: No progress bar track & No 40%
    const progressBarCount = await page.locator('.progress-bar-track').count();
    const berandaContent = await page.locator('.student-hero-banner').innerText();
    results.noProgressBarTrack = progressBarCount === 0;
    results.no40Percent = !berandaContent.includes('40%');
    console.log(`✓ Progress bar track removed: ${results.noProgressBarTrack}`);
    console.log(`✓ No "40%" text in Beranda: ${results.no40Percent}`);
    console.log(`  Current progress text: "${await page.locator('.student-progress-wrapper').innerText()}"`);

    // Screenshot initial Beranda
    await page.screenshot({ path: path.join(outDir, '01_beranda_initial.png') });

    // B. Open Modul 1
    console.log('\n--- Opening Modul 1 ---');
    const m1Btn = page.locator('.module-card:nth-child(1) button').first();
    await m1Btn.click();
    await page.waitForSelector('.collapsible-topic-card');

    // Check 3: No "Prinsip Dasar TCP/IP • Estimasi 40 Menit" in topNav
    const topNavText = await page.locator('.module-top-nav').innerText();
    const topNavStepCount = await page.locator('.module-top-nav .module-step-indicator').count();
    results.noHeaderStepIndicatorModul1 = topNavStepCount === 0 && !topNavText.includes('Estimasi');
    console.log(`✓ Top right indicator removed from Modul 1 top nav: ${results.noHeaderStepIndicatorModul1}`);

    // Check 4: Numbers 01–04 at the left of accordion titles
    const seqBadges = page.locator('.section-seq-badge');
    const badgeCount = await seqBadges.count();
    const badgeTexts = [];
    for (let i = 0; i < badgeCount; i++) {
      badgeTexts.push(await seqBadges.nth(i).innerText());
    }
    results.hasSeqBadges01To04 = badgeTexts.join(',') === '01,02,03,04';
    console.log(`✓ Sequence numbers 01–04 present at left of title: ${results.hasSeqBadges01To04} (${badgeTexts.join(', ')})`);

    // Check 5: Right-aligned badge wrapper (flex items-center gap-3)
    const rightWrappers = page.locator('.section-header-right');
    const rightWrapperCount = await rightWrappers.count();
    results.hasRightBadgeWrapper = rightWrapperCount === 4;
    console.log(`✓ Right-aligned [Badge + Arrow] wrapper present on all 4 headers: ${results.hasRightBadgeWrapper}`);

    // Verify horizontal alignment of right wrappers
    const rightPositions = [];
    for (let i = 0; i < rightWrapperCount; i++) {
      const box = await rightWrappers.nth(i).boundingBox();
      if (box) rightPositions.push(Math.round(box.x + box.width));
    }
    // All right edges should be identical (aligned vertically)
    const allRightAligned = rightPositions.every(x => Math.abs(x - rightPositions[0]) <= 2);
    results.badgesRightAligned = allRightAligned;
    console.log(`✓ Status badges and arrows are perfectly right-aligned vertically: ${results.badgesRightAligned} (x-right: ${rightPositions[0]}px)`);

    // Screenshot Modul 1 Accordion
    await page.screenshot({ path: path.join(outDir, '02_modul1_accordion_aligned.png') });

    // C. Answer question in Section 1 to advance progress
    console.log('\n--- Answering Question in Section 1 to Advance Progress ---');
    // Section 1 is open by default
    // Select Option B (index 1) which is correct for Question 1
    await page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(1) .option-item').nth(1).click();
    await page.waitForTimeout(200);
    await page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(1) .btn-submit-answer').click();
    await page.waitForTimeout(300);

    // D. Return to Beranda and check dynamic badge & button
    console.log('\n--- Returning to Beranda & Checking Dynamic Badge & Button ---');
    await page.locator('.btn:has-text("Kembali ke Beranda")').click();
    await page.waitForSelector('.module-card');

    const m1CardBadge = await page.locator('.module-card:nth-child(1) .badge').innerText();
    const m1CardBtn = await page.locator('.module-card:nth-child(1) button').innerText();
    results.m1DynamicBadge = m1CardBadge.toLowerCase().includes('sedang dipelajari');
    results.m1DynamicButton = m1CardBtn.toLowerCase().includes('lanjutkan belajar');
    console.log(`✓ Modul 1 badge dynamically changed to "SEDANG DIPELAJARI": ${results.m1DynamicBadge} ("${m1CardBadge}")`);
    console.log(`✓ Modul 1 button dynamically changed to "Lanjutkan Belajar →": ${results.m1DynamicButton} ("${m1CardBtn}")`);

    // Screenshot Beranda with In-Progress status
    await page.screenshot({ path: path.join(outDir, '03_beranda_in_progress.png') });

    // E. Test Modul 2 Top Nav
    console.log('\n--- Testing Modul 2 Top Nav ---');
    // Set progress in localStorage to unlock Modul 2
    await page.evaluate(() => {
      const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
      const key = `tcpip_sequential_progress_${user.username || 'siswa_budi'}`;
      localStorage.setItem(key, JSON.stringify({
        'modul-1': { completedSections: [0, 1, 2, 3], missionCompleted: true, completed: true },
        'modul-2': { completedSections: [0], missionCompleted: false, completed: false, started: true }
      }));
    });
    // Reload dashboard to apply state
    await page.reload();
    await page.waitForSelector('.module-card');

    const m2Btn = page.locator('.module-card:nth-child(2) button').first();
    await m2Btn.click();
    await page.waitForSelector('.collapsible-topic-card');

    const topNavStepCountM2 = await page.locator('.module-top-nav .module-step-indicator').count();
    const topNavTextM2 = await page.locator('.module-top-nav').innerText();
    results.noHeaderStepIndicatorModul2 = topNavStepCountM2 === 0 && !topNavTextM2.includes('Estimasi');
    console.log(`✓ Top right indicator removed from Modul 2 top nav: ${results.noHeaderStepIndicatorModul2}`);

    // Modul 2 Seq numbers 01–04
    const m2SeqBadges = page.locator('.section-seq-badge');
    const m2BadgeTexts = [];
    for (let i = 0; i < await m2SeqBadges.count(); i++) {
      m2BadgeTexts.push(await m2SeqBadges.nth(i).innerText());
    }
    results.modul2SeqBadges = m2BadgeTexts.join(',') === '01,02,03,04';
    console.log(`✓ Modul 2 sequence numbers 01–04 present: ${results.modul2SeqBadges} (${m2BadgeTexts.join(', ')})`);

    await page.screenshot({ path: path.join(outDir, '04_modul2_accordion.png') });

  } catch (err) {
    console.error('Test error:', err);
    results.error = err.message;
  } finally {
    await browser.close();
  }

  console.log('\n=======================================');
  console.log('🏁 NEW CHANGES VERIFICATION SUMMARY');
  console.log('=======================================');
  console.log(`1. Pokok Bahasan list-style: none (No bullet) : ${results.pokokBahasanNoBullet ? 'PASS' : 'FAIL'}`);
  console.log(`2. Progress bar track removed                 : ${results.noProgressBarTrack ? 'PASS' : 'FAIL'}`);
  console.log(`3. No "40%" text in Beranda                   : ${results.no40Percent ? 'PASS' : 'FAIL'}`);
  console.log(`4. Modul 1 Top Nav no indicator               : ${results.noHeaderStepIndicatorModul1 ? 'PASS' : 'FAIL'}`);
  console.log(`5. Sequence numbers 01–04 on accordion        : ${results.hasSeqBadges01To04 ? 'PASS' : 'FAIL'}`);
  console.log(`6. Right [Badge + Arrow] wrapper present      : ${results.hasRightBadgeWrapper ? 'PASS' : 'FAIL'}`);
  console.log(`7. Badges and arrows vertically aligned right : ${results.badgesRightAligned ? 'PASS' : 'FAIL'}`);
  console.log(`8. Modul 1 Dynamic Badge ("SEDANG DIPELAJARI"): ${results.m1DynamicBadge ? 'PASS' : 'FAIL'}`);
  console.log(`9. Modul 1 Dynamic Button ("Lanjutkan Belajar"): ${results.m1DynamicButton ? 'PASS' : 'FAIL'}`);
  console.log(`10. Modul 2 Top Nav no indicator              : ${results.noHeaderStepIndicatorModul2 ? 'PASS' : 'FAIL'}`);
  console.log(`11. Modul 2 Sequence numbers 01–04            : ${results.modul2SeqBadges ? 'PASS' : 'FAIL'}`);
  console.log('=======================================\n');
}

runTest();
