import { chromium } from 'playwright';

async function verify() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
  const page = await context.newPage();

  // 1. Log in via student login form
  console.log('Logging in as student via form...');
  await page.goto('http://localhost:3000/');
  await page.waitForSelector('#student-name', { timeout: 8000 });
  await page.fill('#student-name', 'Siswa Peneliti');
  await page.click('#submit-btn');
  await page.waitForTimeout(1500);

  // 2. Set progress: theory sections complete, missions NOT yet completed (so inputs are active!)
  await page.evaluate(() => {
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
  });

  // 3. Navigate to Modul 1 Practice Page (Light Mode)
  console.log('Navigating to Modul 1 Practice Page (Light Mode)...');
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    window.__appRouter.navigate('/misi/modul-1');
  });
  await page.waitForSelector('.critical-blank-box', { timeout: 8000 });
  await page.waitForTimeout(800);

  // Screenshot initial state (Tahap 1 active, Tahap 2-4 locked)
  await page.screenshot({
    path: 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760/m1_practice_light_initial.png',
    fullPage: true
  });

  // Answer Tahap 1, 2, 3 in Modul 1
  console.log('Answering Modul 1 steps...');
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

  // Solved Tahap 1-3 cards (Light Mode)
  await page.screenshot({
    path: 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760/m1_practice_light_solved123.png',
    fullPage: true
  });

  // Dark Mode Modul 1
  console.log('Capturing Modul 1 Dark Mode...');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await page.waitForTimeout(600);
  await page.screenshot({
    path: 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760/m1_practice_dark_solved123.png',
    fullPage: true
  });

  // 4. Modul 2 Practice Page
  console.log('Navigating to Modul 2 Practice Page (Light Mode)...');
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    window.__appRouter.navigate('/misi/modul-2');
  });
  await page.waitForSelector('.critical-blank-box', { timeout: 8000 });
  await page.waitForTimeout(800);

  // Solve Tahap 1 (A), Tahap 2 (10.0.5.20), Tahap 3 (10.0.5.10)
  console.log('Answering Modul 2 steps...');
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

  // Solved Tahap 1-3 (Light Mode)
  await page.screenshot({
    path: 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760/m2_practice_light_solved123.png',
    fullPage: true
  });

  // Dark Mode Modul 2
  console.log('Capturing Modul 2 Dark Mode...');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await page.waitForTimeout(600);
  await page.screenshot({
    path: 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760/m2_practice_dark_solved123.png',
    fullPage: true
  });

  // 5. Unlock CTF Page by setting missionCompleted: true
  console.log('Unlocking CTF Page...');
  await page.evaluate(() => {
    const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
    const progressData = {
      'modul-1': { completedSections: [0, 1, 2, 3], missionCompleted: true, missionScore: 100 },
      'modul-2': { completedSections: [0, 1, 2, 3], missionCompleted: true, missionScore: 100 },
      'modul-3': { completedSections: [0, 1, 2, 3], missionCompleted: true, missionScore: 100 }
    };
    if (user.username) {
      localStorage.setItem(`tcpip_sequential_progress_${user.username}`, JSON.stringify(progressData));
    }
    localStorage.setItem('tcpip_sequential_progress_siswa_default', JSON.stringify(progressData));
    window.__appRouter.navigate('/misi/ctf-wireshark');
  });
  await page.waitForSelector('.wireshark-simulator-card', { timeout: 8000 });
  await page.waitForTimeout(800);

  // CTF Dark Mode
  await page.screenshot({
    path: 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760/ctf_page_dark_verify.png',
    fullPage: true
  });

  // CTF Light Mode
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
  await page.waitForTimeout(600);
  await page.screenshot({
    path: 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760/ctf_page_light_verify.png',
    fullPage: true
  });

  console.log('All verification screenshots captured successfully!');
  await browser.close();
}

verify().catch(console.error);
