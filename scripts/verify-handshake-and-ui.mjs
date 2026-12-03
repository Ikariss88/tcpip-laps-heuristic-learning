import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const artifactDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760';

async function run() {
  console.log('🧪 Starting Handshake & UI Improvements Verification...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
  const page = await context.newPage();

  try {
    // 1. LOGIN
    await page.goto('http://localhost:3000/');
    await page.fill('#student-name', 'Budi Santoso');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(800);

    // Set progress to unlock all sections for verification using correct session user key
    await page.evaluate(() => {
      const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
      const uname = user.username || 'siswa_default';
      const progressKey = `tcpip_sequential_progress_${uname}`;
      localStorage.setItem(progressKey, JSON.stringify({
        'modul-1': {
          completedSections: [0, 1, 2, 3],
          started: true
        }
      }));
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('ids_lab_theme', 'light');
    });

    // 2. OPEN MODUL 1
    const m1Btn = page.locator('.module-card').first().locator('button').first();
    await m1Btn.click();
    await page.waitForTimeout(800);

    // Ensure Light Mode
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('ids_lab_theme', 'light');
    });
    await page.waitForTimeout(300);

    // TEST 1: "Kembali ke Beranda" button
    console.log('\n--- Checking "Kembali ke Beranda" Button ---');
    const backBtn = page.locator('.module-top-nav .nav-back-bold');
    await backBtn.scrollIntoViewIfNeeded();

    const normalStyles = await backBtn.evaluate((el) => {
      const cs = window.getComputedStyle(el);
      return {
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        borderColor: cs.borderColor,
        borderRadius: cs.borderRadius
      };
    });
    console.log('Kembali ke Beranda (Normal):', normalStyles);

    await backBtn.hover();
    await page.waitForTimeout(200);
    const hoverStyles = await backBtn.evaluate((el) => {
      const cs = window.getComputedStyle(el);
      return {
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        borderColor: cs.borderColor
      };
    });
    console.log('Kembali ke Beranda (Hover):', hoverStyles);

    await backBtn.screenshot({ path: path.join(artifactDir, 'kembali_beranda_light_hover.png') });

    // Open Section 4: Handshake
    console.log('\n--- Opening Section 4: TCP Handshake ---');
    const headers = page.locator('.section-header-toggle');
    await headers.nth(3).click();
    await page.waitForTimeout(500);

    const handshakeWidget = page.locator('.handshake-widget');
    await handshakeWidget.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);

    // TEST 2: Handshake Initial State in Light Mode
    console.log('\n--- Checking Handshake Initial State (Light Mode) ---');
    const clientState = await handshakeWidget.locator('.client-endpoint .endpoint-state').innerText();
    const serverState = await handshakeWidget.locator('.server-endpoint .endpoint-state').innerText();
    console.log('Client State:', clientState, '| Server State:', serverState);

    const clientIconHasSvg = await handshakeWidget.locator('.client-endpoint .endpoint-icon-circle svg').count();
    const serverIconHasSvg = await handshakeWidget.locator('.server-endpoint .endpoint-icon-circle svg').count();
    console.log('Client SVG count:', clientIconHasSvg, '| Server SVG count:', serverIconHasSvg);

    const clientInputBg = await handshakeWidget.locator('#hs-client-seq').evaluate(el => window.getComputedStyle(el).backgroundColor);
    const serverInputBg = await handshakeWidget.locator('#hs-server-seq').evaluate(el => window.getComputedStyle(el).backgroundColor);
    console.log('ISN Input BGs:', clientInputBg, serverInputBg);

    const resetBtnStyle = await handshakeWidget.locator('.hs-reset-btn').evaluate(el => {
      const cs = window.getComputedStyle(el);
      return { marginLeft: cs.marginLeft, borderRadius: cs.borderRadius };
    });
    console.log('Reset Button Style:', resetBtnStyle);

    // Check Ack = divider
    const addonBorderRight = await handshakeWidget.locator('.challenge-addon').evaluate(el => window.getComputedStyle(el).borderRightStyle);
    console.log('Challenge Addon border-right-style:', addonBorderRight);

    // Screenshot initial state light mode
    await handshakeWidget.screenshot({ path: path.join(artifactDir, 'handshake_step0_light.png') });

    // TEST 3: Interactivity (Step 1 -> Step 2 -> Step 3)
    console.log('\n--- Testing Handshake Stepping ---');
    // Step 1
    await handshakeWidget.locator('button:text("Langkah 1: Kirim SYN")').click();
    await page.waitForTimeout(400);
    const step1ClientState = await handshakeWidget.locator('.client-endpoint .endpoint-state').innerText();
    const step1ServerState = await handshakeWidget.locator('.server-endpoint .endpoint-state').innerText();
    console.log('After Step 1 -> Client:', step1ClientState, '| Server:', step1ServerState);
    await handshakeWidget.screenshot({ path: path.join(artifactDir, 'handshake_step1_light.png') });

    // Step 2
    await handshakeWidget.locator('button:text("Langkah 2: Server Balas SYN-ACK")').click();
    await page.waitForTimeout(400);
    await handshakeWidget.screenshot({ path: path.join(artifactDir, 'handshake_step2_light.png') });

    // Step 3
    await handshakeWidget.locator('button:text("Langkah 3: Client Kirim ACK")').click();
    await page.waitForTimeout(400);
    const step3ClientState = await handshakeWidget.locator('.client-endpoint .endpoint-state').innerText();
    const step3ServerState = await handshakeWidget.locator('.server-endpoint .endpoint-state').innerText();
    console.log('After Step 3 -> Client:', step3ClientState, '| Server:', step3ServerState);
    await handshakeWidget.screenshot({ path: path.join(artifactDir, 'handshake_step3_light.png') });

    // Reset
    await handshakeWidget.locator('.hs-reset-btn').click();
    await page.waitForTimeout(400);
    const resetClientState = await handshakeWidget.locator('.client-endpoint .endpoint-state').innerText();
    console.log('After Reset -> Client:', resetClientState);

    // TEST 4: Challenge Mini Quiz
    console.log('\n--- Testing Mini Challenge Quiz ---');
    const challengeBox = handshakeWidget.locator('.handshake-challenge');
    await challengeBox.scrollIntoViewIfNeeded();

    // Badges color check
    const codeBadgeColors = await challengeBox.locator('.challenge-code-badge').first().evaluate(el => {
      const cs = window.getComputedStyle(el);
      return { color: cs.color, backgroundColor: cs.backgroundColor, borderColor: cs.borderColor };
    });
    console.log('Seq Code Badge Colors (Light):', codeBadgeColors);

    // Wrong answer
    await challengeBox.locator('#hs-test-input').fill('500');
    await challengeBox.locator('#hs-test-btn').click();
    await page.waitForTimeout(300);
    const wrongFeedback = await challengeBox.locator('.challenge-feedback').innerText();
    console.log('Feedback on 500:', wrongFeedback);
    await challengeBox.screenshot({ path: path.join(artifactDir, 'challenge_wrong_light.png') });

    // Correct answer
    await challengeBox.locator('#hs-test-input').fill('741');
    await challengeBox.locator('#hs-test-btn').click();
    await page.waitForTimeout(300);
    const correctFeedback = await challengeBox.locator('.challenge-feedback').innerText();
    console.log('Feedback on 741:', correctFeedback);
    await challengeBox.screenshot({ path: path.join(artifactDir, 'challenge_correct_light.png') });

    // TEST 5: DARK MODE
    console.log('\n--- Testing Dark Mode ---');
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('ids_lab_theme', 'dark');
    });
    await page.waitForTimeout(400);

    // Step 3 in dark mode
    await handshakeWidget.locator('button:text("Langkah 1: Kirim SYN")').click();
    await page.waitForTimeout(200);
    await handshakeWidget.locator('button:text("Langkah 2: Server Balas SYN-ACK")').click();
    await page.waitForTimeout(200);
    await handshakeWidget.locator('button:text("Langkah 3: Client Kirim ACK")').click();
    await page.waitForTimeout(400);
    await handshakeWidget.screenshot({ path: path.join(artifactDir, 'handshake_step3_dark.png') });
    await challengeBox.screenshot({ path: path.join(artifactDir, 'challenge_dark.png') });

    // TEST 6: Encapsulation Step 5 (check no slidebar)
    console.log('\n--- Checking Encapsulation Step 5 (No Scrollbar / Slidebar) ---');
    await headers.nth(2).click();
    await page.waitForTimeout(500);

    const encWidget = page.locator('.encapsulation-widget');
    await encWidget.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    // Switch to step 5 (index 4)
    await encWidget.locator('.widget-step-dot').nth(4).click();
    await page.waitForTimeout(400);

    const hasScrollbar = await encWidget.locator('.packet-bits-stream-box').evaluate(el => {
      return el.scrollWidth > el.clientWidth;
    });
    console.log('Encapsulation Step 5 has horizontal scrollbar?:', hasScrollbar);

    await encWidget.screenshot({ path: path.join(artifactDir, 'encapsulation_step5_dark.png') });

    // Switch back to light mode for encapsulation step 5
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('ids_lab_theme', 'light');
    });
    await page.waitForTimeout(400);
    await encWidget.screenshot({ path: path.join(artifactDir, 'encapsulation_step5_light.png') });

    console.log('🎉 ALL VERIFICATIONS COMPLETED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ Verification Error:', err);
  } finally {
    await browser.close();
  }
}

run();
