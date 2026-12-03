/**
 * Authentication & Role Guard Middleware
 * - requireAuth: Verifies active session
 * - requireRole: Checks user role (siswa/admin) & ensures deleted student accounts are rejected
 */

import pool from '../config/database.js';

export function requireAuth(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ error: 'Sesi tidak ditemukan. Silakan masuk kembali.' });
  }
  next();
}

export function requireRole(role) {
  return async (req, res, next) => {
    if (!req.session || !req.session.user) {
      return res.status(401).json({ error: 'Sesi tidak ditemukan.' });
    }
    const allowedRoles = role === 'siswa' ? ['siswa', 'audit'] : [role];
    if (!allowedRoles.includes(req.session.user.role)) {
      return res.status(403).json({ error: 'Akses ditolak. Anda tidak memiliki izin untuk halaman ini.' });
    }
    if (role === 'siswa' && req.session.user.id) {
      try {
        const [rows] = await pool.execute(
          "SELECT id, role FROM users WHERE id = ? AND role IN ('siswa', 'audit') LIMIT 1",
          [req.session.user.id]
        );
        if (rows.length === 0) {
          req.session.destroy(() => {});
          res.clearCookie('connect.sid');
          return res.status(401).json({
            accountDeleted: true,
            error: 'Akun siswa tidak ditemukan atau telah dihapus.'
          });
        }
        req.session.user.role = rows[0].role;
      } catch (err) {
        // Biarkan handler route menangani error DB bila koneksi sedang bermasalah
      }
    }
    next();
  };
}
