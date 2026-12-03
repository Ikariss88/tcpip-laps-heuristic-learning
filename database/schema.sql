-- ============================================================
-- TCP/IP & IP Learning Lab — Database Schema (Kelas X)
-- MySQL / MariaDB (XAMPP Compatible)
-- ============================================================

CREATE DATABASE IF NOT EXISTS cybersecurity_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cybersecurity_db;

-- ------------------------------------------------------------
-- 1. USERS (siswa Kelas X dan admin)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) DEFAULT NULL,
    role ENUM('siswa', 'admin') NOT NULL DEFAULT 'siswa',
    display_name VARCHAR(100) NOT NULL,
    kelas VARCHAR(30) DEFAULT 'Kelas X',
    nomor_absen VARCHAR(10) DEFAULT NULL,
    onboarding_completed TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME DEFAULT NULL,
    INDEX idx_role (role),
    INDEX idx_kelas (kelas)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 2. MODULES (2 modul utama: Prinsip Dasar TCP/IP & IP)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS modules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    sort_order INT NOT NULL,
    category ENUM('networking', 'ids') NOT NULL DEFAULT 'networking'
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3. MODULE_PROGRESS (progres siswa per modul)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS module_progress (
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
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 4. QUIZ_RESULTS (hasil kuis per modul)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quiz_results (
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
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 5. LAPS_REASONING_LOGS (jawaban Pertanyaan 1 & uraian Pertanyaan 2 LAPS Modul 1-2)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS laps_reasoning_logs (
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
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 6. TELEMETRI SIMULATOR WIRESHARK CTF (Display Filter & Efisiensi)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ctf_simulator_telemetry (
    user_id INT PRIMARY KEY,
    filters_json TEXT,
    used_follow_tcp_stream BOOLEAN DEFAULT FALSE,
    efficiency_tier VARCHAR(40) DEFAULT '',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 7. LOG INTEGRITAS & ANTI-CHEATING (Pindah Tab, Blur, Paste Blocked)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cheat_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    event_type VARCHAR(50) NOT NULL DEFAULT 'tab_switch',
    page_context VARCHAR(120) NOT NULL DEFAULT '/',
    details VARCHAR(255) DEFAULT '',
    tab_switch_count INT NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_cheat (user_id, created_at)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 8. STUDENT_SESSION_METRICS (Durasi Aktif 6 Sesi & Metrik Latihan Cepat)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_session_metrics (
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
) ENGINE=InnoDB;
