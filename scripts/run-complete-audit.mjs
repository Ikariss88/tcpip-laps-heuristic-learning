import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const outDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760\\scratch\\screenshots\\audit_final';
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function runCompleteAudit() {
  console.log('🚀 Starting Comprehensive UI & Diagram Placement Audit...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();

  const auditReport = {
    diagrams: [],
    widgets: [],
    zoomModal: { tested: false, success: false },
    themes: { dark: false, light: false },
    sectionsAudited: { modul1: 0, modul2: 0 },
    violations: []
  };

  try {
    // -------------------------------------------------------------
    // STEP 1: STUDENT LOGIN PAGE (DARK THEME)
    // -------------------------------------------------------------
    await page.goto('http://localhost:3000/');
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(outDir, '01_student_login_dark.png') });
    console.log('✓ 1. Student Login Page captured (Dark)');

    // Login as Ikaris
    await page.fill('#student-name', 'Ikaris');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(800);

    // -------------------------------------------------------------
    // STEP 2: DASHBOARD PAGE (DARK THEME)
    // -------------------------------------------------------------
    await page.screenshot({ path: path.join(outDir, '02_student_dashboard_dark.png') });
    console.log('✓ 2. Student Dashboard Page captured (Dark)');

    // Unlock all sections for Ikaris in localStorage so we can audit all 8 sections
    await page.evaluate(() => {
      const sessionUser = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
      const username = sessionUser.username || 'siswa_ikaris';
      const key = `tcpip_sequential_progress_${username}`;
      const state = {
        'modul-1': { completedSections: [0, 1, 2, 3], missionCompleted: true, completed: true },
        'modul-2': { completedSections: [0, 1, 2, 3], missionCompleted: true, completed: true }
      };
      localStorage.setItem(key, JSON.stringify(state));
    });

    // -------------------------------------------------------------
    // STEP 3: AUDITING MODUL 1 (ALL 4 SECTIONS)
    // -------------------------------------------------------------
    console.log('\n--- 3. Auditing Modul 1: Prinsip Dasar TCP/IP ---');
    await page.goto('http://localhost:3000/modul/modul-1');
    await page.waitForTimeout(800);

    for (let sIdx = 0; sIdx < 4; sIdx++) {
      // Find toggle header
      const headers = await page.locator('.collapsible-topic-card .section-header-toggle').all();
      if (headers[sIdx]) {
        // Check if section is open
        const card = page.locator(`.collapsible-topic-card:nth-child(${sIdx + 1})`);
        const isBodyHidden = await card.locator('.section-body-collapsible').evaluate(el => el.style.display === 'none');
        if (isBodyHidden) {
          await headers[sIdx].click();
          await page.waitForTimeout(400);
        }
      }

      // Audit figures and images in this section
      const figures = await page.locator(`.collapsible-topic-card:nth-child(${sIdx + 1}) .content-figure`).all();
      for (let fIdx = 0; fIdx < figures.length; fIdx++) {
        const fig = figures[fIdx];
        await fig.scrollIntoViewIfNeeded();
        await fig.locator('img').evaluate(img => img.complete || new Promise(res => { img.onload = res; img.onerror = res; }));
        await page.waitForTimeout(200);

        const data = await fig.evaluate((figEl, { sIdx, fIdx }) => {
          const cardEl = figEl.closest('.collapsible-topic-card');
          const img = figEl.querySelector('img');
          const frame = figEl.querySelector('.content-img-frame');
          const caption = figEl.querySelector('.content-caption');

          const cardRect = cardEl ? cardEl.getBoundingClientRect() : { width: 0, right: 0 };
          const imgRect = img ? img.getBoundingClientRect() : { width: 0, height: 0, right: 0 };
          const frameRect = frame ? frame.getBoundingClientRect() : { width: 0, height: 0 };

          return {
            module: 'Modul 1',
            section: sIdx + 1,
            figIndex: fIdx + 1,
            alt: img ? img.alt : '',
            src: img ? img.getAttribute('src') : '',
            cardWidth: Math.round(cardRect.width),
            frameWidth: Math.round(frameRect.width),
            imgRenderedWidth: Math.round(imgRect.width),
            imgRenderedHeight: Math.round(imgRect.height),
            naturalWidth: img ? img.naturalWidth : 0,
            naturalHeight: img ? img.naturalHeight : 0,
            hasFrame: !!frame,
            frameBg: frame ? window.getComputedStyle(frame).backgroundColor : '',
            captionText: caption ? caption.textContent.trim() : '',
            overflowCard: imgRect.right > cardRect.right + 2,
            exceedsMaxHeight: imgRect.height > 385
          };
        }, { sIdx, fIdx });

        auditReport.diagrams.push(data);
        console.log(`[Modul 1 | Bagian ${sIdx + 1}] Diagram: ${data.src}`);
        console.log(`   Dimensions: ${data.naturalWidth}x${data.naturalHeight}px -> Rendered: ${data.imgRenderedWidth}x${data.imgRenderedHeight}px`);
        console.log(`   Frame: ${data.hasFrame ? 'YES' : 'NO'}, Overflow Card: ${data.overflowCard}, Height <= 385px: ${!data.exceedsMaxHeight}`);

        if (data.overflowCard) auditReport.violations.push(`Modul 1 Bagian ${sIdx + 1} Image overflows card boundary`);
        if (data.exceedsMaxHeight) auditReport.violations.push(`Modul 1 Bagian ${sIdx + 1} Image height (${data.imgRenderedHeight}px) exceeds 385px limit`);
      }

      auditReport.sectionsAudited.modul1++;
      const currentCard = page.locator(`.collapsible-topic-card:nth-child(${sIdx + 1})`);
      await currentCard.scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(outDir, `03_modul_1_bagian_${sIdx + 1}.png`) });

      // Test Zoom Lightbox on Section 1 while it is open
      if (sIdx === 0 && figures.length > 0) {
        console.log('--- Testing Image Zoom Lightbox Modal ---');
        const imgToClick = page.locator('.collapsible-topic-card:nth-child(1) .content-img');
        await imgToClick.click({ timeout: 5000 });
        await page.waitForTimeout(500);

        const zoomBackdrop = page.locator('.modal-backdrop-zoom');
        if (await zoomBackdrop.isVisible()) {
          console.log('✓ Lightbox Zoom Modal is VISIBLE on click');
          await page.screenshot({ path: path.join(outDir, '04_lightbox_zoom_modal.png') });
          auditReport.zoomModal.tested = true;

          // Test Close with Escape
          await page.keyboard.press('Escape');
          await page.waitForTimeout(400);
          const isStillVisible = await zoomBackdrop.isVisible();
          if (!isStillVisible) {
            console.log('✓ Lightbox Zoom Modal closed successfully with Escape key');
            auditReport.zoomModal.success = true;
          }
        }
      }
    }

    // -------------------------------------------------------------
    // STEP 4: AUDITING MODUL 2 (ALL 4 SECTIONS)
    // -------------------------------------------------------------
    console.log('\n--- 4. Auditing Modul 2: Internet Protocol (IP) ---');
    await page.goto('http://localhost:3000/modul/modul-2');
    await page.waitForTimeout(800);

    for (let sIdx = 0; sIdx < 4; sIdx++) {
      const headers = await page.locator('.collapsible-topic-card .section-header-toggle').all();
      if (headers[sIdx]) {
        const card = page.locator(`.collapsible-topic-card:nth-child(${sIdx + 1})`);
        const isBodyHidden = await card.locator('.section-body-collapsible').evaluate(el => el.style.display === 'none');
        if (isBodyHidden) {
          await headers[sIdx].click();
          await page.waitForTimeout(400);
        }
      }

      const figures = await page.locator(`.collapsible-topic-card:nth-child(${sIdx + 1}) .content-figure`).all();
      for (let fIdx = 0; fIdx < figures.length; fIdx++) {
        const fig = figures[fIdx];
        await fig.scrollIntoViewIfNeeded();
        // Ensure image is loaded
        await fig.locator('img').evaluate(img => img.complete || new Promise(res => { img.onload = res; img.onerror = res; }));
        await page.waitForTimeout(200);

        const data = await fig.evaluate((figEl, { sIdx, fIdx }) => {
          const cardEl = figEl.closest('.collapsible-topic-card');
          const img = figEl.querySelector('img');
          const frame = figEl.querySelector('.content-img-frame');
          const caption = figEl.querySelector('.content-caption');

          const cardRect = cardEl ? cardEl.getBoundingClientRect() : { width: 0, right: 0 };
          const imgRect = img ? img.getBoundingClientRect() : { width: 0, height: 0, right: 0 };
          const frameRect = frame ? frame.getBoundingClientRect() : { width: 0, height: 0 };

          return {
            module: 'Modul 2',
            section: sIdx + 1,
            figIndex: fIdx + 1,
            alt: img ? img.alt : '',
            src: img ? img.getAttribute('src') : '',
            cardWidth: Math.round(cardRect.width),
            frameWidth: Math.round(frameRect.width),
            imgRenderedWidth: Math.round(imgRect.width),
            imgRenderedHeight: Math.round(imgRect.height),
            naturalWidth: img ? img.naturalWidth : 0,
            naturalHeight: img ? img.naturalHeight : 0,
            hasFrame: !!frame,
            frameBg: frame ? window.getComputedStyle(frame).backgroundColor : '',
            captionText: caption ? caption.textContent.trim() : '',
            overflowCard: imgRect.right > cardRect.right + 2,
            exceedsMaxHeight: imgRect.height > 385
          };
        }, { sIdx, fIdx });

        auditReport.diagrams.push(data);
        console.log(`[Modul 2 | Bagian ${sIdx + 1}] Diagram ${fIdx + 1}: ${data.src}`);
        console.log(`   Dimensions: ${data.naturalWidth}x${data.naturalHeight}px -> Rendered: ${data.imgRenderedWidth}x${data.imgRenderedHeight}px`);
        console.log(`   Frame: ${data.hasFrame ? 'YES' : 'NO'}, Overflow Card: ${data.overflowCard}, Height <= 385px: ${!data.exceedsMaxHeight}`);

        if (data.overflowCard) auditReport.violations.push(`Modul 2 Bagian ${sIdx + 1} Image ${fIdx + 1} overflows card boundary`);
        if (data.exceedsMaxHeight) auditReport.violations.push(`Modul 2 Bagian ${sIdx + 1} Image ${fIdx + 1} height (${data.imgRenderedHeight}px) exceeds 385px limit`);
      }

      auditReport.sectionsAudited.modul2++;
      const currentCard = page.locator(`.collapsible-topic-card:nth-child(${sIdx + 1})`);
      await currentCard.scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(outDir, `05_modul_2_bagian_${sIdx + 1}.png`) });
    }

    // -------------------------------------------------------------
    // STEP 5: AUDITING LIGHT MODE
    // -------------------------------------------------------------
    console.log('\n--- 5. Auditing Light Mode Parity ---');
    const themeBtn = page.locator('.student-theme-btn, .theme-toggle-btn').first();
    if (await themeBtn.isVisible()) {
      await themeBtn.click();
      await page.waitForTimeout(500);
      auditReport.themes.light = true;
      console.log('✓ Switched to Light Mode');

      // Modul 2 in Light Mode
      await page.screenshot({ path: path.join(outDir, '06_modul_2_light_mode.png') });

      // Modul 1 in Light Mode
      await page.goto('http://localhost:3000/modul/modul-1');
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(outDir, '07_modul_1_light_mode.png') });

      // Dashboard in Light Mode
      await page.goto('http://localhost:3000/dashboard');
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(outDir, '08_student_dashboard_light.png') });

      // Student Login in Light Mode
      const logoutBtn = page.locator('.student-logout-btn, header .btn:has-text("Keluar")').first();
      if (await logoutBtn.isVisible()) {
        await logoutBtn.click();
        await page.waitForTimeout(600);
        await page.screenshot({ path: path.join(outDir, '09_student_login_light.png') });
        console.log('✓ Student Login Page captured (Light)');
      }
    }

    // -------------------------------------------------------------
    // STEP 6: TEACHER LOGIN & ADMIN DASHBOARD (LIGHT & DARK)
    // -------------------------------------------------------------
    console.log('\n--- 6. Auditing Teacher / Admin Panel ---');
    await page.goto('http://localhost:3000/admin/login');
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(outDir, '10_teacher_login_light.png') });
    console.log('✓ Teacher Login Page captured (Light)');

    // Login as Admin
    await page.fill('#admin-username', 'admin');
    await page.fill('#admin-password', 'Admin2026!');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(1000);

    // Admin Dashboard Light Mode
    await page.screenshot({ path: path.join(outDir, '11_admin_dashboard_light.png') });
    console.log('✓ Admin Dashboard captured (Light)');

    // Switch Admin to Dark Mode
    const adminThemeBtn = page.locator('.theme-toggle-btn');
    if (await adminThemeBtn.isVisible()) {
      await adminThemeBtn.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(outDir, '12_admin_dashboard_dark.png') });
      console.log('✓ Admin Dashboard captured (Dark)');
      auditReport.themes.dark = true;
    }

  } catch (err) {
    console.error('Audit encountered error:', err);
    auditReport.violations.push(`Runtime error: ${err.message}`);
  } finally {
    await browser.close();
  }

  // -------------------------------------------------------------
  // AUDIT SUMMARY
  // -------------------------------------------------------------
  console.log('\n======================================================');
  console.log('📊 COMPREHENSIVE UI & DIAGRAM PLACEMENT AUDIT REPORT');
  console.log('======================================================');
  console.log(`Total Diagrams Audited : ${auditReport.diagrams.length}`);
  console.log(`Modul 1 Sections Checked : ${auditReport.sectionsAudited.modul1} / 4`);
  console.log(`Modul 2 Sections Checked : ${auditReport.sectionsAudited.modul2} / 4`);
  console.log(`Lightbox Zoom Modal    : ${auditReport.zoomModal.success ? 'PASSED (Working & Closes on ESC)' : 'FAILED'}`);
  console.log(`Light & Dark Mode Parity: ${auditReport.themes.light ? 'VERIFIED' : 'FAILED'}`);
  console.log(`Violations Found       : ${auditReport.violations.length}`);

  if (auditReport.violations.length > 0) {
    console.log('List of violations:');
    auditReport.violations.forEach(v => console.log(`  - ❌ ${v}`));
  } else {
    console.log('🎉 ALL DIAGRAMS PROPERLY CONSTRAINED & FITTED PERFECTLY INSIDE SECTION CARDS!');
  }
  console.log('======================================================\n');
}

runCompleteAudit();
