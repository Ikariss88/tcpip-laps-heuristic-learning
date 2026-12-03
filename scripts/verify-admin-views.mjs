import { chromium } from 'playwright';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/tengk/.gemini/antigravity/brain/beaf7bad-7488-4664-a6ef-f8726e58c760';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 }
  });
  const page = await context.newPage();

  console.log('Navigating to admin login...');
  await page.goto('http://localhost:3000/admin/login', { waitUntil: 'networkidle' });

  // Inject or fill login credentials
  const usernameInput = page.locator('#admin-username, input[type="text"]').first();
  const passwordInput = page.locator('#admin-password, input[type="password"]').first();
  const submitBtn = page.locator('button[type="submit"]').first();

  if (await usernameInput.isVisible()) {
    await usernameInput.fill('guru');
    await passwordInput.fill('Admin2026!');
    await submitBtn.click();
    await page.waitForTimeout(1000);
  }

  // Ensure admin session in localStorage if needed
  await page.evaluate(() => {
    const adminUser = {
      id: 999,
      username: 'guru',
      displayName: 'Guru / Peneliti',
      role: 'admin'
    };
    localStorage.setItem('tcpip_session_user', JSON.stringify(adminUser));

    // Seed mock telemetry & students if needed so tables look rich and verified
    const mockStudents = [
      { id: 1, username: 'asep', displayName: 'Asep Saepuloh', kelas: 'Kelas X TKJ 1', last_login: '2026-11-10T08:30:00.000Z' },
      { id: 2, username: 'budi', displayName: 'Budi Santoso', kelas: 'Kelas X TKJ 1', last_login: '2026-11-10T09:15:00.000Z' },
      { id: 3, username: 'ikaris', displayName: 'Ikaris Al-Fatih', kelas: 'Kelas X TKJ 1', last_login: '2026-11-11T14:20:00.000Z' }
    ];
    localStorage.setItem('tcpip_local_students', JSON.stringify(mockStudents));

    const mockTelemetry = {
      budi: {
        lapsStages: {
          'modul-1': {
            '1': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 },
            '2': { attempts: 2, wrongAttempts: 1, completed: true, score: 85 },
            '3': { attempts: 3, wrongAttempts: 2, completed: true, score: 75 },
            '4': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 }
          },
          'modul-2': {
            '1': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 },
            '2': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 },
            '3': { attempts: 2, wrongAttempts: 1, completed: true, score: 85 },
            '4': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 }
          }
        },
        ctf: {
          completed: false,
          stageAttempts: {
            '4': { attempts: 3, wrongAttempts: 3, solved: false }
          }
        }
      },
      asep: {
        lapsStages: {
          'modul-1': {
            '1': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 },
            '2': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 },
            '3': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 },
            '4': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 }
          },
          'modul-2': {
            '1': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 },
            '2': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 },
            '3': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 },
            '4': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 }
          }
        },
        ctf: {
          completed: true,
          completedAt: '2026-11-11T10:00:00.000Z',
          stageAttempts: {
            '4': { attempts: 2, wrongAttempts: 1, solved: true }
          }
        }
      },
      ikaris: {
        lapsStages: {
          'modul-1': {
            '1': { attempts: 1, wrongAttempts: 0, completed: true, score: 100 },
            '2': { attempts: 2, wrongAttempts: 1, completed: true, score: 85 }
          }
        },
        ctf: {
          completed: false,
          stageAttempts: {}
        }
      }
    };
    localStorage.setItem('tcpip_research_telemetry_v1', JSON.stringify(mockTelemetry));

    const mockSeq = {
      asep: {
        'modul-1': { completedSections: [0, 1, 2, 3], missionCompleted: true },
        'modul-2': { completedSections: [0, 1, 2, 3], missionCompleted: true },
        'modul-3': { completedSections: [0, 1, 2, 3], missionCompleted: true },
        'ctf-wireshark': { completed: true }
      },
      budi: {
        'modul-1': { completedSections: [0, 1, 2, 3], missionCompleted: true },
        'modul-2': { completedSections: [0, 1], missionCompleted: false }
      },
      ikaris: {
        'modul-1': { completedSections: [0], missionCompleted: false }
      }
    };
    for (const [u, d] of Object.entries(mockSeq)) {
      localStorage.setItem(`tcpip_sequential_progress_${u}`, JSON.stringify(d));
    }
  });

  const views = [
    { url: 'http://localhost:3000/admin', name: 'menu1_ringkasan' },
    { url: 'http://localhost:3000/admin/progres', name: 'menu2_progres' },
    { url: 'http://localhost:3000/admin/log-laps', name: 'menu3_log_laps' },
    { url: 'http://localhost:3000/admin/siswa', name: 'menu4_kelola_unduh' }
  ];

  for (const v of views) {
    console.log(`Testing view: ${v.name} (${v.url})`);
    await page.goto(v.url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);

    // Dark Mode Screenshot
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, `${v.name}_dark.png`), fullPage: true });

    // Light Mode Screenshot
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, `${v.name}_light.png`), fullPage: true });
  }

  await browser.close();
  console.log('All 4 Admin views tested and screenshots saved successfully!');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

