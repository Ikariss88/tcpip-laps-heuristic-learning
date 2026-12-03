/**
 * Auth Routes — Login/Logout for Siswa and Admin
 *
 * POST /api/auth/siswa    — Siswa login (hanya Nama Lengkap, otomatis Kelas X)
 * POST /api/auth/admin    — Admin login (username + password, bcrypt)
 * POST /api/auth/logout   — Destroy session
 * GET  /api/auth/me       — Get current session info
 */

import { Router } from 'express';
import bcrypt from 'bcrypt';
import pool from '../config/database.js';

const router = Router();

let userColumnsChecked = false;
async function ensureUserColumns() {
  if (userColumnsChecked) return;
  const [roleCols] = await pool.execute("SHOW COLUMNS FROM users LIKE 'role'");
  if (roleCols.length > 0 && !String(roleCols[0].Type || '').includes('audit')) {
    await pool.execute("ALTER TABLE users MODIFY COLUMN role ENUM('siswa', 'admin', 'audit') NOT NULL DEFAULT 'siswa'");
  }
  await pool.execute(
    "UPDATE users SET role = 'audit' WHERE role = 'siswa' AND (LOWER(username) IN ('tzuii', 'siswa_tzuii') OR LOWER(display_name) IN ('tzuii', '/tzuii'))"
  );
  const [cols] = await pool.execute("SHOW COLUMNS FROM users LIKE 'onboarding_completed'");
  if (cols.length === 0) {
    await pool.execute('ALTER TABLE users ADD COLUMN onboarding_completed TINYINT(1) NOT NULL DEFAULT 0');
  }
  const [xpCols] = await pool.execute("SHOW COLUMNS FROM users LIKE 'total_xp'");
  if (xpCols.length === 0) {
    await pool.execute('ALTER TABLE users ADD COLUMN total_xp INT UNSIGNED NOT NULL DEFAULT 0');
  }
  userColumnsChecked = true;
}

function isDbUnavailableError(err) {
  const code = String(err?.code || '');
  return [
    'ECONNREFUSED',
    'ENOTFOUND',
    'ETIMEDOUT',
    'PROTOCOL_CONNECTION_LOST',
    'ER_BAD_DB_ERROR',
    'ER_NO_SUCH_TABLE',
    'ER_ACCESS_DENIED_ERROR'
  ].includes(code);
}

function toTitleCase(str) {
  return String(str || '')
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}


/**
 * Siswa Login — hanya memasukkan nama, otomatis tercatat Kelas X
 */
router.post('/siswa', async (req, res) => {
  try {
    const { nama } = req.body;
    const rawNama = nama ? String(nama).trim().replace(/\s+/g, ' ') : '';
    const alphabetCount = (rawNama.match(/[a-zA-Z]/g) || []).length;

    if (!rawNama || alphabetCount < 3) {
      return res.status(400).json({ error: 'Nama siswa harus mengandung minimal 3 huruf alfabet.' });
    }

    const cleanNama = toTitleCase(rawNama);

    const cleanKelas = 'Kelas X';
    const slugName = cleanNama
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 42);
    const username = `siswa_${slugName || Date.now()}`;

    await ensureUserColumns();

    const isAuditAccount =
      username === 'siswa_tzuii' ||
      slugName === 'tzuii' ||
      cleanNama.toLowerCase() === 'tzuii';
    const targetRole = isAuditAccount ? 'audit' : 'siswa';

    // Check if user exists in MySQL (Single Source of Truth)
    const [rows] = await pool.execute(
      'SELECT id, username, role, display_name, kelas, total_xp, onboarding_completed FROM users WHERE username = ?',
      [username]
    );

    let user;
    let isNewAccount = false;

    if (rows.length > 0) {
      user = rows[0];
      const resolvedRole = isAuditAccount ? 'audit' : (user.role === 'audit' ? 'audit' : 'siswa');
      await pool.execute(
        'UPDATE users SET display_name = ?, kelas = ?, role = ?, last_login = NOW() WHERE id = ?',
        [cleanNama, cleanKelas, resolvedRole, user.id]
      );
      user.display_name = cleanNama;
      user.kelas = cleanKelas;
      user.role = resolvedRole;
    } else {
      isNewAccount = true;
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        const [result] = await conn.execute(
          'INSERT INTO users (username, role, display_name, kelas, nomor_absen, total_xp, onboarding_completed, last_login) VALUES (?, ?, ?, ?, NULL, 0, 0, NOW())',
          [username, targetRole, cleanNama, cleanKelas]
        );
        const newUserId = result.insertId;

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
          await conn.execute(`DELETE FROM ${table} WHERE user_id = ?`, [newUserId]).catch(() => {});
        }
        await conn.execute(
          'INSERT INTO student_session_metrics (user_id) VALUES (?)',
          [newUserId]
        ).catch(() => {});

        await conn.commit();
        user = {
          id: newUserId,
          username,
          role: targetRole,
          display_name: cleanNama,
          kelas: cleanKelas,
          total_xp: 0,
          onboarding_completed: 0
        };
      } catch (txErr) {
        await conn.rollback().catch(() => {});
        throw txErr;
      } finally {
        conn.release();
      }
    }

    const onboardingDone = Number(user.onboarding_completed || 0) === 1;

    req.session.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      displayName: user.display_name,
      display_name: user.display_name,
      nama: user.display_name,
      kelas: cleanKelas,
      total_xp: Number(user.total_xp || 0),
      onboarding_completed: onboardingDone ? 1 : 0,
      onboardingCompleted: onboardingDone,
      isNewAccount
    };

    return res.json({
      success: true,
      isNewAccount,
      user: req.session.user
    });
  } catch (err) {
    console.error('Siswa login error:', err);
    if (isDbUnavailableError(err)) {
      return res.status(503).json({
        success: false,
        offline: true,
        error: 'Database MySQL belum aktif. Mengalihkan ke mode lokal.'
      });
    }
    return res.status(500).json({ error: 'Terjadi kesalahan server.' });
  }
});

/**
 * Admin Login — username + password (bcrypt)
 */
router.post('/admin', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username dan password wajib diisi.' });
    }

    const [rows] = await pool.execute(
      'SELECT id, username, password_hash, role, display_name FROM users WHERE username = ? AND role = ?',
      [username.trim(), 'admin']
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Username atau password salah.' });
    }

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({ error: 'Username atau password salah.' });
    }

    await pool.execute('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

    req.session.user = {
      id: user.id,
      username: user.username,
      role: 'admin',
      displayName: user.display_name
    };

    return res.json({ success: true, user: req.session.user });
  } catch (err) {
    console.error('Admin login error:', err);
    if (isDbUnavailableError(err)) {
      return res.status(503).json({
        success: false,
        offline: true,
        error: 'Database MySQL belum aktif. Mengalihkan ke mode lokal.'
      });
    }
    return res.status(500).json({ error: 'Terjadi kesalahan server.' });
  }
});

/**
 * Logout
 */
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Gagal keluar.' });
    }
    res.clearCookie('connect.sid');
    return res.json({ success: true });
  });
});

/**
 * Get current session
 */
router.get('/me', async (req, res) => {
  if (!req.session || !req.session.user) {
    return res.json({ authenticated: false, user: null });
  }
  if (['siswa', 'audit'].includes(req.session.user.role) && req.session.user.id) {
    try {
      await ensureUserColumns();
      const [rows] = await pool.execute(
        'SELECT id, role, total_xp, onboarding_completed FROM users WHERE id = ?',
        [req.session.user.id]
      );
      if (rows.length === 0) {
        // Akun telah dihapus dari MySQL oleh Admin -> hancurkan sesi lama segera
        req.session.destroy(() => {});
        res.clearCookie('connect.sid');
        return res.json({ authenticated: false, user: null, accountDeleted: true });
      }
      const done = Number(rows[0].onboarding_completed || 0) === 1;
      req.session.user.role = rows[0].role || req.session.user.role;
      req.session.user.total_xp = Number(rows[0].total_xp || 0);
      req.session.user.onboarding_completed = done ? 1 : 0;
      req.session.user.onboardingCompleted = done;
      req.session.user.isNewAccount = false;
    } catch (err) {
      // Fall back gracefully to existing session payload if DB check fails
    }
  }
  return res.json({ authenticated: true, user: req.session.user });
});

export default router;
