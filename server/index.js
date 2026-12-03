/**
 * Express Server — IDS Learning Lab Backend
 * Entry point for the API server.
 */

import express from 'express';
import session from 'express-session';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import studentRoutes, {
  buildLeaderboardFromDb,
  handleActiveTimePost,
  recalculateAndBackfillAllStudents
} from './routes/student.js';
import adminRoutes from './routes/admin.js';
import { requireRole } from './middleware/auth.js';
import { initializeDatabaseAndSeed } from './utils/dbInit.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || process.env.SERVER_PORT || 3001;
const isProduction = process.env.NODE_ENV === 'production';

// Trust reverse proxy (HTTPS termination di platform cloud seperti Railway/Render/Nginx)
app.set('trust proxy', 1);

// Middleware
app.use(express.json());
app.use(express.text({ type: 'text/plain' }));
app.use(cors({
  origin: process.env.CLIENT_URL || (isProduction ? true : 'http://localhost:3000'),
  credentials: true
}));

app.use(session({
  secret: process.env.SESSION_SECRET || 'ids-learning-lab-secret-key-2026',
  resave: false,
  saveUninitialized: false,
  proxy: isProduction,
  cookie: {
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction
  }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);
app.post('/api/progress/time', requireRole('siswa'), handleActiveTimePost);

// Admin-only Leaderboard Endpoint (/api/leaderboard)
app.get('/api/leaderboard', async (req, res) => {
  if (!req.session?.user || req.session.user.role !== 'admin') {
    return res.status(403).json({ error: 'Akses papan peringkat hanya tersedia untuk Administrator.' });
  }
  try {
    const entries = await buildLeaderboardFromDb();
    res.json({
      success: true,
      cohort: 'SMK X TJKT 2 • SMK Negeri 4 Kota Bandung',
      leaderboard: entries
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memuat papan peringkat.' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static frontend build (dist) + SPA fallback untuk rute selain /api/*
const distDir = path.resolve(__dirname, '..', 'dist');
const distIndexHtml = path.join(distDir, 'index.html');

app.use(express.static(distDir));
app.get('*', (req, res, next) => {
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    return next();
  }
  if (fs.existsSync(distIndexHtml)) {
    return res.sendFile(distIndexHtml);
  }
  return res.status(404).json({ error: 'Build frontend (dist/index.html) belum tersedia. Jalankan npm run build.' });
});

// Start server & run automatic schema/seed bootstrap + XP backfill safely
initializeDatabaseAndSeed()
  .then(() => recalculateAndBackfillAllStudents())
  .then((list) => {
    console.log(`[TCP/IP Learning Lab] Rekalkulasi & sinkronisasi skor XP dinamis selesai untuk ${list.length} siswa.`);
  })
  .catch((err) => {
    console.error('[TCP/IP Learning Lab] Peringatan inisialisasi database:', err?.message || err);
  });

app.listen(PORT, () => {
  console.log(`[IDS Learning Lab] Server berjalan di http://localhost:${PORT}`);
});

export default app;
