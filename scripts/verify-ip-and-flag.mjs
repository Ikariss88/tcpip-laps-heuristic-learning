import { chromium } from 'playwright';
import path from 'path';

const artifactDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760';

async function verifyIpAndFlag() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 950 } });

  await page.goto('http://localhost:3000/');
  const input = page.locator('#student-name');
  if (await input.count() > 0 && await input.isVisible()) {
    await input.fill('Budi Santoso');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(500);
  }
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const uname = user.username || 'siswa_default';
    const progressKey = 'tcpip_sequential_progress_' + uname;
    localStorage.setItem(progressKey, JSON.stringify({
      'modul-1': { completedSections: [0, 1, 2, 3], started: true },
      'modul-2': { completedSections: [0, 1, 2, 3], started: true }
    }));
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('ids_lab_theme', 'light');
  });

  // 1. Modul 2 Tahap 2: IP Address (10.0.5.20)
  await page.goto('http://localhost:3000/misi/modul-2');
  await page.waitForTimeout(800);

  // Submit Tahap 1 ('A')
  const step1Input = page.locator('.critical-blank-box.box-single-char .critical-blank-input').first();
  await step1Input.fill('A');
  await step1Input.press('Enter');
  await page.waitForTimeout(600);

  // Tahap 2 (IP Address)
  const ipBox = page.locator('.critical-blank-box.box-ip-address').first();
  console.log('IP Box Bounds (Light):', await ipBox.boundingBox());
  await ipBox.click();
  await page.waitForTimeout(300);
  await ipBox.screenshot({ path: path.join(artifactDir, 'all_inputs_ip_empty_light.png') });

  const ipInput = ipBox.locator('.critical-blank-input');
  await ipInput.fill('10.0');
  await page.waitForTimeout(200);
  await ipBox.screenshot({ path: path.join(artifactDir, 'all_inputs_ip_partial_light.png') });

  await ipInput.fill('10.0.5.20');
  await page.waitForTimeout(200);
  await ipBox.screenshot({ path: path.join(artifactDir, 'all_inputs_ip_full_light.png') });

  // 2. Modul 1 Tahap 4: Flag
  await page.goto('http://localhost:3000/misi/modul-1');
  await page.waitForTimeout(800);

  // Complete step 1, 2, 3 via Enter
  const m1Input1 = page.locator('.critical-blank-input').first();
  await m1Input1.fill('TCP');
  await m1Input1.press('Enter');
  await page.waitForTimeout(500);

  const m1Input2 = page.locator('.critical-blank-box.box-single-char .critical-blank-input').first();
  await m1Input2.fill('1');
  await m1Input2.press('Enter');
  await page.waitForTimeout(500);

  const m1Input3 = page.locator('.critical-blank-box.box-short-word .critical-blank-input').first();
  await m1Input3.fill('HTTP');
  await m1Input3.press('Enter');
  await page.waitForTimeout(500);

  // Tahap 4: Flag
  const flagBox = page.locator('.critical-blank-box.box-flag-answer').first();
  console.log('Flag Box Bounds (Light):', await flagBox.boundingBox());
  await flagBox.click();
  await page.waitForTimeout(300);
  await flagBox.screenshot({ path: path.join(artifactDir, 'all_inputs_flag_empty_light.png') });

  // 3. DARK MODE FOR FLAG & IP
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('ids_lab_theme', 'dark');
  });
  await page.waitForTimeout(300);
  await flagBox.screenshot({ path: path.join(artifactDir, 'all_inputs_flag_empty_dark.png') });

  await flagBox.locator('.critical-blank-input').fill('ctfa{paket_tcp_andal}');
  await page.waitForTimeout(200);
  await flagBox.screenshot({ path: path.join(artifactDir, 'all_inputs_flag_full_dark.png') });

  await browser.close();
  console.log('✅ All IP & Flag tests completed successfully!');
}

verifyIpAndFlag();
