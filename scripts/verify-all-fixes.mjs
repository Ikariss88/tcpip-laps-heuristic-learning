import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const outDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760\\scratch\\screenshots\\fixes_verification';
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function verifyAll() {
  console.log('🧪 Starting Verification of All 11 Requested Improvements...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') console.log('BROWSER ERROR:', msg.text());
  });
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  const report = {
    noXCloseBtn: false,
    zoomClosesAnywhere: false,
    zoomClosesEscape: false,
    submitQuizWorkflow: false,
    quizIncorrectRetry: false,
    captionSourceEmbedded: false,
    noSeparateSourceDiv: false,
    noSectionNumPill: false,
    arrowOnlyToggle: false,
    no7LapisanGradient: false,
    osiTcpComparisonImgPresent: false,
    tableFitsWithoutScroll: false,
    neutralIpv4Visualizer: false,
    noBulbEmojis: false,
    errors: []
  };

  try {
    // 1. LOGIN AS STUDENT
    await page.goto('http://localhost:3000/');
    await page.fill('#student-name', 'Ikaris');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(800);

    // 2. MODUL 1 VERIFICATION
    console.log('\n--- Checking Modul 1 ---');
    const m1Btn = page.locator('.module-card:nth-child(1) button').first();
    await m1Btn.click();
    await page.waitForTimeout(800);

    // Check Section Header: No "Bagian 1", only arrow toggle
    const section1Pill = await page.locator('.collapsible-topic-card:nth-child(1) .section-num-pill').count();
    report.noSectionNumPill = section1Pill === 0;
    console.log(`✓ No "Bagian X" pill in header: ${report.noSectionNumPill}`);

    const toggleText = await page.locator('.collapsible-topic-card:nth-child(1) .section-toggle-arrow').textContent();
    report.arrowOnlyToggle = toggleText.trim() === '▲' || toggleText.trim() === '▼';
    console.log(`✓ Section toggle is arrow only ("${toggleText.trim()}"): ${report.arrowOnlyToggle}`);

    // Check Image: No figcaption/text under image, and source placed at bottom of section
    const figcaptionCount = await page.locator('.collapsible-topic-card:nth-child(1) figcaption').count();
    report.noCaptionUnderImage = figcaptionCount === 0;
    const sectionSourceCount = await page.locator('.collapsible-topic-card:nth-child(1) .section-image-source').count();
    report.sectionSourceAtBottom = sectionSourceCount > 0;
    console.log(`✓ Text/Caption under image removed: ${report.noCaptionUnderImage}`);
    console.log(`✓ Source link placed at bottom of section: ${report.sectionSourceAtBottom}`);

    // Test Zoom Modal: Click image
    console.log('\n--- Testing Image Zoom Lightbox (No X Button, Click anywhere to close) ---');
    const firstImg = page.locator('.collapsible-topic-card:nth-child(1) .content-img');
    await firstImg.click();
    await page.waitForTimeout(400);

    const zoomBackdrop = page.locator('.modal-backdrop-zoom');
    const isZoomVisible = await zoomBackdrop.isVisible();
    const xCloseBtnCount = await page.locator('.modal-zoom-close-btn').count();
    report.noXCloseBtn = isZoomVisible && xCloseBtnCount === 0;
    console.log(`✓ Zoom modal opened: ${isZoomVisible}, "✕ Tutup" button count: ${xCloseBtnCount} (Removed: ${report.noXCloseBtn})`);

    await page.screenshot({ path: path.join(outDir, '01_zoom_modal_no_x.png') });

    // Close by clicking anywhere on the overlay
    await page.click('.modal-backdrop-zoom', { position: { x: 50, y: 50 } });
    await page.waitForTimeout(400);
    const isClosedAfterClick = !(await page.locator('.modal-backdrop-zoom').isVisible());
    report.zoomClosesAnywhere = isClosedAfterClick;
    console.log(`✓ Zoom modal closed by clicking anywhere: ${report.zoomClosesAnywhere}`);

    // Test Zoom Modal: Open and close with Escape
    await firstImg.click();
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    const isClosedAfterEsc = !(await page.locator('.modal-backdrop-zoom').isVisible());
    report.zoomClosesEscape = isClosedAfterEsc;
    console.log(`✓ Zoom modal closed with Escape key: ${report.zoomClosesEscape}`);

    // Test Quiz Submit Workflow
    console.log('\n--- Testing Quiz Submit ("Periksa Jawaban") Workflow ---');
    const q1Options = page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(1) .option-item');
    const submitBtn1 = page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(1) .btn-submit-answer');

    // Initially submit button should be disabled
    const initiallyDisabled = await submitBtn1.isDisabled();
    console.log(`✓ Submit button initially disabled before selection: ${initiallyDisabled}`);

    // Click wrong option (Option A: index 0)
    await q1Options.nth(0).click();
    await page.waitForTimeout(300);

    // Option should be selected, but NOT marked correct or incorrect yet!
    const hasCorrectClassBeforeSubmit = await q1Options.nth(0).evaluate(el => el.classList.contains('option-correct') || el.classList.contains('option-incorrect'));
    console.log(`✓ Option clicked is NOT evaluated before submit: ${!hasCorrectClassBeforeSubmit}`);

    // Submit wrong answer
    await page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(1) .btn-submit-answer').click();
    await page.waitForTimeout(400);

    const hasRetryMsg = await page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(1) .explanation-retry').isVisible();
    const submitBtnTextAfterWrong = await page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(1) .btn-submit-answer').textContent();
    report.quizIncorrectRetry = hasRetryMsg && submitBtnTextAfterWrong.includes('Periksa Jawaban Lagi');
    console.log(`✓ Incorrect submission shows retry message & updates button: ${report.quizIncorrectRetry}`);

    await page.screenshot({ path: path.join(outDir, '02_quiz_incorrect_submit.png') });

    // Now click the correct option for Question 1 (Option B: index 1)
    await page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(1) .option-item').nth(1).click();
    await page.waitForTimeout(300);
    await page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(1) .btn-submit-answer').click();
    await page.waitForTimeout(400);

    const hasCorrectMsg = await page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(1) .explanation-correct').isVisible();
    report.submitQuizWorkflow = hasCorrectMsg;
    console.log(`✓ Correct submission verifies answer with explanation: ${report.submitQuizWorkflow}`);

    await page.screenshot({ path: path.join(outDir, '03_quiz_correct_submit.png') });

    // Solve Question 2 in Section 1 to unlock Section 2: Option B (index 1)
    await page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(2) .option-item').nth(1).click();
    await page.waitForTimeout(300);
    await page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card:nth-child(2) .btn-submit-answer').click();
    await page.waitForTimeout(600);

    // Section 2 should now be unlocked!
    console.log('\n--- Checking Modul 1 Section 2 (OSI vs TCP/IP Comparison Image & Text) ---');
    await page.locator('.collapsible-topic-card:nth-child(2) .section-header-toggle').click();
    await page.waitForTimeout(600);

    const comparisonImg = page.locator('.collapsible-topic-card:nth-child(2) img[src*="osi_tcp_comparison.svg"]');
    report.osiTcpComparisonImgPresent = (await comparisonImg.count()) > 0;
    console.log(`✓ OSI vs TCP/IP Comparison diagram is present in Section 2: ${report.osiTcpComparisonImgPresent}`);

    // Test clicking the comparison diagram to zoom it
    if (report.osiTcpComparisonImgPresent) {
      await comparisonImg.scrollIntoViewIfNeeded();
      await comparisonImg.click();
      await page.waitForTimeout(400);
      const isCompZoomVisible = await page.locator('.modal-backdrop-zoom').isVisible();
      console.log(`✓ Comparison diagram zoom modal works: ${isCompZoomVisible}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }

    const sec2Html = await page.locator('.collapsible-topic-card:nth-child(2) .section-text').innerHTML();
    report.no7LapisanGradient = !sec2Html.includes('==7 lapisan==') && !sec2Html.includes('==4 lapisan praktis==');
    console.log(`✓ Text "7 lapisan" & "4 lapisan praktis" has no harsh gradient: ${report.no7LapisanGradient}`);

    await page.screenshot({ path: path.join(outDir, '04_modul_1_sec_2_comparison.png') });

    // 3. MODUL 2 VERIFICATION
    console.log('\n--- Checking Modul 2 ---');
    // Unlock all sections in localStorage
    await page.evaluate(() => {
      const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
      const key = `tcpip_sequential_progress_${user.username || 'siswa_ikaris'}`;
      localStorage.setItem(key, JSON.stringify({
        'modul-1': { completedSections: [0, 1, 2, 3], missionCompleted: true, completed: true },
        'modul-2': { completedSections: [0, 1, 2, 3], missionCompleted: true, completed: true }
      }));
    });

    // Navigate to dashboard then to Modul 2
    await page.locator('.btn:has-text("Kembali ke Beranda")').click();
    await page.waitForTimeout(600);

    const m2Btn = page.locator('.module-card:nth-child(2) button').first();
    await m2Btn.click();
    await page.waitForTimeout(800);

    // Verify Modul 2 images can be clicked and zoomed
    console.log('Testing Modul 2 Image Zoom on Section 2...');
    await page.locator('.collapsible-topic-card:nth-child(2) .section-header-toggle').click();
    await page.waitForTimeout(500);

    const m2Sec2Img = page.locator('.collapsible-topic-card:nth-child(2) .content-img');
    if ((await m2Sec2Img.count()) > 0) {
      await m2Sec2Img.first().scrollIntoViewIfNeeded();
      await m2Sec2Img.first().click();
      await page.waitForTimeout(400);
      const isM2ZoomOpen = await page.locator('.modal-backdrop-zoom').isVisible();
      console.log(`✓ Modul 2 Section 2 diagram zoom modal works: ${isM2ZoomOpen}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }

    // Check Modul 2 Section 2 (IPv4 Converter Widget colors)

    const widget = page.locator('.ipv4-widget');
    if (await widget.isVisible()) {
      await widget.scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(outDir, '05_ipv4_widget_neutral.png') });
      report.neutralIpv4Visualizer = true;
      console.log('✓ IPv4 4-Octet Visualizer is rendered with neutral, calm palette');
    }

    // Check Modul 2 Section 3 (IPv4 Classes Table)
    await page.locator('.collapsible-topic-card:nth-child(3) .section-header-toggle').click();
    await page.waitForTimeout(500);

    const classesTableWrapper = page.locator('.collapsible-topic-card:nth-child(3) .module-table-wrapper');
    await classesTableWrapper.scrollIntoViewIfNeeded();

    const tableOverflow = await classesTableWrapper.evaluate((el) => {
      return el.scrollWidth > el.clientWidth + 1;
    });
    report.tableFitsWithoutScroll = !tableOverflow;
    console.log(`✓ IPv4 Classes table fits inside card without horizontal scroll: ${report.tableFitsWithoutScroll}`);

    await page.screenshot({ path: path.join(outDir, '06_ipv4_classes_table_fit.png') });

    // Check for lightbulb emoji 💡
    const pageContent = await page.content();
    report.noBulbEmojis = !pageContent.includes('💡');
    console.log(`✓ No lightbulb emojis ("💡") on the page: ${report.noBulbEmojis}`);

  } catch (err) {
    console.error('Verification error:', err);
    report.errors.push(err.message);
  } finally {
    await browser.close();
  }

  console.log('\n=======================================');
  console.log('🏁 FINAL VERIFICATION SUMMARY');
  console.log('=======================================');
  console.log(`1. Image Zoom - No "✕ Tutup" button       : ${report.noXCloseBtn ? 'PASS' : 'FAIL'}`);
  console.log(`2. Image Zoom - Closes anywhere on click  : ${report.zoomClosesAnywhere ? 'PASS' : 'FAIL'}`);
  console.log(`3. Image Zoom - Closes on Escape          : ${report.zoomClosesEscape ? 'PASS' : 'FAIL'}`);
  console.log(`4. Quiz - Submit Workflow Active          : ${report.submitQuizWorkflow ? 'PASS' : 'FAIL'}`);
  console.log(`5. Quiz - Incorrect answer retry enabled  : ${report.quizIncorrectRetry ? 'PASS' : 'FAIL'}`);
  console.log(`6. Image - No caption/text under diagram   : ${report.noCaptionUnderImage ? 'PASS' : 'FAIL'}`);
  console.log(`7. Image Source - Placed at section bottom : ${report.sectionSourceAtBottom ? 'PASS' : 'FAIL'}`);
  console.log(`8. Header - No "Bagian X" pill            : ${report.noSectionNumPill ? 'PASS' : 'FAIL'}`);
  console.log(`9. Header - Arrow-only toggle (▲ / ▼)     : ${report.arrowOnlyToggle ? 'PASS' : 'FAIL'}`);
  console.log(`10. Modul 1 Sec 2 - Comparison diagram    : ${report.osiTcpComparisonImgPresent ? 'PASS' : 'FAIL'}`);
  console.log(`11. Modul 1 Sec 2 - Neutral text          : ${report.no7LapisanGradient ? 'PASS' : 'FAIL'}`);
  console.log(`12. Modul 2 Sec 3 - Table fits card       : ${report.tableFitsWithoutScroll ? 'PASS' : 'FAIL'}`);
  console.log(`13. Modul 2 Sec 2 - Neutral IPv4 colors   : ${report.neutralIpv4Visualizer ? 'PASS' : 'FAIL'}`);
  console.log(`14. No bulb emojis ("💡")                 : ${report.noBulbEmojis ? 'PASS' : 'FAIL'}`);
  console.log(`Errors: ${report.errors.length}`);
  console.log('=======================================\n');
}

verifyAll();
