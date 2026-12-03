/**
 * Admin Routes — Student management, progress monitoring, quiz results & CSV export
 * Curriculum: 2 Modules (Modul 1: Prinsip Dasar TCP/IP, Modul 2: Internet Protocol) — Kelas X
 * All endpoints require 'admin' role.
 */

import { Router } from 'express';
import { requireRole } from '../middleware/auth.js';
import pool from '../config/database.js';
import {
  buildLeaderboardFromDb,
  recalculateAndBackfillAllStudents,
  resolveSectionsDoneFromProgress,
  extractQuizWrongCount
} from './student.js';
import { computeMultiVariableScore } from '../utils/scoringEngine.js';

const router = Router();
router.use(requireRole('admin'));

const TOTAL_CURRICULUM_MODULES = 3;

let adminTablesReady = false;
async function ensureAdminTables() {
  if (adminTablesReady) return;
  await pool.execute(`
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
    ) ENGINE=InnoDB
  `);
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS ctf_simulator_telemetry (
      user_id INT PRIMARY KEY,
      filters_json TEXT,
      used_follow_tcp_stream BOOLEAN DEFAULT FALSE,
      efficiency_tier VARCHAR(40) DEFAULT '',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);
  await pool.execute(`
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
    ) ENGINE=InnoDB
  `);
  await pool.execute(`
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
    ) ENGINE=InnoDB
  `);
  for (const colName of ['modul1_section_wrongs', 'modul2_section_wrongs', 'modul3_section_wrongs']) {
    const [secWrongCols] = await pool.execute(`SHOW COLUMNS FROM student_session_metrics LIKE '${colName}'`);
    if (secWrongCols.length === 0) {
      await pool.execute(`ALTER TABLE student_session_metrics ADD COLUMN ${colName} TEXT NULL`);
    }
  }
  const [roleCols] = await pool.execute("SHOW COLUMNS FROM users LIKE 'role'");
  if (roleCols.length > 0 && !String(roleCols[0].Type || '').includes('audit')) {
    await pool.execute("ALTER TABLE users MODIFY COLUMN role ENUM('siswa', 'admin', 'audit') NOT NULL DEFAULT 'siswa'");
  }
  await pool.execute(
    "UPDATE users SET role = 'audit' WHERE role = 'siswa' AND (LOWER(username) IN ('tzuii', 'siswa_tzuii') OR LOWER(display_name) IN ('tzuii', '/tzuii'))"
  );
  adminTablesReady = true;
}

/**
 * GET /api/admin/leaderboard — Papan Peringkat Kelas (Skor XP Dinamis Tanpa Plafon + Durasi Aktif)
 */
router.get('/leaderboard', async (req, res) => {
  try {
    await ensureAdminTables();
    const entries = await buildLeaderboardFromDb(pool);
    return res.json({
      success: true,
      cohort: 'SMK X TJKT 2 • SMK Negeri 4 Kota Bandung',
      leaderboard: entries
    });
  } catch (err) {
    console.error('Get admin leaderboard error:', err);
    return res.status(500).json({ error: 'Gagal memuat papan peringkat kelas.' });
  }
});

/**
 * POST /api/admin/recalculate-xp — Rekalkulasi / Backfill seluruh skor siswa ke sistem XP dinamis & users.total_xp
 */
router.post('/recalculate-xp', async (req, res) => {
  try {
    await ensureAdminTables();
    const updated = await recalculateAndBackfillAllStudents(pool);
    return res.json({
      success: true,
      updatedCount: updated.length
    });
  } catch (err) {
    console.error('Recalculate XP error:', err);
    return res.status(500).json({ error: 'Gagal melakukan rekalkulasi skor siswa.' });
  }
});

/**
 * GET /api/admin/students — List all students with progress & per-module quiz scores
 */
router.get('/students', async (req, res) => {
  try {
    await ensureAdminTables();
    await recalculateAndBackfillAllStudents(pool);
    const [students] = await pool.execute(
      `SELECT u.id, u.username, u.display_name, u.role, COALESCE(u.kelas, 'Kelas X') AS kelas, u.total_xp, u.last_login, u.created_at,
              COUNT(DISTINCT CASE WHEN mp.completed = TRUE AND m.slug IN ('modul-1', 'modul-2', 'modul-3') THEN mp.module_id END) AS modules_completed,
              MAX(CASE WHEN m.slug = 'modul-1' AND mp.completed = TRUE THEN 1 ELSE 0 END) AS modul_1_completed,
              MAX(CASE WHEN m.slug = 'modul-2' AND mp.completed = TRUE THEN 1 ELSE 0 END) AS modul_2_completed,
              MAX(CASE WHEN m.slug = 'modul-3' AND mp.completed = TRUE THEN 1 ELSE 0 END) AS modul_3_completed,
              MAX(CASE WHEN m.slug = 'modul-1' THEN mp.progress_percent ELSE 0 END) AS modul_1_pct,
              MAX(CASE WHEN m.slug = 'modul-2' THEN mp.progress_percent ELSE 0 END) AS modul_2_pct,
              MAX(CASE WHEN m.slug = 'modul-3' THEN mp.progress_percent ELSE 0 END) AS modul_3_pct,
              MAX(CASE WHEN m_q.slug = 'modul-1' THEN qr.score ELSE NULL END) AS modul_1_score,
              MAX(CASE WHEN m_q.slug = 'modul-2' THEN qr.score ELSE NULL END) AS modul_2_score,
              MAX(CASE WHEN m_q.slug = 'modul-3' THEN qr.score ELSE NULL END) AS modul_3_score
       FROM users u
       LEFT JOIN module_progress mp ON u.id = mp.user_id
       LEFT JOIN modules m ON mp.module_id = m.id
       LEFT JOIN quiz_results qr ON u.id = qr.user_id
       LEFT JOIN modules m_q ON qr.module_id = m_q.id
       WHERE u.role = 'siswa'
         AND LOWER(u.username) NOT IN ('tzuii', 'siswa_tzuii')
         AND LOWER(COALESCE(u.display_name, '')) NOT IN ('tzuii', '/tzuii')
       GROUP BY u.id
       ORDER BY u.display_name ASC`
    );

    const [auditRows] = await pool.execute(
      `SELECT id, username, display_name, role, COALESCE(kelas, 'Kelas X') AS kelas, total_xp, last_login, created_at
       FROM users
       WHERE role = 'audit'
          OR LOWER(username) IN ('tzuii', 'siswa_tzuii')
          OR LOWER(COALESCE(display_name, '')) IN ('tzuii', '/tzuii')
       ORDER BY display_name ASC`
    );

    const [quizDetailRows] = await pool.execute(
      `SELECT qr.user_id, m.slug AS module_slug, qr.answers_detail
       FROM quiz_results qr
       JOIN modules m ON qr.module_id = m.id
       WHERE m.slug IN ('modul-1', 'modul-2', 'modul-3')
       ORDER BY qr.submitted_at DESC`
    );
    const quizDetailByUser = {};
    for (const qRow of quizDetailRows) {
      if (!quizDetailByUser[qRow.user_id]) quizDetailByUser[qRow.user_id] = {};
      if (!quizDetailByUser[qRow.user_id][qRow.module_slug]) {
        quizDetailByUser[qRow.user_id][qRow.module_slug] = qRow.answers_detail;
      }
    }

    const [ctfSubRows] = await pool.execute(
      `SELECT user_id, completed FROM ctf_submissions WHERE ctf_id = 'ctf-wireshark'`
    );
    const ctfSubByUser = {};
    for (const c of ctfSubRows) {
      ctfSubByUser[c.user_id] = Boolean(c.completed);
    }

    const [reasoningRows] = await pool.execute(
      `SELECT user_id, mission_slug, step_number, phase_name, technical_answer, reasoning_text, attempts, wrong_attempts, is_completed, updated_at
       FROM laps_reasoning_logs
       ORDER BY user_id, mission_slug, step_number`
    );

    const reasoningByUser = {};
    for (const row of reasoningRows) {
      if (!reasoningByUser[row.user_id]) reasoningByUser[row.user_id] = {};
      if (!reasoningByUser[row.user_id][row.mission_slug]) reasoningByUser[row.user_id][row.mission_slug] = {};
      reasoningByUser[row.user_id][row.mission_slug][row.step_number] = {
        stepNumber: row.step_number,
        phase: row.phase_name,
        technicalAnswer: row.technical_answer || '',
        reasoningText: row.reasoning_text || '',
        attempts: Number(row.attempts || 1),
        wrongAttempts: Number(row.wrong_attempts || 0),
        completed: Boolean(row.is_completed),
        updatedAt: row.updated_at
      };
    }

    const [telemetryRows] = await pool.execute(
      `SELECT user_id, filters_json, used_follow_tcp_stream, efficiency_tier, updated_at
       FROM ctf_simulator_telemetry`
    );

    const ctfTelemetryByUser = {};
    for (const tRow of telemetryRows) {
      let filtersUsed = [];
      try {
        const parsed = JSON.parse(tRow.filters_json || '[]');
        if (Array.isArray(parsed)) filtersUsed = parsed;
      } catch (e) {}
      ctfTelemetryByUser[tRow.user_id] = {
        filtersUsed,
        usedFollowTcpStream: Boolean(tRow.used_follow_tcp_stream),
        efficiencyTier: tRow.efficiency_tier || '',
        updatedAt: tRow.updated_at
      };
    }

    const [cheatRows] = await pool.execute(
      `SELECT ce.id, ce.user_id, u.username, u.display_name, u.role,
              COALESCE(NULLIF(u.kelas, 'Kelas X'), 'X TJKT 2') AS kelas,
              ce.event_type, ce.page_context, ce.details, ce.tab_switch_count, ce.created_at
       FROM cheat_events ce
       LEFT JOIN users u ON ce.user_id = u.id
       WHERE (u.role IS NULL OR u.role = 'siswa')
         AND LOWER(COALESCE(u.username, '')) NOT IN ('tzuii', 'siswa_tzuii')
         AND LOWER(COALESCE(u.display_name, '')) NOT IN ('tzuii', '/tzuii')
       ORDER BY ce.created_at DESC
       LIMIT 300`
    );

    const cheatByUser = {};
    for (const cRow of cheatRows) {
      if (!cheatByUser[cRow.user_id]) cheatByUser[cRow.user_id] = [];
      cheatByUser[cRow.user_id].push({
        id: cRow.id,
        userId: cRow.user_id,
        username: cRow.username || `user_${cRow.user_id}`,
        displayName: cRow.display_name || cRow.username || `Siswa #${cRow.user_id}`,
        kelas: cRow.kelas || 'X TJKT 2',
        eventType: cRow.event_type,
        pageContext: cRow.page_context,
        details: cRow.details,
        tabSwitchCount: cRow.tab_switch_count,
        timestamp: cRow.created_at
      });
    }

    const [metricRows] = await pool.execute('SELECT * FROM student_session_metrics');
    const metricsByUser = {};
    for (const mRow of metricRows) {
      metricsByUser[mRow.user_id] = mRow;
    }

    const lapsListByUser = {};
    for (const row of reasoningRows) {
      if (!lapsListByUser[row.user_id]) lapsListByUser[row.user_id] = [];
      lapsListByUser[row.user_id].push(row);
    }

    const formatted = students.map(s => {
      const met = metricsByUser[s.id] || {};
      const uQuiz = quizDetailByUser[s.id] || {};
      const m1SecDone = resolveSectionsDoneFromProgress('modul-1', s.modul_1_pct, s.modul_1_completed);
      const m2SecDone = resolveSectionsDoneFromProgress('modul-2', s.modul_2_pct, s.modul_2_completed);
      const m3SecDone = resolveSectionsDoneFromProgress('modul-3', s.modul_3_pct, s.modul_3_completed);

      const scoreBreakdown = computeMultiVariableScore({
        moduleProgress: {
          'modul-1': {
            completed: Boolean(s.modul_1_completed) || m1SecDone >= 4,
            sectionsDone: m1SecDone,
            wrongAttempts: extractQuizWrongCount(uQuiz['modul-1'], 'modul-1')
          },
          'modul-2': {
            completed: Boolean(s.modul_2_completed) || m2SecDone >= 4,
            sectionsDone: m2SecDone,
            wrongAttempts: extractQuizWrongCount(uQuiz['modul-2'], 'modul-2')
          },
          'modul-3': {
            completed: Boolean(s.modul_3_completed) || m3SecDone >= 4,
            sectionsDone: m3SecDone,
            wrongAttempts: extractQuizWrongCount(uQuiz['modul-3'], 'modul-3')
          }
        },
        metrics: met,
        lapsLogs: lapsListByUser[s.id] || [],
        ctfTelemetry: {
          ...(ctfTelemetryByUser[s.id] || {}),
          completed: Boolean(ctfSubByUser[s.id])
        }
      });
      return {
        ...s,
        total_modules: TOTAL_CURRICULUM_MODULES,
        ctf_completed: Boolean(ctfSubByUser[s.id]),
        laps_reasoning_logs: reasoningByUser[s.id] || {},
        ctf_simulator_telemetry: ctfTelemetryByUser[s.id] || null,
        cheat_events: cheatByUser[s.id] || [],
        session_metrics: met,
        score_breakdown: scoreBreakdown
      };
    });

    return res.json({ students: formatted, auditAccounts: auditRows, cheatEvents: cheatRows });
  } catch (err) {
    console.error('Get students error:', err);
    return res.status(500).json({ error: 'Gagal memuat data siswa.' });
  }
});

/**
 * GET /api/admin/students/:id/detail — Detailed progress for one student
 */
router.get('/students/:id/detail', async (req, res) => {
  try {
    const { id } = req.params;

    const [student] = await pool.execute(
      'SELECT id, username, display_name, COALESCE(kelas, "Kelas X") as kelas, last_login FROM users WHERE id = ? AND role = ?',
      [id, 'siswa']
    );

    if (student.length === 0) {
      return res.status(404).json({ error: 'Siswa tidak ditemukan.' });
    }

    const [modules] = await pool.execute(
      `SELECT * FROM modules WHERE slug IN ('modul-1', 'modul-2') ORDER BY sort_order`
    );
    const [progress] = await pool.execute('SELECT * FROM module_progress WHERE user_id = ?', [id]);
    const [quizResults] = await pool.execute(
      `SELECT qr.*, m.slug, m.title as module_title
       FROM quiz_results qr
       JOIN modules m ON qr.module_id = m.id
       WHERE qr.user_id = ? AND m.slug IN ('modul-1', 'modul-2')
       ORDER BY qr.submitted_at DESC`,
      [id]
    );

    return res.json({
      student: student[0],
      modules,
      progress,
      quizResults
    });
  } catch (err) {
    console.error('Get student detail error:', err);
    return res.status(500).json({ error: 'Gagal memuat detail siswa.' });
  }
});

/**
 * DELETE /api/admin/students/:id — Cascading Hard Delete menyeluruh dalam transaksi MySQL
 */
router.delete('/students/:id', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await ensureAdminTables();
    const numericId = Number(req.params.id || 0);
    const usernameHint = String(req.query?.username || req.body?.username || '').trim();

    await conn.beginTransaction();

    const [matchingUsers] = await conn.execute(
      `SELECT id, username
       FROM users
       WHERE role IN ('siswa', 'audit') AND (id = ? OR (? <> '' AND username = ?))`,
      [numericId, usernameHint, usernameHint]
    );

    const userIds = Array.from(
      new Set([
        ...(Number.isInteger(numericId) && numericId > 0 ? [numericId] : []),
        ...matchingUsers.map((u) => Number(u.id)).filter((uid) => Number.isInteger(uid) && uid > 0)
      ])
    );

    const usernames = Array.from(
      new Set([
        ...(usernameHint ? [usernameHint] : []),
        ...matchingUsers.map((u) => String(u.username || '').trim()).filter(Boolean)
      ])
    );

    if (userIds.length > 0) {
      const idPlaceholders = userIds.map(() => '?').join(', ');
      const childTables = [
        'module_progress',
        'quiz_results',
        'laps_reasoning_logs',
        'ctf_submissions',
        'ctf_simulator_telemetry',
        'student_session_metrics',
        'cheat_events'
      ];
      for (const table of childTables) {
        await conn.execute(`DELETE FROM ${table} WHERE user_id IN (${idPlaceholders})`, userIds);
      }
      await conn.execute(`DELETE FROM users WHERE id IN (${idPlaceholders}) AND role IN ('siswa', 'audit')`, userIds);
    }

    if (usernames.length > 0) {
      const uPlaceholders = usernames.map(() => '?').join(', ');
      await conn.execute(`DELETE FROM users WHERE username IN (${uPlaceholders}) AND role IN ('siswa', 'audit')`, usernames);
    }

    await conn.commit();
    return res.json({
      success: true,
      deletedUserIds: userIds,
      deletedUsernames: usernames
    });
  } catch (err) {
    await conn.rollback().catch(() => {});
    console.error('Delete student error:', err);
    return res.status(500).json({ error: 'Gagal menghapus siswa secara menyeluruh.' });
  } finally {
    conn.release();
  }
});

/**
 * POST /api/admin/students/:id/reset — Reset a student's progress cleanly in MySQL transaction
 */
router.post('/students/:id/reset', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await ensureAdminTables();
    const numericId = Number(req.params.id || 0);
    await conn.beginTransaction();
    await conn.execute('DELETE FROM module_progress WHERE user_id = ?', [numericId]);
    await conn.execute('DELETE FROM quiz_results WHERE user_id = ?', [numericId]);
    await conn.execute('DELETE FROM laps_reasoning_logs WHERE user_id = ?', [numericId]);
    await conn.execute('DELETE FROM ctf_submissions WHERE user_id = ?', [numericId]);
    await conn.execute('DELETE FROM ctf_simulator_telemetry WHERE user_id = ?', [numericId]);
    await conn.execute('DELETE FROM student_session_metrics WHERE user_id = ?', [numericId]);
    await conn.execute('DELETE FROM cheat_events WHERE user_id = ?', [numericId]);
    await conn.execute("UPDATE users SET total_xp = 0 WHERE id = ? AND role IN ('siswa', 'audit')", [numericId]);
    await conn.commit();
    return res.json({ success: true });
  } catch (err) {
    await conn.rollback().catch(() => {});
    console.error('Reset student error:', err);
    return res.status(500).json({ error: 'Gagal mereset progres siswa.' });
  } finally {
    conn.release();
  }
});

/**
 * GET /api/admin/overview — Dashboard metrics
 */
router.get('/overview', async (req, res) => {
  try {
    const [totalStudents] = await pool.execute(
      'SELECT COUNT(*) as count FROM users WHERE role = ?',
      ['siswa']
    );
    const [completedAll] = await pool.execute(
      `SELECT COUNT(*) as count FROM (
         SELECT u.id
         FROM users u
         JOIN module_progress mp ON u.id = mp.user_id AND mp.completed = TRUE
         JOIN modules m ON mp.module_id = m.id AND m.slug IN ('modul-1', 'modul-2')
         WHERE u.role = 'siswa'
         GROUP BY u.id
         HAVING COUNT(DISTINCT m.slug) >= 2
       ) AS completed_users`
    );
    const [avgQuizScore] = await pool.execute(
      `SELECT ROUND(AVG(qr.score), 1) as avg_score
       FROM quiz_results qr
       JOIN modules m ON qr.module_id = m.id
       WHERE m.slug IN ('modul-1', 'modul-2')`
    );
    const [quizResults] = await pool.execute(
      `SELECT m.slug, m.title, ROUND(AVG(qr.score), 1) as avg_score, COUNT(qr.id) as attempts
       FROM modules m
       LEFT JOIN quiz_results qr ON qr.module_id = m.id
       WHERE m.slug IN ('modul-1', 'modul-2')
       GROUP BY m.id
       ORDER BY m.sort_order`
    );

    return res.json({
      totalStudents: totalStudents[0].count,
      completedAll: completedAll[0].count,
      avgQuizScore: avgQuizScore[0].avg_score || 0,
      quizByModule: quizResults
    });
  } catch (err) {
    console.error('Get overview error:', err);
    return res.status(500).json({ error: 'Gagal memuat ringkasan.' });
  }
});

/**
 * GET /api/admin/export/csv — Export research data as CSV (UTF-8 BOM, sep=;, semicolon delimiter, 44 kolom riset terbaru)
 */
router.get('/export/csv', async (req, res) => {
  try {
    await ensureAdminTables();
    const leaderboard = await buildLeaderboardFromDb(pool);

    const [lapsRows] = await pool.execute(
      `SELECT user_id, mission_slug, step_number, wrong_attempts
       FROM laps_reasoning_logs`
    );
    const wrongsByUser = {};
    for (const r of lapsRows) {
      if (!wrongsByUser[r.user_id]) wrongsByUser[r.user_id] = {};
      if (!wrongsByUser[r.user_id][r.mission_slug]) wrongsByUser[r.user_id][r.mission_slug] = {};
      wrongsByUser[r.user_id][r.mission_slug][r.step_number] = Number(r.wrong_attempts || 0);
    }

    const [cheatRows] = await pool.execute(
      `SELECT user_id, event_type FROM cheat_events WHERE LOWER(COALESCE(event_type, '')) <> 'navigation_away'`
    );
    const cheatStatsByUser = {};
    for (const c of cheatRows) {
      if (!cheatStatsByUser[c.user_id]) {
        cheatStatsByUser[c.user_id] = { tabSwitch: 0, copyAttempt: 0, total: 0 };
      }
      const et = String(c.event_type || '').toLowerCase();
      if (et === 'tab_switch') cheatStatsByUser[c.user_id].tabSwitch += 1;
      else if (et === 'copy_attempt' || et === 'contextmenu_attempt') cheatStatsByUser[c.user_id].copyAttempt += 1;
      cheatStatsByUser[c.user_id].total += 1;
    }

    const quoteCell = (val) => {
      const clean = String(val ?? '').replace(/\r?\n/g, ' ').replace(/\s{2,}/g, ' ').trim();
      return `"${clean.replace(/"/g, '""')}"`;
    };

    const headers = [
      'No', 'Username', 'Nama_Siswa', 'Kelas',
      'Modul_1_Subbab', 'Modul_2_Subbab', 'Modul_3_Subbab', 'Praktik_1_Tahap', 'Praktik_2_Tahap', 'CTF_Tahap', 'Status_Ketuntasan',
      'XP_Modul_1', 'XP_Modul_2', 'XP_Modul_3', 'XP_Praktik_1', 'XP_Praktik_2', 'XP_CTF', 'Total_XP',
      'Durasi_Modul_1_Detik', 'Durasi_Modul_2_Detik', 'Durasi_Modul_3_Detik', 'Durasi_Praktik_1_Detik', 'Durasi_Praktik_2_Detik', 'Durasi_CTF_Detik', 'Total_Durasi_Detik', 'Total_Durasi_Teks', 'Indikasi_Terburu_Buru',
      'Salah_Praktik1_T1', 'Salah_Praktik1_T2', 'Salah_Praktik1_T3', 'Salah_Praktik1_T4',
      'Salah_Praktik2_T1', 'Salah_Praktik2_T2', 'Salah_Praktik2_T3', 'Salah_Praktik2_T4',
      'Salah_CTF_T1', 'Salah_CTF_T2', 'Salah_CTF_T3', 'Salah_CTF_T4',
      'Total_Percobaan_Salah', 'Strategi_Filter_CTF',
      'Jumlah_Pindah_Tab', 'Jumlah_Salin_Klik_Kanan', 'Total_Kejadian_Integritas'
    ];

    const lines = [headers.map(quoteCell).join(';')];
    leaderboard.forEach((s, idx) => {
      const d = s.durations || {};
      const sess = s.sessions || {};
      const uw = wrongsByUser[s.id] || {};
      const uc = cheatStatsByUser[s.id] || { tabSwitch: 0, copyAttempt: 0, total: 0 };

      const m1Sub = Number(sess.modul1?.sectionsDone || 0);
      const m2Sub = Number(sess.modul2?.sectionsDone || 0);
      const m3Sub = Number(sess.modul3?.sectionsDone || 0);
      const p1Tahap = Number(sess.praktik1?.stagesDone || 0);
      const p2Tahap = Number(sess.praktik2?.stagesDone || 0);
      const ctfTahap = Number(sess.ctf?.stagesDone ?? s.ctfStagesDone ?? 0);
      const totSec = Number(d.total_seconds || 0);
      const allDone = m1Sub >= 4 && m2Sub >= 4 && m3Sub >= 4 && p1Tahap >= 4 && p2Tahap >= 4 && ctfTahap >= 4;
      const hasAct = m1Sub > 0 || m2Sub > 0 || m3Sub > 0 || p1Tahap > 0 || p2Tahap > 0 || ctfTahap > 0 || totSec > 0;
      const status = allDone ? 'Tuntas Semua' : (hasAct ? 'Sedang Berjalan' : 'Belum Mulai');
      const rushed = Array.isArray(s.rushedSessions) && s.rushedSessions.length > 0
        ? `Ya (${s.rushedSessions.join(', ')})`
        : 'Tidak';

      const rowVals = [
        idx + 1, s.username || '', s.displayName || '', s.kelas || 'SMK X TJKT 2',
        m1Sub, m2Sub, m3Sub, p1Tahap, p2Tahap, ctfTahap, status,
        Number(sess.modul1?.totalXp || 0), Number(sess.modul2?.totalXp || 0), Number(sess.modul3?.totalXp || 0),
        Number(sess.praktik1?.totalXp || 0), Number(sess.praktik2?.totalXp || 0), Number(sess.ctf?.totalXp ?? s.ctfXp ?? 0), Number(s.totalXp || 0),
        Number(d.modul1_seconds || 0), Number(d.modul2_seconds || 0), Number(d.modul3_seconds || 0),
        Number(d.praktik1_seconds || 0), Number(d.praktik2_seconds || 0), Number(d.ctf_seconds || 0),
        totSec, d.totalFormatted || '00m 00d', rushed,
        Number(uw['modul-1']?.[1] || 0), Number(uw['modul-1']?.[2] || 0), Number(uw['modul-1']?.[3] || 0), Number(uw['modul-1']?.[4] || 0),
        Number(uw['modul-2']?.[1] || 0), Number(uw['modul-2']?.[2] || 0), Number(uw['modul-2']?.[3] || 0), Number(uw['modul-2']?.[4] || 0),
        Number(uw['ctf-wireshark']?.[1] || 0), Number(uw['ctf-wireshark']?.[2] || 0), Number(uw['ctf-wireshark']?.[3] || 0), Number(uw['ctf-wireshark']?.[4] || 0),
        Number(s.totalWrongAttempts || 0), s.ctfEfficiencyLabel || 'Belum Mulai',
        uc.tabSwitch, uc.copyAttempt, uc.total
      ];
      lines.push(rowVals.map(quoteCell).join(';'));
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="Rekap_Riset_LAPS_Kelas_X_${Date.now()}.csv"`);
    return res.send('\uFEFFsep=;\r\n' + lines.join('\r\n'));
  } catch (err) {
    console.error('Export CSV error:', err);
    return res.status(500).json({ error: 'Gagal mengekspor data.' });
  }
});

export default router;
