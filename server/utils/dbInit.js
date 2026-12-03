/**
 * Idempotent Database Bootstrap (Schema + Initial Seed)
 * Menjamin seluruh tabel inti, akun Administrator (admin / Admin2026!),
 * serta 3 modul pembelajaran otomatis tersedia di MySQL (lokal maupun cloud Railway).
 */

import bcrypt from 'bcrypt';
import pool from '../config/database.js';

const TABLE_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) DEFAULT NULL,
    role ENUM('siswa', 'admin', 'audit') NOT NULL DEFAULT 'siswa',
    display_name VARCHAR(100) NOT NULL,
    kelas VARCHAR(30) DEFAULT 'Kelas X',
    nomor_absen VARCHAR(10) DEFAULT NULL,
    total_xp INT UNSIGNED NOT NULL DEFAULT 0,
    onboarding_completed TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME DEFAULT NULL,
    INDEX idx_role (role),
    INDEX idx_kelas (kelas)
  ) ENGINE=InnoDB`,

  `CREATE TABLE IF NOT EXISTS modules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    sort_order INT NOT NULL,
    category ENUM('networking', 'ids') NOT NULL DEFAULT 'networking'
  ) ENGINE=InnoDB`,

  `CREATE TABLE IF NOT EXISTS module_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    module_id INT NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    progress_percent INT DEFAULT 0,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_module (user_id, module_id)
  ) ENGINE=InnoDB`,

  `CREATE TABLE IF NOT EXISTS quiz_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    module_id INT NOT NULL,
    score INT NOT NULL DEFAULT 0,
    total_questions INT NOT NULL,
    correct_answers INT NOT NULL DEFAULT 0,
    answers_detail JSON DEFAULT NULL,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE,
    INDEX idx_user_module (user_id, module_id)
  ) ENGINE=InnoDB`,

  `CREATE TABLE IF NOT EXISTS laps_reasoning_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    mission_slug VARCHAR(50) NOT NULL,
    step_number INT NOT NULL,
    phase_name VARCHAR(100) NOT NULL,
    technical_answer VARCHAR(255) DEFAULT NULL,
    reasoning_text TEXT NOT NULL,
    attempts INT NOT NULL DEFAULT 1,
    wrong_attempts INT NOT NULL DEFAULT 0,
    is_completed BOOLEAN DEFAULT FALSE,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_mission_step (user_id, mission_slug, step_number),
    INDEX idx_mission_step (mission_slug, step_number)
  ) ENGINE=InnoDB`,

  `CREATE TABLE IF NOT EXISTS ctf_simulator_telemetry (
    user_id INT PRIMARY KEY,
    filters_json TEXT,
    used_follow_tcp_stream BOOLEAN DEFAULT FALSE,
    efficiency_tier VARCHAR(40) DEFAULT '',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`,

  `CREATE TABLE IF NOT EXISTS cheat_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    event_type VARCHAR(50) NOT NULL DEFAULT 'tab_switch',
    page_context VARCHAR(120) NOT NULL DEFAULT '/',
    details VARCHAR(255) DEFAULT '',
    tab_switch_count INT NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_cheat (user_id, created_at)
  ) ENGINE=InnoDB`,

  `CREATE TABLE IF NOT EXISTS student_session_metrics (
    user_id INT PRIMARY KEY,
    modul1_seconds INT UNSIGNED NOT NULL DEFAULT 0,
    modul2_seconds INT UNSIGNED NOT NULL DEFAULT 0,
    modul3_seconds INT UNSIGNED NOT NULL DEFAULT 0,
    praktik1_seconds INT UNSIGNED NOT NULL DEFAULT 0,
    praktik2_seconds INT UNSIGNED NOT NULL DEFAULT 0,
    ctf_seconds INT UNSIGNED NOT NULL DEFAULT 0,
    modul1_locked BOOLEAN NOT NULL DEFAULT FALSE,
    modul2_locked BOOLEAN NOT NULL DEFAULT FALSE,
    modul3_locked BOOLEAN NOT NULL DEFAULT FALSE,
    praktik1_locked BOOLEAN NOT NULL DEFAULT FALSE,
    praktik2_locked BOOLEAN NOT NULL DEFAULT FALSE,
    ctf_locked BOOLEAN NOT NULL DEFAULT FALSE,
    modul1_sections_done TINYINT UNSIGNED NOT NULL DEFAULT 0,
    modul2_sections_done TINYINT UNSIGNED NOT NULL DEFAULT 0,
    modul3_sections_done TINYINT UNSIGNED NOT NULL DEFAULT 0,
    modul1_drill_wrong INT UNSIGNED NOT NULL DEFAULT 0,
    modul2_drill_wrong INT UNSIGNED NOT NULL DEFAULT 0,
    modul3_drill_wrong INT UNSIGNED NOT NULL DEFAULT 0,
    modul1_drill_solved BOOLEAN NOT NULL DEFAULT FALSE,
    modul2_drill_solved BOOLEAN NOT NULL DEFAULT FALSE,
    modul3_drill_solved BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB`,

  `CREATE TABLE IF NOT EXISTS ctf_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    ctf_id VARCHAR(50) NOT NULL DEFAULT 'ctf-wireshark',
    score INT NOT NULL DEFAULT 100,
    completed BOOLEAN NOT NULL DEFAULT TRUE,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_ctf (user_id, ctf_id)
  ) ENGINE=InnoDB`
];

const INITIAL_MODULES = [
  ['modul-1', 'Prinsip Dasar TCP/IP', 1, 'networking'],
  ['modul-2', 'Internet Protocol (IP)', 2, 'networking'],
  ['modul-3', 'Pengenalan Wireshark', 3, 'networking']
];

export async function initializeDatabaseAndSeed() {
  for (const sql of TABLE_STATEMENTS) {
    await pool.execute(sql);
  }

  // Pastikan akun admin default tersedia
  const [adminRows] = await pool.execute(
    'SELECT id FROM users WHERE username = ? LIMIT 1',
    ['admin']
  );
  if (adminRows.length === 0) {
    const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'Admin2026!';
    const hash = await bcrypt.hash(adminPassword, 10);
    await pool.execute(
      `INSERT INTO users (username, password_hash, role, display_name, kelas)
       VALUES (?, ?, 'admin', 'Administrator', 'Guru / Peneliti')`,
      ['admin', hash]
    );
    console.log('[DB Init] Akun admin default berhasil dibuat (username: admin).');
  }

  // Pastikan 3 modul aktif terdaftar
  for (const [slug, title, sortOrder, category] of INITIAL_MODULES) {
    await pool.execute(
      `INSERT INTO modules (slug, title, sort_order, category)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), sort_order = VALUES(sort_order), category = VALUES(category)`,
      [slug, title, sortOrder, category]
    );
  }

  console.log('[DB Init] Skema 9 tabel MySQL dan 3 modul aktif terverifikasi.');
}
