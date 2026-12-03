import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/');
  await page.evaluate(() => {
    const user = { id: 1, nama: 'Siswa Peneliti', username: 'siswa_peneliti', role: 'siswa' };
    localStorage.setItem('tcpip_session_user', JSON.stringify(user));
    const p = {
      'modul-1': { completedSections: [0, 1, 2, 3], missionCompleted: true, missionScore: 100 },
      'modul-2': { completedSections: [0, 1, 2, 3], missionCompleted: false }
    };
    localStorage.setItem('tcpip_sequential_progress_siswa_peneliti', JSON.stringify(p));
    localStorage.setItem('tcpip_sequential_progress_siswa_default', JSON.stringify(p));
  });
  await page.goto('http://localhost:3000/modul/modul-1');
  await page.waitForTimeout(1500);

  const html = await page.content();
  console.log('Has btn-reopen-practice?:', html.includes('btn-reopen-practice'));
  console.log('Has Buka Kembali Latihan Praktik?:', html.includes('Buka Kembali Latihan Praktik'));
  
  const cta = await page.$('.module-mission-cta-banner');
  if (cta) {
    console.log('CTA innerText:\n', await cta.innerText());
    console.log('CTA innerHTML:\n', await cta.innerHTML());
  } else {
    console.log('No .module-mission-cta-banner found!');
  }
  await browser.close();
}

main().catch(console.error);

