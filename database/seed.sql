-- ============================================================
-- TCP/IP & IP Learning Lab — Seed Data (Kelas X)
-- ============================================================

USE cybersecurity_db;

INSERT INTO users (username, password_hash, role, display_name)
VALUES ('admin', '$2b$10$placeholder_will_be_set_by_seed_script', 'admin', 'Administrator')
ON DUPLICATE KEY UPDATE display_name = 'Administrator';

INSERT INTO modules (slug, title, sort_order, category) VALUES
('modul-1', 'Prinsip Dasar TCP/IP', 1, 'networking'),
('modul-2', 'Internet Protocol (IP)', 2, 'networking')
ON DUPLICATE KEY UPDATE title = VALUES(title), sort_order = VALUES(sort_order);
