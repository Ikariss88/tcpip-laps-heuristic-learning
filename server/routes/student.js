/**
 * Student Routes — Progress & Quiz endpoints (2 Active Modules: TCP/IP & IP)
 * All endpoints require 'siswa' role.
 */

import { Router } from 'express';
import { requireRole } from '../middleware/auth.js';
import pool from '../config/database.js';
import {
  computeMultiVariableScore,
  compareLeaderboardEntries,
  parseSectionWrongsMap
} from '../utils/scoringEngine.js';

const router = Router();
router.use(requireRole('siswa'));

let curriculumSynced = false;
async function ensureActiveModules() {
  if (curriculumSynced) return;
  const activeModules = [
    ['modul-1', 'Prinsip Dasar TCP/IP', 1, 'networking'],
    ['modul-2', 'Internet Protocol (IP)', 2, 'networking'],
    ['modul-3', 'Pengenalan Wireshark', 3, 'networking']
  ];
  for (const [slug, title, sortOrder, category] of activeModules) {
    await pool.execute(
      `INSERT INTO modules (slug, title, sort_order, category)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), sort_order = VALUES(sort_order), category = VALUES(category)`,
      [slug, title, sortOrder, category]
    );
  }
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
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS ctf_submissions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      ctf_id VARCHAR(50) NOT NULL DEFAULT 'ctf-wireshark',
      score INT NOT NULL DEFAULT 100,
      completed BOOLEAN NOT NULL DEFAULT TRUE,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE KEY uq_user_ctf (user_id, ctf_id)
    ) ENGINE=InnoDB
  `);
  const [totalXpCols] = await pool.execute("SHOW COLUMNS FROM users LIKE 'total_xp'");
  if (totalXpCols.length === 0) {
    await pool.execute('ALTER TABLE users ADD COLUMN total_xp INT UNSIGNED NOT NULL DEFAULT 0');
  }
  const [onboardingCols] = await pool.execute("SHOW COLUMNS FROM users LIKE 'onboarding_completed'");
  if (onboardingCols.length === 0) {
    await pool.execute('ALTER TABLE users ADD COLUMN onboarding_completed TINYINT(1) NOT NULL DEFAULT 0');
  }
  for (const colName of ['modul1_section_wrongs', 'modul2_section_wrongs', 'modul3_section_wrongs']) {
    const [secWrongCols] = await pool.execute(`SHOW COLUMNS FROM student_session_metrics LIKE '${colName}'`);
    if (secWrongCols.length === 0) {
      await pool.execute(`ALTER TABLE student_session_metrics ADD COLUMN ${colName} TEXT NULL`);
    }
  }
  curriculumSynced = true;
}

export function resolveSectionsDoneFromProgress(slug, progressPercent, completed) {
  if (Boolean(completed)) return 4;
  const pct = Math.max(0, Number(progressPercent || 0));
  if (pct <= 0) return 0;
  // Modul 1 & 2 memiliki 5 langkah total (4 sub-bab + 1 praktik -> 80% = 4/4 sub-bab selesai)
  const divisor = (slug === 'modul-1' || slug === 'modul-2') ? 20 : 25;
  return Math.min(4, Math.round(pct / divisor));
}

export function extractQuizWrongCount(answersDetailRaw, moduleSlug) {
  if (!answersDetailRaw) return 0;
  let parsed = answersDetailRaw;
  if (typeof answersDetailRaw === 'string') {
    try {
      parsed = JSON.parse(answersDetailRaw);
    } catch (e) {
      return 0;
    }
  }
  const qq = parsed?.telemetry?.quizQuestions;
  if (!qq || typeof qq !== 'object') return 0;
  let totalWrong = 0;
  Object.entries(qq).forEach(([key, rec]) => {
    const slug = rec?.moduleSlug || String(key).split(':')[0];
    if (slug === moduleSlug) {
      totalWrong += Math.max(0, Number(rec?.wrongAttempts || 0));
    }
  });
  return totalWrong;
}

export function extractQuizSectionWrongs(answersDetailRaw, moduleSlug) {
  const result = { 0: 0, 1: 0, 2: 0, 3: 0 };
  if (!answersDetailRaw) return result;
  let parsed = answersDetailRaw;
  if (typeof answersDetailRaw === 'string') {
    try {
      parsed = JSON.parse(answersDetailRaw);
    } catch (e) {
      return result;
    }
  }
  const qq = parsed?.telemetry?.quizQuestions;
  if (!qq || typeof qq !== 'object') return result;
  Object.entries(qq).forEach(([key, rec]) => {
    const slug = rec?.moduleSlug || String(key).split(':')[0];
    if (slug !== moduleSlug) return;
    const wrong = Math.max(0, Number(rec?.wrongAttempts || 0));
    if (wrong <= 0) return;
    let secIdx = Number(rec?.sectionIndex);
    if (!Number.isInteger(secIdx) || secIdx < 0 || secIdx > 3) {
      const qId = Number(rec?.questionId || String(key).split(':')[1] || 0);
      if (qId >= 1 && qId <= 2) secIdx = 0;
      else if (qId >= 3 && qId <= 5) secIdx = 1;
      else if (qId >= 6 && qId <= 8) secIdx = 2;
      else secIdx = 3;
    }
    result[secIdx] += wrong;
  });
  return result;
}

/**
 * Helper: Rekalkulasi & Backfill seluruh skor XP dinamis (tanpa plafon) dan student_session_metrics dari progres nyata MySQL
 */
export async function recalculateAndBackfillAllStudents(poolConn = pool, targetUserId = null) {
  await ensureActiveModules();
  const userFilterSql = targetUserId
    ? "WHERE u.role IN ('siswa', 'audit') AND u.id = ?"
    : "WHERE u.role = 'siswa' AND LOWER(u.username) NOT IN ('tzuii', 'siswa_tzuii') AND LOWER(COALESCE(u.display_name, '')) NOT IN ('tzuii', '/tzuii')";
  const userParams = targetUserId ? [Number(targetUserId)] : [];

  const [students] = await poolConn.execute(
    `SELECT u.id, u.username, u.display_name, u.role, COALESCE(NULLIF(u.kelas, 'Kelas X'), 'X TJKT 2') AS kelas,
            MAX(CASE WHEN m.slug = 'modul-1' AND mp.completed = TRUE THEN 1 ELSE 0 END) AS modul_1_completed,
            MAX(CASE WHEN m.slug = 'modul-2' AND mp.completed = TRUE THEN 1 ELSE 0 END) AS modul_2_completed,
            MAX(CASE WHEN m.slug = 'modul-3' AND mp.completed = TRUE THEN 1 ELSE 0 END) AS modul_3_completed,
            MAX(CASE WHEN m.slug = 'modul-1' THEN mp.progress_percent ELSE 0 END) AS modul_1_pct,
            MAX(CASE WHEN m.slug = 'modul-2' THEN mp.progress_percent ELSE 0 END) AS modul_2_pct,
            MAX(CASE WHEN m.slug = 'modul-3' THEN mp.progress_percent ELSE 0 END) AS modul_3_pct
     FROM users u
     LEFT JOIN module_progress mp ON u.id = mp.user_id
     LEFT JOIN modules m ON mp.module_id = m.id
     ${userFilterSql}
     GROUP BY u.id
     ORDER BY u.display_name ASC`,
    userParams
  );

  if (students.length === 0) return [];

  const [quizRows] = await poolConn.execute(
    `SELECT qr.user_id, m.slug AS module_slug, qr.answers_detail, qr.score
     FROM quiz_results qr
     JOIN modules m ON qr.module_id = m.id
     WHERE m.slug IN ('modul-1', 'modul-2', 'modul-3')
     ORDER BY qr.submitted_at DESC`
  );
  const [lapsRows] = await poolConn.execute(
    `SELECT user_id, mission_slug, step_number, technical_answer, reasoning_text, wrong_attempts, is_completed
     FROM laps_reasoning_logs`
  );
  const [ctfSubRows] = await poolConn.execute(
    `SELECT user_id, ctf_id, score, completed FROM ctf_submissions WHERE ctf_id = 'ctf-wireshark'`
  );
  const [telRows] = await poolConn.execute(
    `SELECT user_id, efficiency_tier, used_follow_tcp_stream FROM ctf_simulator_telemetry`
  );
  const [metricRows] = await poolConn.execute('SELECT * FROM student_session_metrics');

  const quizByUser = {};
  for (const q of quizRows) {
    if (!quizByUser[q.user_id]) quizByUser[q.user_id] = {};
    if (!quizByUser[q.user_id][q.module_slug]) {
      quizByUser[q.user_id][q.module_slug] = q;
    }
  }
  const lapsByUser = {};
  for (const r of lapsRows) {
    if (!lapsByUser[r.user_id]) lapsByUser[r.user_id] = [];
    lapsByUser[r.user_id].push(r);
  }
  const ctfSubByUser = {};
  for (const c of ctfSubRows) {
    ctfSubByUser[c.user_id] = c;
  }
  const telByUser = {};
  for (const t of telRows) {
    telByUser[t.user_id] = t;
  }
  const metricsByUser = {};
  for (const m of metricRows) {
    metricsByUser[m.user_id] = m;
  }

  const computedList = [];
  for (const s of students) {
    const uQuiz = quizByUser[s.id] || {};
    const userLaps = lapsByUser[s.id] || [];
    const ctfSub = ctfSubByUser[s.id];
    const tel = { ...(telByUser[s.id] || {}), completed: Boolean(ctfSub?.completed) };
    const met = metricsByUser[s.id] || {};

    const m1SecDone = resolveSectionsDoneFromProgress('modul-1', s.modul_1_pct, s.modul_1_completed);
    const m2SecDone = resolveSectionsDoneFromProgress('modul-2', s.modul_2_pct, s.modul_2_completed);
    const m3SecDone = resolveSectionsDoneFromProgress('modul-3', s.modul_3_pct, s.modul_3_completed);

    const moduleProgress = {
      'modul-1': {
        completed: Boolean(s.modul_1_completed) || m1SecDone >= 4,
        sectionsDone: m1SecDone,
        wrongAttempts: extractQuizWrongCount(uQuiz['modul-1']?.answers_detail, 'modul-1'),
        sectionWrongs: extractQuizSectionWrongs(uQuiz['modul-1']?.answers_detail, 'modul-1')
      },
      'modul-2': {
        completed: Boolean(s.modul_2_completed) || m2SecDone >= 4,
        sectionsDone: m2SecDone,
        wrongAttempts: extractQuizWrongCount(uQuiz['modul-2']?.answers_detail, 'modul-2'),
        sectionWrongs: extractQuizSectionWrongs(uQuiz['modul-2']?.answers_detail, 'modul-2')
      },
      'modul-3': {
        completed: Boolean(s.modul_3_completed) || m3SecDone >= 4,
        sectionsDone: m3SecDone,
        wrongAttempts: extractQuizWrongCount(uQuiz['modul-3']?.answers_detail, 'modul-3'),
        sectionWrongs: extractQuizSectionWrongs(uQuiz['modul-3']?.answers_detail, 'modul-3')
      }
    };

    const scoreData = computeMultiVariableScore({
      moduleProgress,
      metrics: met,
      lapsLogs: userLaps,
      ctfTelemetry: tel
    });

    const finalTotalXp = Math.max(0, Math.round(Number(scoreData.totalXp || 0)));

    // Backfill aman student_session_metrics (mempertahankan detik aktif yang sudah terekam)
    await poolConn.execute('INSERT IGNORE INTO student_session_metrics (user_id) VALUES (?)', [s.id]);
    await poolConn.execute(
      `UPDATE student_session_metrics
       SET modul1_sections_done = GREATEST(modul1_sections_done, ?),
           modul2_sections_done = GREATEST(modul2_sections_done, ?),
           modul3_sections_done = GREATEST(modul3_sections_done, ?),
           modul1_locked = (modul1_locked OR ?),
           modul2_locked = (modul2_locked OR ?),
           modul3_locked = (modul3_locked OR ?),
           modul1_drill_solved = (modul1_drill_solved OR ?),
           modul2_drill_solved = (modul2_drill_solved OR ?),
           modul3_drill_solved = (modul3_drill_solved OR ?),
           praktik1_locked = (praktik1_locked OR ?),
           praktik2_locked = (praktik2_locked OR ?),
           ctf_locked = (ctf_locked OR ?)
       WHERE user_id = ?`,
      [
        scoreData.sessions.modul1.sectionsDone,
        scoreData.sessions.modul2.sectionsDone,
        scoreData.sessions.modul3.sectionsDone,
        scoreData.sessions.modul1.completed,
        scoreData.sessions.modul2.completed,
        scoreData.sessions.modul3.completed,
        scoreData.sessions.modul1.completed,
        scoreData.sessions.modul2.completed,
        scoreData.sessions.modul3.completed,
        scoreData.sessions.praktik1.completed,
        scoreData.sessions.praktik2.completed,
        scoreData.sessions.ctf.completed,
        s.id
      ]
    );

    // Sinkronkan users.total_xp tepat sama dengan akumulasi dinamis Modul + Praktik + CTF (tanpa plafon)
    await poolConn.execute('UPDATE users SET total_xp = ? WHERE id = ?', [finalTotalXp, s.id]);

    computedList.push({ student: s, scoreData });
  }

  return computedList;
}

/**
 * Helper: Build Live Dynamic Uncapped XP Leaderboard Data from MySQL (Admin Only)
 */
export async function buildLeaderboardFromDb(poolConn = pool) {
  const recalculated = await recalculateAndBackfillAllStudents(poolConn);
  const filtered = recalculated.filter(({ student: s }) => {
    const uname = String(s.username || '').trim().toLowerCase();
    const dname = String(s.display_name || '').trim().toLowerCase();
    const role = String(s.role || '').trim().toLowerCase();
    return role === 'siswa' && uname !== 'tzuii' && uname !== 'siswa_tzuii' && uname !== 'admin' && dname !== 'tzuii' && dname !== '/tzuii';
  });

  const rows = filtered.map(({ student: s, scoreData }) => ({
    id: s.id,
    username: s.username,
    displayName: s.display_name || s.username,
    kelas: 'SMK X TJKT 2',
    modulesCompleted: scoreData.modulesCompleted,
    totalModules: 3,
    practiceStagesDone: scoreData.practiceStagesDone,
    ctfStagesDone: scoreData.ctfStagesDone,
    ctfCompleted: scoreData.ctfCompleted,
    ctfEfficiencyLabel: scoreData.ctfEfficiencyLabel,
    ctfEfficiencyTier: scoreData.ctfEfficiencyTier,
    firstTryAccuracy: scoreData.firstTryAccuracy,
    totalWrongAttempts: scoreData.totalWrongAttempts,
    moduleXp: scoreData.moduleXp,
    practiceXp: scoreData.practiceXp,
    ctfXp: scoreData.ctfXp,
    totalXp: scoreData.totalXp,
    totalDurationSeconds: scoreData.durations.total_seconds,
    totalDurationFormatted: scoreData.durations.totalFormatted,
    durations: scoreData.durations,
    factors: scoreData.factors,
    sessions: scoreData.sessions,
    rushedSessions: scoreData.rushedSessions,
    hasRushedIndication: scoreData.hasRushedIndication
  }));

  rows.sort((a, b) => compareLeaderboardEntries(a, b, 'Keseluruhan'));
  return rows;
}

/**
 * GET /api/student/progress — Get module progress for current student
 */
router.get('/progress', async (req, res) => {
  try {
    await ensureActiveModules();
    const userId = req.session.user.id;
    const [modules] = await pool.execute(
      `SELECT * FROM modules WHERE slug IN ('modul-1', 'modul-2', 'modul-3') ORDER BY sort_order`
    );
    const [progress] = await pool.execute(
      'SELECT * FROM module_progress WHERE user_id = ?',
      [userId]
    );
    const [quizResults] = await pool.execute(
      `SELECT qr.*, m.slug as module_slug FROM quiz_results qr
       JOIN modules m ON qr.module_id = m.id
       WHERE qr.user_id = ? AND m.slug IN ('modul-1', 'modul-2', 'modul-3')
       ORDER BY qr.score DESC, qr.submitted_at DESC`,
      [userId]
    );
    const [reasoningRows] = await pool.execute(
      `SELECT mission_slug, step_number, phase_name, technical_answer, reasoning_text, attempts, wrong_attempts, is_completed, updated_at
       FROM laps_reasoning_logs
       WHERE user_id = ?
       ORDER BY mission_slug, step_number`,
      [userId]
    );
    const [metricRows] = await pool.execute(
      'SELECT * FROM student_session_metrics WHERE user_id = ?',
      [userId]
    );
    const [telRows] = await pool.execute(
      'SELECT efficiency_tier, used_follow_tcp_stream FROM ctf_simulator_telemetry WHERE user_id = ?',
      [userId]
    );

    const [ctfSubRows] = await pool.execute(
      'SELECT ctf_id, score, completed FROM ctf_submissions WHERE user_id = ?',
      [userId]
    );

    const progressMap = {};
    const scoreProgressInput = {};
    for (const mod of modules) {
      const prog = progress.find(p => p.module_id === mod.id);
      const bestQuiz = quizResults.find(q => q.module_id === mod.id);
      const isModCompleted = Boolean(prog?.completed);
      const pct = prog?.progress_percent || 0;
      const sectionsDone = resolveSectionsDoneFromProgress(mod.slug, pct, isModCompleted);
      progressMap[mod.slug] = {
        moduleId: mod.id,
        slug: mod.slug,
        title: mod.title,
        sortOrder: mod.sort_order,
        category: mod.category,
        completed: isModCompleted,
        progressPercent: pct,
        quizScore: bestQuiz ? bestQuiz.score : null,
        quizPassed: bestQuiz ? bestQuiz.score >= 60 : false
      };
      scoreProgressInput[mod.slug] = {
        completed: isModCompleted || sectionsDone >= 4,
        sectionsDone,
        wrongAttempts: extractQuizWrongCount(bestQuiz?.answers_detail, mod.slug),
        sectionWrongs: extractQuizSectionWrongs(bestQuiz?.answers_detail, mod.slug)
      };
    }

    const sessionMetrics = metricRows[0] || {};
    const ctfSub = ctfSubRows.find(c => c.ctf_id === 'ctf-wireshark');
    const ctfTelemetry = { ...(telRows[0] || {}), completed: Boolean(ctfSub?.completed) };
    const scoreBreakdown = computeMultiVariableScore({
      moduleProgress: scoreProgressInput,
      metrics: sessionMetrics,
      lapsLogs: reasoningRows,
      ctfTelemetry
    });

    return res.json({
      modules: progressMap,
      ctf: ctfSubRows.map(c => ({ ctfId: c.ctf_id, score: c.score, completed: Boolean(c.completed) })),
      lapsReasoningLogs: reasoningRows,
      sessionMetrics,
      ctfTelemetry,
      scoreBreakdown
    });
  } catch (err) {
    console.error('Get progress error:', err);
    return res.status(500).json({ error: 'Gagal memuat progres.' });
  }
});

/**
 * POST /api/student/progress/:moduleSlug — Update module progress
 */
router.post('/progress/:moduleSlug', async (req, res) => {
  try {
    await ensureActiveModules();
    const userId = req.session.user.id;
    const { moduleSlug } = req.params;
    const { progressPercent, completed } = req.body;

    const [modules] = await pool.execute('SELECT id FROM modules WHERE slug = ?', [moduleSlug]);
    if (modules.length === 0) {
      return res.status(404).json({ error: 'Modul tidak ditemukan.' });
    }

    const moduleId = modules[0].id;
    const completedAt = completed ? new Date() : null;

    await pool.execute(
      `INSERT INTO module_progress (user_id, module_id, progress_percent, completed, completed_at)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE progress_percent = VALUES(progress_percent), completed = VALUES(completed), completed_at = VALUES(completed_at)`,
      [userId, moduleId, progressPercent || 0, completed || false, completedAt]
    );

    await recalculateAndBackfillAllStudents(pool, userId).catch(() => {});
    return res.json({ success: true });
  } catch (err) {
    console.error('Update progress error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan progres.' });
  }
});

/**
 * POST /api/student/ctf/:ctfId — Submit CTF completion
 */
router.post('/ctf/:ctfId', async (req, res) => {
  try {
    await ensureActiveModules();
    const userId = req.session.user.id;
    const { ctfId } = req.params;
    const { score = 100, completed = true } = req.body || {};

    await pool.execute(
      `INSERT INTO ctf_submissions (user_id, ctf_id, score, completed)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE score = GREATEST(score, VALUES(score)), completed = (completed OR VALUES(completed)), submitted_at = CURRENT_TIMESTAMP`,
      [userId, String(ctfId || 'ctf-wireshark'), Number(score || 100), Boolean(completed)]
    );

    await recalculateAndBackfillAllStudents(pool, userId).catch(() => {});
    return res.json({ success: true });
  } catch (err) {
    console.error('Submit CTF error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan penyelesaian CTF.' });
  }
});

/**
 * POST /api/student/quiz/:moduleSlug — Submit quiz result
 */
router.post('/quiz/:moduleSlug', async (req, res) => {
  try {
    await ensureActiveModules();
    const userId = req.session.user.id;
    const { moduleSlug } = req.params;
    const { score, totalQuestions, correctAnswers, answersDetail } = req.body;

    const [modules] = await pool.execute('SELECT id FROM modules WHERE slug = ?', [moduleSlug]);
    if (modules.length === 0) {
      return res.status(404).json({ error: 'Modul tidak ditemukan.' });
    }

    const moduleId = modules[0].id;

    await pool.execute(
      `INSERT INTO quiz_results (user_id, module_id, score, total_questions, correct_answers, answers_detail)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, moduleId, score, totalQuestions, correctAnswers, JSON.stringify(answersDetail || {})]
    );

    if (score >= 60) {
      await pool.execute(
        `INSERT INTO module_progress (user_id, module_id, progress_percent, completed, completed_at)
         VALUES (?, ?, 100, TRUE, NOW())
         ON DUPLICATE KEY UPDATE progress_percent = 100, completed = TRUE, completed_at = NOW()`,
        [userId, moduleId]
      );
    }

    await recalculateAndBackfillAllStudents(pool, userId).catch(() => {});
    return res.json({ success: true, passed: score >= 60 });
  } catch (err) {
    console.error('Submit quiz error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan hasil kuis.' });
  }
});

/**
 * POST /api/student/laps-reasoning — Save Pertanyaan 1 (technical_answer) & Pertanyaan 2 (reasoning_text) for LAPS stage
 */
router.post('/laps-reasoning', async (req, res) => {
  try {
    await ensureActiveModules();
    const userId = req.session.user.id;
    const {
      missionSlug,
      stepNumber,
      phaseName,
      technicalAnswer,
      reasoningText,
      attempts,
      wrongAttempts,
      isCompleted
    } = req.body;

    if (!missionSlug || !stepNumber) {
      return res.status(400).json({ error: 'Data tahapan LAPS tidak lengkap.' });
    }

    await pool.execute(
      `INSERT INTO laps_reasoning_logs
         (user_id, mission_slug, step_number, phase_name, technical_answer, reasoning_text, attempts, wrong_attempts, is_completed)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         phase_name = VALUES(phase_name),
         technical_answer = COALESCE(NULLIF(VALUES(technical_answer), ''), technical_answer),
         reasoning_text = COALESCE(NULLIF(VALUES(reasoning_text), ''), reasoning_text),
         attempts = GREATEST(attempts, VALUES(attempts)),
         wrong_attempts = GREATEST(wrong_attempts, VALUES(wrong_attempts)),
         is_completed = (is_completed OR VALUES(is_completed)),
         updated_at = CURRENT_TIMESTAMP`,
      [
        userId,
        String(missionSlug),
        Number(stepNumber),
        String(phaseName || `Tahap ${stepNumber}`),
        String(technicalAnswer || ''),
        String(reasoningText || ''),
        Number(attempts || 1),
        Number(wrongAttempts || 0),
        Boolean(isCompleted)
      ]
    );

    await recalculateAndBackfillAllStudents(pool, userId).catch(() => {});
    return res.json({ success: true });
  } catch (err) {
    console.error('Save LAPS reasoning error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan jawaban dan penalaran LAPS.' });
  }
});

/**
 * POST /api/student/ctf-telemetry — Save Wireshark simulator usage (Display Filter, Follow TCP Stream, Efficiency Tier)
 */
router.post('/ctf-telemetry', async (req, res) => {
  try {
    await ensureActiveModules();
    const userId = req.session.user.id;
    const { filtersUsed = [], usedFollowTcpStream = false, efficiencyTier = '' } = req.body;

    const cleanFilters = Array.isArray(filtersUsed)
      ? [...new Set(filtersUsed.map(f => String(f || '').trim()).filter(Boolean))].slice(-20)
      : [];

    const [existingRows] = await pool.execute(
      'SELECT filters_json, used_follow_tcp_stream, efficiency_tier FROM ctf_simulator_telemetry WHERE user_id = ?',
      [userId]
    );
    const prev = existingRows[0] || {};
    let mergedFilters = cleanFilters;
    if (prev.filters_json) {
      try {
        const parsedPrev = JSON.parse(prev.filters_json);
        if (Array.isArray(parsedPrev)) {
          mergedFilters = [...new Set([...parsedPrev, ...cleanFilters])].slice(-20);
        }
      } catch (e) {}
    }

    const finalStream = Boolean(prev.used_follow_tcp_stream) || Boolean(usedFollowTcpStream);
    const finalTier = String(efficiencyTier || prev.efficiency_tier || '');

    await pool.execute(
      `INSERT INTO ctf_simulator_telemetry (user_id, filters_json, used_follow_tcp_stream, efficiency_tier)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         filters_json = VALUES(filters_json),
         used_follow_tcp_stream = VALUES(used_follow_tcp_stream),
         efficiency_tier = COALESCE(NULLIF(VALUES(efficiency_tier), ''), efficiency_tier),
         updated_at = CURRENT_TIMESTAMP`,
      [userId, JSON.stringify(mergedFilters), finalStream, finalTier]
    );

    await recalculateAndBackfillAllStudents(pool, userId).catch(() => {});
    return res.json({ success: true });
  } catch (err) {
    console.error('Save CTF telemetry error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan telemetri simulator CTF.' });
  }
});

/**
 * Handler bersama POST /api/student/active-time dan POST /api/progress/time
 */
export async function handleActiveTimePost(req, res) {
  try {
    await ensureActiveModules();
    const userId = req.session.user.id;
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch (e) {
        body = {};
      }
    }
    const {
      sessionKey,
      deltaSeconds = 0,
      lock = false,
      sectionsDone = undefined,
      drillWrongDelta = 0,
      drillSolved = false,
      sectionIndex = null,
      sectionWrongDelta = 0
    } = body || {};

    const validMap = {
      modul1: {
        secCol: 'modul1_seconds',
        lockCol: 'modul1_locked',
        secDoneCol: 'modul1_sections_done',
        wrongCol: 'modul1_drill_wrong',
        solvedCol: 'modul1_drill_solved',
        secWrongsCol: 'modul1_section_wrongs'
      },
      modul2: {
        secCol: 'modul2_seconds',
        lockCol: 'modul2_locked',
        secDoneCol: 'modul2_sections_done',
        wrongCol: 'modul2_drill_wrong',
        solvedCol: 'modul2_drill_solved',
        secWrongsCol: 'modul2_section_wrongs'
      },
      modul3: {
        secCol: 'modul3_seconds',
        lockCol: 'modul3_locked',
        secDoneCol: 'modul3_sections_done',
        wrongCol: 'modul3_drill_wrong',
        solvedCol: 'modul3_drill_solved',
        secWrongsCol: 'modul3_section_wrongs'
      },
      praktik1: { secCol: 'praktik1_seconds', lockCol: 'praktik1_locked' },
      praktik2: { secCol: 'praktik2_seconds', lockCol: 'praktik2_locked' },
      ctf: { secCol: 'ctf_seconds', lockCol: 'ctf_locked' }
    };

    const meta = validMap[String(sessionKey || '')];
    if (!meta) {
      return res.status(400).json({ error: 'Sesi durasi tidak valid.' });
    }

    const clampedDelta = Math.min(300, Math.max(0, Math.round(Number(deltaSeconds || 0))));
    const safeWrongDelta = Math.min(20, Math.max(0, Math.round(Number(drillWrongDelta || 0))));
    const parsedSecIdx = sectionIndex !== null && sectionIndex !== undefined ? Number(sectionIndex) : -1;
    const rawSecWrong = sectionWrongDelta !== undefined && sectionWrongDelta !== null
      ? Number(sectionWrongDelta)
      : (parsedSecIdx >= 0 ? safeWrongDelta : 0);
    const safeSecWrongDelta = Math.min(20, Math.max(0, Math.round(rawSecWrong || 0)));
    const shouldLock = Boolean(lock);

    await pool.execute(
      'INSERT IGNORE INTO student_session_metrics (user_id) VALUES (?)',
      [userId]
    );

    const setClauses = [
      `${meta.secCol} = CASE WHEN (${meta.lockCol} = FALSE OR (? = TRUE AND ${meta.secCol} = 0)) THEN ${meta.secCol} + ? ELSE ${meta.secCol} END`,
      `${meta.lockCol} = (${meta.lockCol} OR ?)`
    ];
    const params = [shouldLock, clampedDelta, shouldLock];

    if (meta.secDoneCol && sectionsDone !== undefined && sectionsDone !== null) {
      const clampedSec = Math.min(4, Math.max(0, Math.round(Number(sectionsDone || 0))));
      setClauses.push(`${meta.secDoneCol} = GREATEST(${meta.secDoneCol}, ?)`);
      params.push(clampedSec);
    }
    if (meta.wrongCol && safeWrongDelta > 0) {
      setClauses.push(`${meta.wrongCol} = ${meta.wrongCol} + ?`);
      params.push(safeWrongDelta);
    }
    if (meta.solvedCol && Boolean(drillSolved)) {
      setClauses.push(`${meta.solvedCol} = TRUE`);
    }
    if (meta.secWrongsCol && Number.isInteger(parsedSecIdx) && parsedSecIdx >= 0 && parsedSecIdx <= 3 && safeSecWrongDelta > 0) {
      const [existingRows] = await pool.execute(
        `SELECT ${meta.secWrongsCol} AS raw_wrongs FROM student_session_metrics WHERE user_id = ?`,
        [userId]
      );
      const currentMap = parseSectionWrongsMap(existingRows[0]?.raw_wrongs);
      currentMap[parsedSecIdx] = Number(currentMap[parsedSecIdx] || 0) + safeSecWrongDelta;
      setClauses.push(`${meta.secWrongsCol} = ?`);
      params.push(JSON.stringify(currentMap));
    }

    params.push(userId);
    await pool.execute(
      `UPDATE student_session_metrics SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?`,
      params
    );

    const [updatedMetricRows] = await pool.execute(
      'SELECT * FROM student_session_metrics WHERE user_id = ?',
      [userId]
    );
    const recalculated = await recalculateAndBackfillAllStudents(pool, userId).catch(() => []);
    const scoreBreakdown = recalculated[0]?.scoreData || null;
    return res.json({
      success: true,
      sessionMetrics: updatedMetricRows[0] || null,
      totalXp: scoreBreakdown ? scoreBreakdown.totalXp : null,
      scoreBreakdown
    });
  } catch (err) {
    console.error('Active time sync error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan durasi aktif.' });
  }
}

router.post('/active-time', handleActiveTimePost);

/**
 * GET /api/student/leaderboard — Diblokir untuk role siswa (khusus Guru/Admin)
 */
router.get('/leaderboard', async (req, res) => {
  return res.status(403).json({
    success: false,
    error: 'Papan peringkat kelas hanya tersedia pada Portal Admin.'
  });
});

/**
 * POST /api/student/cheat-event — Catat log anti-cheating (pindah tab, blur, paste blocked)
 */
router.post('/cheat-event', async (req, res) => {
  try {
    await ensureActiveModules();
    const userId = req.session.user.id;
    const { eventType = 'tab_switch', pageContext = '/', details = '', tabSwitchCount = 1 } = req.body;

    await pool.execute(
      `INSERT INTO cheat_events (user_id, event_type, page_context, details, tab_switch_count)
       VALUES (?, ?, ?, ?, ?)`,
      [
        userId,
        String(eventType || 'tab_switch').slice(0, 50),
        String(pageContext || '/').slice(0, 120),
        String(details || '').slice(0, 255),
        Number(tabSwitchCount || 1)
      ]
    );

    return res.json({ success: true });
  } catch (err) {
    console.error('Save cheat event error:', err);
    return res.status(500).json({ error: 'Gagal mencatat log pengawasan.' });
  }
});

/**
 * POST /api/student/onboarding/complete — Tandai onboarding_completed = 1 di MySQL
 */
router.post('/onboarding/complete', async (req, res) => {
  try {
    await ensureActiveModules();
    const userId = req.session.user.id;
    await pool.execute(
      'UPDATE users SET onboarding_completed = 1 WHERE id = ?',
      [userId]
    );
    req.session.user.onboarding_completed = 1;
    req.session.user.onboardingCompleted = true;
    return res.json({
      success: true,
      onboarding_completed: 1,
      onboardingCompleted: true,
      user: req.session.user
    });
  } catch (err) {
    console.error('Complete onboarding error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan status panduan awal.' });
  }
});

export default router;
