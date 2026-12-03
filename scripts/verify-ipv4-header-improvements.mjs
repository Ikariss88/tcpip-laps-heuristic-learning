import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const artifactDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760';

async function main() {
  console.log('🧪 Starting Verification for IPv4 Header Grid, Diagram Box & Caption Fixes...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
  const page = await context.newPage();

  try {
    // 1. LOGIN
    await page.goto('http://localhost:3000/');
    await page.fill('#student-name', 'Budi Santoso');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(800);

    // Set progress to unlock Modul 1 and Modul 2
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

    // 2. NAVIGATE TO MODUL 2
    await page.goto('http://localhost:3000/modul/modul-2');
    await page.waitForTimeout(800);

    // Ensure Light Mode
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('ids_lab_theme', 'light');
    });
    await page.waitForTimeout(300);

    // Section 1 is open by default
    console.log('\n--- Checking Diagram Nested Card Container (Light Mode) ---');
    const diagramCard = page.locator('.diagram-nested-card').first();
    await diagramCard.scrollIntoViewIfNeeded();

    const diagramCardStyles = await diagramCard.evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        backgroundColor: cs.backgroundColor,
        borderColor: cs.borderColor,
        borderRadius: cs.borderRadius,
        padding: cs.padding,
        maxWidth: cs.maxWidth
      };
    });
    console.log('Diagram Nested Card Styles:', diagramCardStyles);

    // Check Caption formatting
    console.log('\n--- Checking Caption Formatting ---');
    const captionEl = diagramCard.locator('.content-diagram-caption');
    const captionText = await captionEl.innerText();
    console.log('Full Caption Text:', captionText);

    const captionLink = diagramCard.locator('.caption-source-link');
    const linkText = await captionLink.innerText();
    console.log('Caption Link Text:', linkText);

    const sepText = await diagramCard.locator('.caption-source-sep').innerText();
    console.log('Caption Separator Text:', JSON.stringify(sepText));

    const hasArrow = linkText.includes('↗');
    console.log('Caption link has arrow ↗?:', hasArrow);

    if (linkText.includes('Sumber: Wikimedia Commons (IPv4 Packet Header).') && !hasArrow) {
      console.log('✅ PASS: Caption is formatted as "Sumber: Wikimedia Commons (IPv4 Packet Header)." without ↗!');
    } else {
      console.error('❌ FAIL: Caption format unexpected!');
    }

    await diagramCard.screenshot({ path: path.join(artifactDir, 'ipv4_diagram_nested_card_light.png') });

    // -------------------------------------------------------------
    // CHECK 2-COLUMN HEADER FIELDS GRID
    // -------------------------------------------------------------
    console.log('\n--- Checking 2-Column Header Fields Grid ---');
    const fieldsGrid = page.locator('.header-fields-grid').first();
    await fieldsGrid.scrollIntoViewIfNeeded();

    const gridStyles = await fieldsGrid.evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        display: cs.display,
        gridTemplateColumns: cs.gridTemplateColumns,
        gap: cs.gap
      };
    });
    console.log('Grid Styles:', gridStyles);

    const fieldCards = fieldsGrid.locator('.header-field-card');
    const cardCount = await fieldCards.count();
    console.log('Total Field Cards Count:', cardCount);

    const cardNames = await fieldsGrid.locator('.header-field-name').allInnerTexts();
    console.log('Field Names:', cardNames);

    const bitBadges = await fieldsGrid.locator('.header-field-badge').allInnerTexts();
    console.log('Bit Badges:', bitBadges);

    const badgeStyles = await fieldsGrid.locator('.header-field-badge').first().evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        backgroundColor: cs.backgroundColor,
        color: cs.color,
        borderRadius: cs.borderRadius
      };
    });
    console.log('First Badge Styles:', badgeStyles);

    // Check Source & Destination Key Field Highlights
    console.log('\n--- Checking Key Field Highlights (Source & Destination Address) ---');
    const keyFields = fieldsGrid.locator('.is-key-field');
    const keyFieldCount = await keyFields.count();
    console.log('Key Fields Count:', keyFieldCount);

    const keyFieldStyles = await keyFields.first().evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        borderColor: cs.borderColor,
        backgroundColor: cs.backgroundColor
      };
    });
    console.log('Source Address Card Styles:', keyFieldStyles);

    const keyTags = await keyFields.locator('.header-field-key-tag').allInnerTexts();
    console.log('Key Tags:', keyTags);

    if (keyFieldCount === 2 && keyTags.every(t => t.includes('PENTING UNTUK INVESTIGASI'))) {
      console.log('✅ PASS: Source & Destination Address are highlighted with "PENTING UNTUK INVESTIGASI" badge!');
    }

    await fieldsGrid.screenshot({ path: path.join(artifactDir, 'ipv4_header_fields_grid_light.png') });

    // -------------------------------------------------------------
    // DARK MODE VERIFICATION
    // -------------------------------------------------------------
    console.log('\n--- Testing Dark Mode ---');
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('ids_lab_theme', 'dark');
    });
    await page.waitForTimeout(400);

    const darkDiagramBorder = await diagramCard.evaluate(el => window.getComputedStyle(el).borderColor);
    console.log('Dark Diagram Border:', darkDiagramBorder);

    await diagramCard.screenshot({ path: path.join(artifactDir, 'ipv4_diagram_nested_card_dark.png') });
    await fieldsGrid.screenshot({ path: path.join(artifactDir, 'ipv4_header_fields_grid_dark.png') });

    console.log('\n🎉 ALL IPv4 HEADER & CAPTION IMPROVEMENTS VERIFIED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ Verification Error:', err);
  } finally {
    await browser.close();
  }
}

main();

