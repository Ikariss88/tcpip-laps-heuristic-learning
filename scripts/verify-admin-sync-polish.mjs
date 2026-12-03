import { chromium } from 'playwright';

async function main() {
  console.log('--- Verifying Admin/Guru 4 Sync Polish Updates ---');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000/admin/login', { waitUntil: 'networkidle' });

  const usernameInput = page.locator('#admin-username, input[type="text"]').first();
  const passwordInput = page.locator('#admin-password, input[type="password"]').first();
  const submitBtn = page.locator('button[type="submit"]').first();

  if (await usernameInput.isVisible()) {
    await usernameInput.fill('guru');
    await passwordInput.fill('Admin2026!');
    await submitBtn.click();
    await page.waitForTimeout(1000);
  }

  // Seed admin session and 3 test students with distinct CTF states
  await page.evaluate(() => {
    localStorage.setItem('tcpip_session_user', JSON.stringify({
      id: 999,
      username: 'guru',
      displayName: 'Guru / Peneliti',
      role: 'admin'
    }));

    const localUsers = [
      { id: 101, username: 'asep_test', displayName: 'Asep Test', kelas: 'Kelas X', last_login: '2026-11-13T01:39:00.000Z', role: 'student' },
      { id: 102, username: 'zuii_test', displayName: 'Zuii Test', kelas: 'Kelas X', last_login: '2026-11-13T02:15:00.000Z', role: 'student' },
      { id: 103, username: 'budi_test', displayName: 'Budi Test', kelas: 'Kelas X', last_login: '2026-11-13T03:00:00.000Z', role: 'student' }
    ];
    localStorage.setItem('tcpip_local_students', JSON.stringify(localUsers));

    const telemetry = {
      asep_test: {
        ctf: { startedAt: null, completed: false, stageAttempts: {} }
      },
      zuii_test: {
        ctf: {
          startedAt: '2026-11-13T02:10:00.000Z',
          completed: false,
          stageAttempts: { '1': { attempts: 2, wrongAttempts: 1, solved: true } }
        }
      },
      budi_test: {
        ctf: {
          startedAt: '2026-11-13T02:50:00.000Z',
          completed: true,
          stageAttempts: { '5': { attempts: 2, wrongAttempts: 1, solved: true } }
        }
      }
    };
    localStorage.setItem('tcpip_research_telemetry_v1', JSON.stringify(telemetry));

    const localCtf = {
      budi_test: { 'ctf-wireshark': { completed: true } }
    };
    localStorage.setItem('tcpip_local_ctf_by_user', JSON.stringify(localCtf));
  });

  // 1. Check Tab 1: Ringkasan Kelas (/admin)
  console.log('\n--- 1. Checking Tab Ringkasan Kelas (/admin) ---');
  await page.goto('http://localhost:3000/admin');
  await page.waitForTimeout(1000);
  const subtexts = await page.locator('.stat-subtext').allInnerTexts();
  console.log('Stat card subtexts:', subtexts);
  if (!subtexts.includes('Tuntas 4 tahapan LAPS pada seluruh Latihan Praktik Modul')) {
    throw new Error('Expected Card 3 subtext to be "Tuntas 4 tahapan LAPS pada seluruh Latihan Praktik Modul"');
  }

  // 2. Check Tab 2: Progres Belajar Siswa (/admin/progres)
  console.log('\n--- 2. Checking Tab Progres Belajar Siswa (/admin/progres) ---');
  await page.goto('http://localhost:3000/admin/progres');
  await page.waitForTimeout(1000);
  const loginSubs = await page.locator('.student-login-sub').allInnerTexts();
  console.log('Login subtexts sample:', loginSubs.slice(0, 3));
  const hasYear = loginSubs.some(t => t.includes('2026'));
  if (!hasYear) {
    throw new Error(`Expected login date to include year (2026), got: ${JSON.stringify(loginSubs)}`);
  }

  // 3. Check Tab 3: Log Percobaan LAPS & CTF (/admin/log-laps)
  console.log('\n--- 3. Checking Tab Log Percobaan LAPS & CTF (/admin/log-laps) ---');
  await page.goto('http://localhost:3000/admin/log-laps');
  await page.waitForTimeout(1000);

  const belumMulaiBadge = page.locator('tr:has-text("Asep Test") .badge-neutral');
  const sedangBadge = page.locator('tr:has-text("Zuii Test") .badge-warning');
  const tuntasBadge = page.locator('tr:has-text("Budi Test") .badge-success');

  const belumText = (await belumMulaiBadge.innerText()).trim();
  const sedangText = (await sedangBadge.innerText()).trim();
  const tuntasText = (await tuntasBadge.innerText()).trim();

  console.log('Asep CTF badge (neutral):', belumText);
  console.log('Zuii CTF badge (warning):', sedangText);
  console.log('Budi CTF badge (success):', tuntasText);

  if (belumText !== 'BELUM MULAI') throw new Error(`Expected BELUM MULAI, got ${belumText}`);
  if (sedangText !== 'SEDANG DIKERJAKAN (1X SALAH)') throw new Error(`Expected SEDANG DIKERJAKAN (1X SALAH), got ${sedangText}`);
  if (tuntasText !== 'TUNTAS (1X SALAH)') throw new Error(`Expected TUNTAS (1X SALAH), got ${tuntasText}`);

  // 4. Check Tab 4: Kelola Akun & Unduh Data (/admin/siswa)
  console.log('\n--- 4. Checking Tab Kelola Akun & Unduh Data (/admin/siswa) ---');
  await page.goto('http://localhost:3000/admin/siswa');
  await page.waitForTimeout(1000);
  const exportDesc = (await page.locator('.admin-export-desc').innerText()).trim();
  console.log('Export description:', exportDesc);
  if (exportDesc !== 'Ekspor seluruh data progres belajar siswa, catatan percobaan salah LAPS 1–4, dan log ketuntasan CTF dalam format siap olah.') {
    throw new Error(`Unexpected export description: ${exportDesc}`);
  }
  if (exportDesc.toLowerCase().includes('skor kuis')) {
    throw new Error('Export description still contains "skor kuis"!');
  }

  console.log('\n--- All 4 Admin/Guru sync polish verifications passed! ---');
  await browser.close();
}

main().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
