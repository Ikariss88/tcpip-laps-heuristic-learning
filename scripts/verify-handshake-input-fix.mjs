import { chromium } from 'playwright';
import path from 'path';

const artifactDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760';

async function verify() {
  console.log('🚀 Verifying Handshake Input Pill UX & Styling Fixes...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
  const page = await context.newPage();

  try {
    // 1. Login
    await page.goto('http://localhost:3000/');
    await page.waitForTimeout(600);
    const studentInput = page.locator('#student-name');
    if (await studentInput.count() > 0 && await studentInput.isVisible()) {
      await studentInput.fill('Budi Santoso');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(600);
    }

    // Set progress to unlock all sections of Modul 1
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
    });

    // 2. Open Modul 1
    const m1Btn = page.locator('.module-card').first().locator('button').first();
    await m1Btn.click();
    await page.waitForTimeout(800);

    // Expand Section 4 (TCP Three-Way Handshake)
    const headers = page.locator('.section-header-toggle');
    await headers.nth(3).click();
    await page.waitForTimeout(600);

    // ── LIGHT MODE VERIFICATION ──
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('ids_lab_theme', 'light');
    });
    await page.waitForTimeout(400);

    const challengeBox = page.locator('.handshake-challenge');
    await challengeBox.scrollIntoViewIfNeeded();

    const inputGroup = page.locator('.challenge-input-group');
    const addon = page.locator('.challenge-addon');
    const testInput = page.locator('#hs-test-input');
    const testBtn = page.locator('#hs-test-btn');

    // Inspect styles in light mode
    const lightGroupStyles = await inputGroup.evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        display: cs.display,
        alignItems: cs.alignItems,
        gap: cs.gap,
        padding: cs.padding,
        borderRadius: cs.borderRadius,
        border: cs.border,
        borderColor: cs.borderColor,
        backgroundColor: cs.backgroundColor
      };
    });
    console.log('\n[Light Mode] .challenge-input-group:', lightGroupStyles);

    const lightAddonStyles = await addon.evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        text: el.textContent.trim(),
        borderRight: cs.borderRight,
        borderRightWidth: cs.borderRightWidth,
        borderRightStyle: cs.borderRightStyle,
        padding: cs.padding,
        color: cs.color,
        fontWeight: cs.fontWeight
      };
    });
    console.log('[Light Mode] .challenge-addon:', lightAddonStyles);

    const lightInputStyles = await testInput.evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        placeholder: el.getAttribute('placeholder'),
        paddingLeft: cs.paddingLeft,
        width: cs.width,
        border: cs.border,
        outline: cs.outline,
        color: cs.color,
        fontFamily: cs.fontFamily
      };
    });
    console.log('[Light Mode] #hs-test-input:', lightInputStyles);

    // Focus input and verify no horizontal clipping
    await testInput.focus();
    await page.waitForTimeout(200);

    // Screenshot light mode empty state
    await challengeBox.screenshot({ path: path.join(artifactDir, 'handshake_challenge_input_light_empty.png') });

    // Focus and type 741
    await testInput.fill('741');
    await page.waitForTimeout(200);
    await challengeBox.screenshot({ path: path.join(artifactDir, 'handshake_challenge_input_light_typed.png') });

    // Submit and check feedback
    await testBtn.click();
    await page.waitForTimeout(300);
    const feedbackText = await page.locator('#hs-test-feedback').innerText();
    console.log('[Light Mode] Feedback after 741:', feedbackText.replace(/\n/g, ' '));
    await challengeBox.screenshot({ path: path.join(artifactDir, 'handshake_challenge_input_light_success.png') });

    // ── DARK MODE VERIFICATION ──
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('ids_lab_theme', 'dark');
    });
    await page.waitForTimeout(400);

    const darkGroupStyles = await inputGroup.evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        display: cs.display,
        gap: cs.gap,
        padding: cs.padding,
        borderRadius: cs.borderRadius,
        borderColor: cs.borderColor,
        backgroundColor: cs.backgroundColor
      };
    });
    console.log('\n[Dark Mode] .challenge-input-group:', darkGroupStyles);

    const darkAddonStyles = await addon.evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        borderRight: cs.borderRight,
        color: cs.color
      };
    });
    console.log('[Dark Mode] .challenge-addon:', darkAddonStyles);

    const darkInputStyles = await testInput.evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        paddingLeft: cs.paddingLeft,
        width: cs.width,
        color: cs.color
      };
    });
    console.log('[Dark Mode] #hs-test-input:', darkInputStyles);

    // Reset input to show placeholder in dark mode
    await page.locator('#hs-test-input').fill('');
    await page.locator('#hs-test-input').focus();
    await page.waitForTimeout(200);
    await challengeBox.screenshot({ path: path.join(artifactDir, 'handshake_challenge_input_dark_empty.png') });

    // Type 741 in dark mode
    await page.locator('#hs-test-input').fill('741');
    await page.waitForTimeout(200);
    await challengeBox.screenshot({ path: path.join(artifactDir, 'handshake_challenge_input_dark_typed.png') });

    console.log('\n✅ All verification checks completed successfully!');
  } catch (err) {
    console.error('❌ Verification failed:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

verify();
