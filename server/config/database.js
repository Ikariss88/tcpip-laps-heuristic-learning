/**
 * Database Configuration — MySQL Connection Pool
 * Uses mysql2/promise for async/await support with prepared statements.
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

function resolveDbConfig() {
  const rawUri = process.env.DATABASE_URL || process.env.MYSQL_URL || '';
  const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';
  const ssl = useSsl
    ? { rejectUnauthorized: String(process.env.DB_SSL_REJECT_UNAUTHORIZED || '').toLowerCase() === 'true' }
    : undefined;

  if (rawUri) {
    const parsed = new URL(rawUri);
    return {
      host: parsed.hostname,
      port: parseInt(parsed.port || '3306', 10),
      user: decodeURIComponent(parsed.username || 'root'),
      password: decodeURIComponent(parsed.password || ''),
      database: parsed.pathname.replace(/^\//, '') || 'ids_learning_lab',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: 'utf8mb4',
      ...(ssl ? { ssl } : {})
    };
  }

  return {
    host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
    port: parseInt(process.env.DB_PORT || process.env.MYSQLPORT || '3306', 10),
    user: process.env.DB_USER || process.env.MYSQLUSER || 'root',
    password: process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD ?? '',
    database: process.env.DB_NAME || process.env.MYSQLDATABASE || 'ids_learning_lab',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    ...(ssl ? { ssl } : {})
  };
}

const pool = mysql.createPool(resolveDbConfig());

export default pool;
