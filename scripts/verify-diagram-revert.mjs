import { chromium } from 'playwright';
import path from 'path';

const artifactDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760';

async function main() {
  console.log('🧪 Verifying IPv4 Diagram Restored Placement...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
  const page = await context.newPage();

  try {
    await page.goto('http://localhost:3000/');
    await page.fill('#student-name', 'Budi Santoso');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(800);

    // Unlock Modul 2
    await page.evaluate(() => {
      const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
      const uname = user.username || 'siswa_default';
      const progressKey = `tcpip_sequential_progress_${uname}`;
      localStorage.setItem(progressKey, JSON.stringify({
        'modul-1': { completedSections: [0, 1, 2, 3], missionCompleted: true, completed: true, started: true },
        'modul-2': { completedSections: [0, 1, 2, 3], started: true }
      }));
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('ids_lab_theme', 'light');
    });

    await page.goto('http://localhost:3000/modul/modul-2');
    await page.waitForTimeout(800);

    // Check diagram figure
    const figure = page.locator('.content-diagram-figure').first();
    await figure.scrollIntoViewIfNeeded();

    const nestedCardCount = await page.locator('.diagram-nested-card').count();
    console.log('Nested Card Wrapper Count:', nestedCardCount);

    const isFigureVisible = await figure.isVisible();
    console.log('Diagram Figure Visible:', isFigureVisible);

    const captionText = await figure.locator('.content-diagram-caption').innerText();
    console.log('Caption Text:', captionText);

    await figure.screenshot({ path: path.join(artifactDir, 'ipv4_diagram_restored_placement.png') });

    if (nestedCardCount === 0 && isFigureVisible) {
      console.log('✅ PASS: IPv4 diagram restored to previous clean natural placement!');
    } else {
      console.error('❌ FAIL: Diagram placement not restored properly.');
    }
  } catch (err) {
    console.error('❌ Error:', err);
  } finally {
    await browser.close();
  }
}

main();

