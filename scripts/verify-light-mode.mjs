import { chromium } from 'playwright';

async function verifyLight() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
  const page = await context.newPage();

  // Set theme to light in localStorage before anything else
  await page.goto('http://localhost:3000/');
  await page.evaluate(() => {
    localStorage.setItem('ids_lab_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });

  // Log in
  await page.waitForSelector('#student-name', { timeout: 8000 });
  await page.fill('#student-name', 'Siswa Peneliti');
  await page.click('#submit-btn');
  await page.waitForTimeout(1500);

  // Set progress and keep light mode
  await page.evaluate(() => {
    localStorage.setItem('ids_lab_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const progressData = {
      'modul-1': { completedSections: [0, 1, 2, 3], missionCompleted: false },
      'modul-2': { completedSections: [0, 1, 2, 3], missionCompleted: false },
      'modul-3': { completedSections: [0, 1, 2, 3], missionCompleted: true }
    };
    if (user.username) {
      localStorage.setItem(`tcpip_sequential_progress_${user.username}`, JSON.stringify(progressData));
    }
    localStorage.setItem('tcpip_sequential_progress_siswa_default', JSON.stringify(progressData));
    window.__appRouter.navigate('/misi/modul-1');
  });

  await page.waitForSelector('.critical-blank-box', { timeout: 8000 });
  await page.waitForTimeout(800);

  // Solve Tahap 1, 2, 3
  let inputs = await page.$$('.critical-blank-input:not([disabled])');
  if (inputs[0]) {
    await inputs[0].fill('TCP');
    await inputs[0].press('Enter');
    await page.waitForTimeout(600);
  }

  inputs = await page.$$('.critical-blank-input:not([disabled])');
  if (inputs[0]) {
    await inputs[0].fill('1');
    await inputs[0].press('Enter');
    await page.waitForTimeout(600);
  }

  inputs = await page.$$('.critical-blank-input:not([disabled])');
  if (inputs[0]) {
    await inputs[0].fill('HTTP');
    await inputs[0].press('Enter');
    await page.waitForTimeout(600);
  }

  await page.screenshot({
    path: 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760/m1_light_true_solved.png',
    fullPage: true
  });

  // Navigate to Modul 2
  await page.evaluate(() => {
    window.__appRouter.navigate('/misi/modul-2');
  });
  await page.waitForSelector('.critical-blank-box', { timeout: 8000 });
  await page.waitForTimeout(800);

  let m2Inputs = await page.$$('.critical-blank-input:not([disabled])');
  if (m2Inputs[0]) {
    await m2Inputs[0].fill('A');
    await m2Inputs[0].press('Enter');
    await page.waitForTimeout(600);
  }

  m2Inputs = await page.$$('.critical-blank-input:not([disabled])');
  if (m2Inputs[0]) {
    await m2Inputs[0].fill('10.0.5.20');
    await m2Inputs[0].press('Enter');
    await page.waitForTimeout(600);
  }

  m2Inputs = await page.$$('.critical-blank-input:not([disabled])');
  if (m2Inputs[0]) {
    await m2Inputs[0].fill('10.0.5.10');
    await m2Inputs[0].press('Enter');
    await page.waitForTimeout(600);
  }

  await page.screenshot({
    path: 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760/m2_light_true_solved.png',
    fullPage: true
  });

  console.log('True light mode screenshots captured successfully!');
  await browser.close();
}

verifyLight().catch(console.error);

