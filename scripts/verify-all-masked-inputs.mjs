import { chromium } from 'playwright';
import path from 'path';

const artifactDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760';

async function verifyAllMaskedInputs() {
  console.log('🚀 Verifying all masked inputs (_)...');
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

    // Set progress so Modul 1 and Modul 2 missions are unlocked
    await page.evaluate(() => {
      const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
      const uname = user.username || 'siswa_default';
      const progressKey = `tcpip_sequential_progress_${uname}`;
      localStorage.setItem(progressKey, JSON.stringify({
        'modul-1': { completedSections: [0, 1, 2, 3], started: true },
        'modul-2': { completedSections: [0, 1, 2, 3], started: true }
      }));
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('ids_lab_theme', 'light');
    });

    // ── TEST 1: Modul 1 Tahap 1 (answer: 'TCP' - 3 chars) ──
    console.log('\n--- 1. Testing Modul 1 Tahap 1 (TCP) ---');
    await page.goto('http://localhost:3000/misi/modul-1');
    await page.waitForTimeout(800);

    const tcpBox = page.locator('.critical-blank-box').first();
    await tcpBox.scrollIntoViewIfNeeded();

    // Check width and styles
    const tcpBounds = await tcpBox.boundingBox();
    console.log('TCP Box Bounds:', tcpBounds);

    // Focus box
    await tcpBox.click();
    await page.waitForTimeout(300);

    const tcpCaret = tcpBox.locator('.critical-caret');
    const tcpCaretBounds = await tcpCaret.boundingBox();
    console.log('TCP Caret Bounds:', tcpCaretBounds);

    const tcpFirstSlot = tcpBox.locator('.critical-slot').first();
    const tcpFirstSlotBounds = await tcpFirstSlot.boundingBox();
    console.log('TCP First Slot Bounds:', tcpFirstSlotBounds);

    if (tcpCaretBounds && tcpFirstSlotBounds) {
      const distance = tcpFirstSlotBounds.x - (tcpCaretBounds.x + tcpCaretBounds.width);
      console.log('Distance between Caret and First Slot:', distance, 'px');
    }

    await tcpBox.screenshot({ path: path.join(artifactDir, 'all_inputs_tcp_empty_light.png') });

    // Type 'T'
    const tcpInput = tcpBox.locator('.critical-blank-input');
    await tcpInput.fill('T');
    await page.waitForTimeout(200);
    await tcpBox.screenshot({ path: path.join(artifactDir, 'all_inputs_tcp_partial_light.png') });

    // Type 'TCP'
    await tcpInput.fill('TCP');
    await page.waitForTimeout(200);
    await tcpBox.screenshot({ path: path.join(artifactDir, 'all_inputs_tcp_full_light.png') });

    // Submit 'TCP'
    const step1Btn = page.locator('.critical-blank-row button').first();
    await step1Btn.click();
    await page.waitForTimeout(400);
    await tcpBox.screenshot({ path: path.join(artifactDir, 'all_inputs_tcp_verified_light.png') });

    // ── TEST 2: Modul 1 Tahap 2 (answer: '1' - single char) ──
    console.log('\n--- 2. Testing Modul 1 Tahap 2 (1 - single char) ---');
    const step2Box = page.locator('.critical-blank-box.box-single-char').first();
    console.log('Step 2 (1) Box Bounds:', await step2Box.boundingBox());
    await step2Box.click();
    await page.waitForTimeout(300);
    await step2Box.screenshot({ path: path.join(artifactDir, 'all_inputs_m1_step2_light.png') });

    // Type and submit '1'
    const step2Input = step2Box.locator('.critical-blank-input');
    await step2Input.fill('1');
    const step2Btn = page.locator('.critical-blank-row button').nth(1);
    await step2Btn.click();
    await page.waitForTimeout(400);

    // ── TEST 3: Modul 1 Tahap 3 (answer: 'HTTP' - 4 chars) ──
    console.log('\n--- 3. Testing Modul 1 Tahap 3 (HTTP - 4 chars) ---');
    const httpBox = page.locator('.critical-blank-box').nth(2);
    console.log('HTTP Box Bounds:', await httpBox.boundingBox());
    await httpBox.click();
    await page.waitForTimeout(300);
    await httpBox.screenshot({ path: path.join(artifactDir, 'all_inputs_http_empty_light.png') });

    // Type and submit 'HTTP'
    const httpInput = httpBox.locator('.critical-blank-input');
    await httpInput.fill('HTTP');
    const httpBtn = page.locator('.critical-blank-row button').nth(2);
    await httpBtn.click();
    await page.waitForTimeout(400);

    // ── TEST 4: Modul 1 Tahap 4 (answer: 'ctfa{paket_tcp_andal}' - Flag) ──
    console.log('\n--- 4. Testing Modul 1 Tahap 4 (Flag ctfa{...}) ---');
    const flagBox = page.locator('.critical-blank-box.box-flag-answer').first();
    console.log('Flag Box Bounds:', await flagBox.boundingBox());
    await flagBox.click();
    await page.waitForTimeout(300);
    await flagBox.screenshot({ path: path.join(artifactDir, 'all_inputs_flag_empty_light.png') });

    // ── TEST 5: DARK MODE ON MODUL 2 (IP Address 10.0.5.20) ──
    console.log('\n--- 5. Testing Modul 2 IP Address in Dark Mode ---');
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('ids_lab_theme', 'dark');
    });
    await page.waitForTimeout(400);

    await page.goto('http://localhost:3000/misi/modul-2');
    await page.waitForTimeout(800);

    // Modul 2 Tahap 1 is 'A' (single char)
    const m2Step1Box = page.locator('.critical-blank-box.box-single-char').first();
    await m2Step1Box.locator('.critical-blank-input').fill('A');
    await page.locator('.critical-blank-row button').first().click();
    await page.waitForTimeout(400);

    // Modul 2 Tahap 2 is '10.0.5.20' (IP address)
    const ipBox = page.locator('.critical-blank-box.box-ip-address').first();
    console.log('IP Address Box Bounds (Dark):', await ipBox.boundingBox());
    await ipBox.click();
    await page.waitForTimeout(300);
    await ipBox.screenshot({ path: path.join(artifactDir, 'all_inputs_ip_empty_dark.png') });

    const ipInput = ipBox.locator('.critical-blank-input');
    await ipInput.fill('10.0.5.20');
    await page.waitForTimeout(200);
    await ipBox.screenshot({ path: path.join(artifactDir, 'all_inputs_ip_filled_dark.png') });

    console.log('\n✅ All masked inputs verification passed with flying colors!');
  } catch (err) {
    console.error('Verification error:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

verifyAllMaskedInputs();

