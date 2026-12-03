import { chromium } from 'playwright';
import path from 'path';

const artifactDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760';

async function testMultiChar() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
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

  // Test Modul 1 Tahap 1 (answer: 'TCP')
  await page.goto('http://localhost:3000/misi/modul-1');
  await page.waitForTimeout(800);
  const tcpBox = page.locator('.critical-blank-box').first();
  await tcpBox.scrollIntoViewIfNeeded();

  console.log('TCP Box Bounding:', await tcpBox.boundingBox());

  await tcpBox.screenshot({ path: path.join(artifactDir, 'tcp_box_unfocused.png') });
  await tcpBox.click();
  await page.waitForTimeout(300);
  await tcpBox.screenshot({ path: path.join(artifactDir, 'tcp_box_focused.png') });

  const caret = tcpBox.locator('.critical-caret');
  console.log('TCP Caret Bounding:', await caret.boundingBox());
  const slot = tcpBox.locator('.critical-slot').first();
  console.log('TCP First Slot Bounding:', await slot.boundingBox());

  await browser.close();
  console.log('TCP screenshots captured successfully');
}

testMultiChar();

