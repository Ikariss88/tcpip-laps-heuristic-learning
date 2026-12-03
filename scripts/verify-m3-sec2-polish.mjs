import { chromium } from 'playwright';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760';

async function main() {
  console.log('--- Verifying Modul 3 Bagian 2 Polish ---');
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

  // Bagian 2 is the 2nd collapsible card (index 1)
  console.log('\n--- Checking Bagian 2 ---');
  const sec2Card = page.locator('.collapsible-topic-card').nth(1);
  const sec2Body = sec2Card.locator('.section-body-collapsible');
  if (!(await sec2Body.isVisible())) {
    const sec2Toggle = sec2Card.locator('.section-header-toggle');
    await sec2Toggle.scrollIntoViewIfNeeded();
    await sec2Toggle.click();
    await page.waitForTimeout(500);
  }

  // 1. Verify Packet List Pane 7-Column Grid
  const columnCards = sec2Card.locator('.packet-column-card');
  const columnCount = await columnCards.count();
  console.log(`Found ${columnCount} Packet Column cards in Bagian 2.`);
  if (columnCount !== 7) {
    throw new Error(`Expected 7 column cards, found ${columnCount}`);
  }

  const columnNames = await sec2Card.locator('.packet-column-name').allInnerTexts();
  console.log('Column names:', columnNames);
  const expectedNames = ['No.', 'Time', 'Source', 'Destination', 'Protocol', 'Length', 'Info'];
  for (const name of expectedNames) {
    if (!columnNames.includes(name)) {
      throw new Error(`Missing expected column name: ${name}`);
    }
  }

  // Verify item 7 has is-full-span
  const infoCard = columnCards.nth(6);
  const infoClass = await infoCard.getAttribute('class');
  console.log('Info card classes:', infoClass);
  if (!infoClass.includes('is-full-span')) {
    throw new Error(`Expected Info card to have 'is-full-span', got: ${infoClass}`);
  }

  // 2. Verify Packet Details Pane 5-Layer Stack
  const layerCards = sec2Card.locator('.packet-layer-card');
  const layerCount = await layerCards.count();
  console.log(`Found ${layerCount} Packet Layer cards in Bagian 2.`);
  if (layerCount !== 5) {
    throw new Error(`Expected 5 layer cards, found ${layerCount}`);
  }

  const layerNames = await sec2Card.locator('.packet-layer-name').allInnerTexts();
  const layerBadges = await sec2Card.locator('.packet-layer-badge').allInnerTexts();
  console.log('Layer names:', layerNames);
  console.log('Layer badges:', layerBadges);

  const expectedLayers = [
    { name: 'Frame', badge: 'Physical Layer' },
    { name: 'Ethernet II', badge: 'Data Link Layer' },
    { name: 'Internet Protocol Version 4', badge: 'Network Layer' },
    { name: 'Transmission Control Protocol', badge: 'Transport Layer' },
    { name: 'Hypertext Transfer Protocol', badge: 'Application Layer' }
  ];

  for (let i = 0; i < expectedLayers.length; i++) {
    if (layerNames[i] !== expectedLayers[i].name) {
      throw new Error(`Layer ${i} expected name ${expectedLayers[i].name}, got ${layerNames[i]}`);
    }
    if (layerBadges[i] !== expectedLayers[i].badge) {
      throw new Error(`Layer ${i} expected badge ${expectedLayers[i].badge}, got ${layerBadges[i]}`);
    }
  }

  // 3. Verify Caption & Source Link
  const sec2Caption = await sec2Card.locator('.caption-desc-text').first().innerText();
  const sec2Source = await sec2Card.locator('.caption-source-link').first().innerText();
  console.log('Sec 2 Caption:', sec2Caption);
  console.log('Sec 2 Source:', sec2Source);

  if (sec2Source.endsWith('.')) {
    throw new Error(`Source link text has trailing dot: ${sec2Source}`);
  }
  if (!sec2Source.includes('CTF Academy – Network Forensics') && !sec2Source.includes('CTF Academy - Network Forensics')) {
    throw new Error(`Expected source to contain 'CTF Academy – Network Forensics', got: ${sec2Source}`);
  }

  // 4. Verify Punctuation & Badge Spacing
  const sourceDesc = await columnCards.nth(2).locator('.packet-column-desc').innerText();
  const destDesc = await columnCards.nth(3).locator('.packet-column-desc').innerText();
  const protoDesc = await columnCards.nth(4).locator('.packet-column-desc').innerText();
  const infoDesc = await columnCards.nth(6).locator('.packet-column-desc').innerText();

  console.log('Source desc:', sourceDesc);
  console.log('Destination desc:', destDesc);
  console.log('Protocol desc:', protoDesc);
  console.log('Info desc:', infoDesc);

  if (sourceDesc.includes('10.0.2.15 )')) {
    throw new Error(`Source desc contains spaced '10.0.2.15 )'`);
  }
  if (destDesc.includes('10.0.2.5 )')) {
    throw new Error(`Destination desc contains spaced '10.0.2.5 )'`);
  }
  if (infoDesc.includes('[SYN] ,') || infoDesc.includes('[ACK] !')) {
    throw new Error(`Info desc contains spaced '[SYN] ,' or '[ACK] !'`);
  }

  // Capture Screenshots in Light Mode
  await sec2Card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await sec2Card.screenshot({ path: path.join(ARTIFACTS_DIR, 'm3_sec2_panels_light.png') });
  console.log('Saved m3_sec2_panels_light.png');

  // Switch to Dark Theme
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    localStorage.setItem('ids_lab_theme', 'dark');
  });
  await page.waitForTimeout(400);
  await sec2Card.screenshot({ path: path.join(ARTIFACTS_DIR, 'm3_sec2_panels_dark.png') });
  console.log('Saved m3_sec2_panels_dark.png');

  console.log('\n--- All Modul 3 Bagian 2 verifications passed successfully! ---');
  await browser.close();
}

main().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});

