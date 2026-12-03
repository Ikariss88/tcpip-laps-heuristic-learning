/**
 * Database Seed Script
 * Run: node server/seed.js
 * Creates admin account with hashed password and inserts the 2 TCP/IP & IP modules.
 */

import bcrypt from 'bcrypt';
import pool from './config/database.js';

async function seed() {
  console.log('[Seed] Starting database seed...');

  try {
    // 1. Create admin account
    const adminPassword = 'Admin2026!';
    const hash = await bcrypt.hash(adminPassword, 10);

    await pool.execute(
      `INSERT INTO users (username, password_hash, role, display_name)
       VALUES (?, ?, 'admin', 'Administrator')
       ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), display_name = VALUES(display_name)`,
      ['admin', hash]
    );
    console.log('[Seed] Admin account created (username: admin, password: Admin2026!)');

    // 2. Insert active Kelas X modules
    const modules = [
      ['modul-1', 'Prinsip Dasar TCP/IP', 1, 'networking'],
      ['modul-2', 'Internet Protocol (IP)', 2, 'networking'],
      ['modul-3', 'Pengenalan Wireshark', 3, 'networking']
    ];

    for (const [slug, title, sortOrder, category] of modules) {
      await pool.execute(
        `INSERT INTO modules (slug, title, sort_order, category)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), sort_order = VALUES(sort_order), category = VALUES(category)`,
        [slug, title, sortOrder, category]
      );
    }
    console.log(`[Seed] ${modules.length} modules inserted.`);

    console.log('[Seed] Done.');
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Error:', err);
    process.exit(1);
  }
}

seed();
