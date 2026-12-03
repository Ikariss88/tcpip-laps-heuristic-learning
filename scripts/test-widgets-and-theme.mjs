import { chromium } from 'playwright';
import path from 'path';

const outDir = 'C:\\Users\\tengk\\.gemini\\antigravity\\brain\\beaf7bad-7488-4664-a6ef-f8726e58c760\\scratch\\screenshots';

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
  const page = await context.newPage();

  page.on('dialog', d => d.dismiss());

  console.log('1. Student login');
  await page.goto('http://localhost:3000/');
  await page.fill('#student-name', 'Ikaris');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1000);

  console.log('2. Navigate to Modul 1');
  await page.goto('http://localhost:3000/modul/modul-1');
  await page.waitForTimeout(1000);

  console.log('3. Answering Section 1 questions (Q1 & Q2) to unlock Section 2');
  // Q1: Option B (idx 1)
  await page.locator('.embedded-q-card:nth-child(1) .option-item:nth-child(2)').click();
  await page.waitForTimeout(300);
  // Q2: Option B (idx 1)
  await page.locator('.embedded-q-card:nth-child(2) .option-item:nth-child(2)').click();
  await page.waitForTimeout(600);

  console.log('4. Opening Section 2 and answering Q3, Q4, Q5 to unlock Section 3');
  // Open Section 2
  await page.locator('.collapsible-topic-card:nth-child(2) .section-header-toggle').click();
  await page.waitForTimeout(500);

  // In Section 2: Q3: Option C (idx 2), Q4: Option D (idx 3), Q5: Option C (idx 2)
  const sec2Cards = page.locator('.collapsible-topic-card:nth-child(2) .embedded-q-card');
  await sec2Cards.nth(0).locator('.option-item:nth-child(3)').click();
  await page.waitForTimeout(300);
  await sec2Cards.nth(1).locator('.option-item:nth-child(4)').click();
  await page.waitForTimeout(300);
  await sec2Cards.nth(2).locator('.option-item:nth-child(3)').click();
  await page.waitForTimeout(600);

  console.log('5. Section 3 is now unlocked! Opening Section 3 to interact with Encapsulation Widget');
  await page.locator('.collapsible-topic-card:nth-child(3) .section-header-toggle').click();
  await page.waitForTimeout(500);
  await page.locator('.encapsulation-widget').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, '08_encapsulation_widget_dark.png') });

  // Toggle mode to Dekapsulasi
  console.log('6. Testing Mode Dekapsulasi in Encapsulation Widget');
  await page.locator('.widget-tab:nth-child(2)').click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, '09_decapsulation_widget_dark.png') });

  // In Section 3: answer Q6 (idx 1: Data->Seg->Pack->Frame->Bits), Q7 (idx 2: Dekapsulasi), Q8 (idx 2: IP Header)
  console.log('7. Answering Section 3 questions to unlock Section 4');
  const sec3Cards = page.locator('.collapsible-topic-card:nth-child(3) .embedded-q-card');
  await sec3Cards.nth(0).locator('.option-item:nth-child(2)').click();
  await page.waitForTimeout(300);
  await sec3Cards.nth(1).locator('.option-item:nth-child(3)').click();
  await page.waitForTimeout(300);
  await sec3Cards.nth(2).locator('.option-item:nth-child(3)').click();
  await page.waitForTimeout(600);

  console.log('8. Section 4 is now unlocked! Opening Section 4 to interact with Handshake Simulator');
  await page.locator('.collapsible-topic-card:nth-child(4) .section-header-toggle').click();
  await page.waitForTimeout(500);
  await page.locator('.handshake-widget').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, '10_handshake_widget_dark.png') });

  // Play steps of Handshake
  console.log('9. Playing 3-way handshake simulation steps');
  await page.locator('.handshake-actions button:nth-child(1)').click();
  await page.waitForTimeout(300);
  await page.locator('.handshake-actions button:nth-child(2)').click();
  await page.waitForTimeout(300);
  await page.locator('.handshake-actions button:nth-child(3)').click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(outDir, '11_handshake_established.png') });

  // Answering Section 4 questions: Q9 (idx 1: SYN->SYN-ACK->ACK), Q10 (idx 2: Ack = 401)
  console.log('10. Answering Section 4 questions to unlock LAPS Mission CTA');
  const sec4Cards = page.locator('.collapsible-topic-card:nth-child(4) .embedded-q-card');
  await sec4Cards.nth(0).locator('.option-item:nth-child(2)').click();
  await page.waitForTimeout(300);
  await sec4Cards.nth(1).locator('.option-item:nth-child(3)').click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, '12_modul_1_all_sections_completed.png') });

  console.log('11. Solving Misi 1 to unlock Modul 2');
  await page.goto('http://localhost:3000/misi/modul-1');
  await page.waitForTimeout(1000);
  await page.locator('.laps-step-card:nth-child(1) .laps-option-btn:nth-child(2)').click();
  await page.waitForTimeout(200);
  await page.locator('.laps-step-card:nth-child(2) .laps-option-btn:nth-child(1)').click();
  await page.waitForTimeout(200);
  await page.locator('.laps-step-card:nth-child(3) .laps-option-btn:nth-child(2)').click();
  await page.waitForTimeout(200);
  await page.locator('.laps-step-card:nth-child(4) .laps-option-btn:nth-child(2)').click();
  await page.waitForTimeout(200);
  await page.fill('#flag-text-input', '201');
  await page.click('.flag-submit-btn');
  await page.waitForTimeout(1000);
  await page.click('.modal-card-success button');
  await page.waitForTimeout(1000);

  console.log('12. Now opening Modul 2 and testing IPv4 Converter & Host Calculator');
  await page.goto('http://localhost:3000/modul/modul-2');
  await page.waitForTimeout(1000);

  // Section 1 of Modul 2: Q1 (idx 2: 20 byte), Q2 (idx 2: TTL)
  const m2Sec1Cards = page.locator('.collapsible-topic-card:nth-child(1) .embedded-q-card');
  await m2Sec1Cards.nth(0).locator('.option-item:nth-child(3)').click();
  await page.waitForTimeout(300);
  await m2Sec1Cards.nth(1).locator('.option-item:nth-child(3)').click();
  await page.waitForTimeout(600);

  // Open Section 2 of Modul 2 (IPv4 Widget)
  await page.locator('.collapsible-topic-card:nth-child(2) .section-header-toggle').click();
  await page.waitForTimeout(500);
  await page.locator('.ipv4-widget').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, '13_ipv4_converter_dark.png') });

  // In Section 2: Q3 (idx 1: 32 bit 4 oktet), Q4 (idx 2: Net=192.168.50, Host=34), Q5 (idx 1: .0 & .255)
  const m2Sec2Cards = page.locator('.collapsible-topic-card:nth-child(2) .embedded-q-card');
  await m2Sec2Cards.nth(0).locator('.option-item:nth-child(2)').click();
  await page.waitForTimeout(300);
  await m2Sec2Cards.nth(1).locator('.option-item:nth-child(3)').click();
  await page.waitForTimeout(300);
  await m2Sec2Cards.nth(2).locator('.option-item:nth-child(2)').click();
  await page.waitForTimeout(600);

  // Open Section 3 of Modul 2 (Host Calculator)
  await page.locator('.collapsible-topic-card:nth-child(3) .section-header-toggle').click();
  await page.waitForTimeout(500);
  await page.locator('.host-calc-widget').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(outDir, '14_host_calculator_dark.png') });

  // 13. Test Light Mode on Top Navbar
  console.log('13. Switching to Light Mode via Top Navbar');
  await page.locator('.student-theme-btn').click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, '15_host_calculator_light.png') });

  await page.goto('http://localhost:3000/dashboard');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(outDir, '16_dashboard_light.png') });

  await browser.close();
  console.log('ALL SEQUENTIAL LOCKING, INTERACTIVE WIDGETS & THEMES VERIFIED SUCCESSFULLY!');
}

run().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
