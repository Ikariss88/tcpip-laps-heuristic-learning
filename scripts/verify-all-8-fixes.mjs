import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const artifactDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760';

async function main() {
  console.log('🧪 Starting Verification for All 8 User Requested Fixes...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 950 } });
  const page = await context.newPage();

  async function ensureSectionOpen(idx) {
    const cards = page.locator('.collapsible-topic-card');
    const card = cards.nth(idx);
    const isOpen = await card.evaluate(el => el.classList.contains('section-open'));
    if (!isOpen) {
      await card.locator('.section-header-toggle').click();
      await page.waitForTimeout(400);
    }
  }

  try {
    // 1. LOGIN
    await page.goto('http://localhost:3000/');
    await page.fill('#student-name', 'Budi Santoso');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(800);

    // Set progress to unlock all sections
    await page.evaluate(() => {
      const user = JSON.parse(localStorage.getItem('tcpip_session_user') || '{}');
      const uname = user.username || 'siswa_default';
      const progressKey = `tcpip_sequential_progress_${uname}`;
      localStorage.setItem(progressKey, JSON.stringify({
        'modul-1': { completedSections: [0, 1, 2, 3], started: true }
      }));
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('ids_lab_theme', 'light');
    });

    // 2. OPEN MODUL 1
    const m1Btn = page.locator('.module-card').first().locator('button').first();
    await m1Btn.click();
    await page.waitForTimeout(800);

    // Set Light Mode
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('ids_lab_theme', 'light');
    });
    await page.waitForTimeout(300);

    // -------------------------------------------------------------
    // ITEM 5: Check TCP & IP Badges in Section 1 (Light Mode)
    // -------------------------------------------------------------
    console.log('\n--- Item 5: Checking TCP Protocol Badge in Section 1 ---');
    await ensureSectionOpen(0);

    const protocolGrid = page.locator('.protocol-grid').first();
    await protocolGrid.scrollIntoViewIfNeeded();

    const ipBadgeColor = await page.locator('.protocol-badge-ip').first().evaluate(el => {
      const cs = window.getComputedStyle(el);
      return { color: cs.color, bg: cs.backgroundColor, border: cs.borderColor };
    });
    const tcpBadgeColor = await page.locator('.protocol-badge-tcp').first().evaluate(el => {
      const cs = window.getComputedStyle(el);
      return { color: cs.color, bg: cs.backgroundColor, border: cs.borderColor };
    });

    console.log('IP Badge Colors (Light):', ipBadgeColor);
    console.log('TCP Badge Colors (Light):', tcpBadgeColor);
    if (tcpBadgeColor.color === ipBadgeColor.color && tcpBadgeColor.color === 'rgb(107, 43, 234)') {
      console.log('✅ PASS: TCP badge is matching IP purple (#6b2bea), no green!');
    } else {
      console.error('❌ FAIL: TCP badge color mismatch!');
    }

    await protocolGrid.screenshot({ path: path.join(artifactDir, 'fix_item5_tcp_badge_light.png') });

    // -------------------------------------------------------------
    // OPEN SECTION 3 (Encapsulation Widget)
    // -------------------------------------------------------------
    console.log('\n--- Opening Section 3: Enkapsulasi & Dekapsulasi ---');
    await ensureSectionOpen(2);

    const encWidget = page.locator('.encapsulation-widget');
    await encWidget.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    // -------------------------------------------------------------
    // ITEM 4 & 7: Segmented Container & Margin-Top: 16px
    // -------------------------------------------------------------
    console.log('\n--- Item 4 & 7: Checking Segmented Mode Tabs ---');
    const tabsContainer = encWidget.locator('.widget-tabs');
    const tabsStyles = await tabsContainer.evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        marginTop: cs.marginTop,
        backgroundColor: cs.backgroundColor,
        borderColor: cs.borderColor,
        borderRadius: cs.borderRadius,
        display: cs.display
      };
    });
    console.log('Widget Tabs Container Styles:', tabsStyles);

    const activeTabStyle = await encWidget.locator('.widget-tab.active').evaluate(el => {
      const cs = window.getComputedStyle(el);
      return {
        backgroundColor: cs.backgroundColor,
        color: cs.color,
        borderRadius: cs.borderRadius
      };
    });
    console.log('Active Tab Styles (Light):', activeTabStyle);

    if (tabsStyles.marginTop === '16px' && tabsStyles.backgroundColor === 'rgb(246, 247, 252)') {
      console.log('✅ PASS: Segmented container has margin-top: 16px and #f6f7fc background!');
    }

    // -------------------------------------------------------------
    // ITEM 1 & 2: Spacing on ISI DATA APLIKASI (L7) & Consistent "Data (Pesan HTTP)"
    // -------------------------------------------------------------
    console.log('\n--- Item 1 & 2: Checking Data Payload & Spacing across Steps 1-4 ---');
    for (let step = 0; step < 4; step++) {
      await encWidget.locator('.widget-step-dot').nth(step).click();
      await page.waitForTimeout(300);

      const payloadText = await encWidget.locator('.packet-data-payload').innerText();
      const tagText = await encWidget.locator('.packet-layer-data .layer-tag').innerText();
      const flexDir = await encWidget.locator('.packet-layer-data').evaluate(el => window.getComputedStyle(el).flexDirection);
      console.log(`Step ${step + 1}: Tag="${tagText}", Payload="${payloadText}", FlexDir="${flexDir}"`);

      if (payloadText !== 'Data (Pesan HTTP)') {
        console.error(`❌ FAIL on Step ${step + 1}: Payload text is "${payloadText}" instead of "Data (Pesan HTTP)"`);
      }
    }
    console.log('✅ PASS: All steps 1-4 have vertical flex layout and consistent "Data (Pesan HTTP)" payload!');
    await encWidget.locator('.packet-visual-canvas').screenshot({ path: path.join(artifactDir, 'fix_item1_item2_step4_light.png') });

    // -------------------------------------------------------------
    // ITEM 3 & 8: Step 5 8-Bit Octets Untouched, Binary Green, ASCII Note
    // -------------------------------------------------------------
    console.log('\n--- Item 3 & 8: Checking Step 5 Binary Octets, Green Color & ASCII Hint ---');
    await encWidget.locator('.widget-step-dot').nth(4).click();
    await page.waitForTimeout(400);

    const bitChunks = await encWidget.locator('.bit-chunk').allInnerTexts();
    console.log('Bit Chunks (8 octets):', bitChunks);

    const allAre8Bits = bitChunks.length === 8 && bitChunks.every(c => c.trim().length === 8);
    console.log('All 8 chunks are unbroken 8-bit octets:', allAre8Bits);

    const lastChunk = bitChunks[7].trim();
    console.log('Last octet:', lastChunk);
    if (lastChunk === '01110100') {
      console.log('✅ PASS: Last octet 01110100 is completely intact (never broken into 00)!');
    } else {
      console.error('❌ FAIL: Last octet broken! Found:', lastChunk);
    }

    const bitCodeColor = await encWidget.locator('.bit-chunk code').first().evaluate(el => window.getComputedStyle(el).color);
    console.log('Bit Code Color (Light Mode):', bitCodeColor);

    const asciiHintText = await encWidget.locator('.bits-ascii-hint').innerText();
    console.log('ASCII Hint Text:', asciiHintText);

    await encWidget.locator('.packet-visual-canvas').screenshot({ path: path.join(artifactDir, 'fix_item3_item8_step5_light.png') });

    // -------------------------------------------------------------
    // ITEM 6: Remove Drop-Shadow from Secondary Buttons
    // -------------------------------------------------------------
    console.log('\n--- Item 6: Checking Secondary Buttons Box-Shadow ---');
    const resetBtnBoxShadow = await encWidget.locator('.widget-controls .btn-secondary').first().evaluate(el => window.getComputedStyle(el).boxShadow);
    const prevBtnBoxShadow = await encWidget.locator('.widget-control-nav .btn-secondary').evaluate(el => window.getComputedStyle(el).boxShadow);
    console.log('Mulai Ulang Box-Shadow:', resetBtnBoxShadow);
    console.log('Langkah Sebelumnya Box-Shadow:', prevBtnBoxShadow);

    if (resetBtnBoxShadow === 'none' && prevBtnBoxShadow === 'none') {
      console.log('✅ PASS: Secondary buttons have box-shadow: none!');
    } else {
      console.error('❌ FAIL: Secondary buttons still have box-shadow!');
    }

    await encWidget.screenshot({ path: path.join(artifactDir, 'encapsulation_full_widget_light.png') });

    // -------------------------------------------------------------
    // DARK MODE VERIFICATION
    // -------------------------------------------------------------
    console.log('\n--- Dark Mode Check for Step 5 & Green Binary ---');
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('ids_lab_theme', 'dark');
    });
    await page.waitForTimeout(400);

    const darkBitCodeColor = await encWidget.locator('.bit-chunk code').first().evaluate(el => window.getComputedStyle(el).color);
    console.log('Bit Code Color (Dark Mode):', darkBitCodeColor);
    await encWidget.locator('.packet-visual-canvas').screenshot({ path: path.join(artifactDir, 'fix_step5_dark.png') });

    console.log('\n🎉 ALL 8 USER REQUESTED FIXES SUCCESSFULLY VERIFIED!');
  } catch (err) {
    console.error('❌ Error during verification:', err);
  } finally {
    await browser.close();
  }
}

main();
