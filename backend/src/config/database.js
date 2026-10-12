// src/config/database.js
// ============================================================
// Cấu hình kết nối PostgreSQL dùng thư viện `pg` (node-postgres).
// Pool connection giúp tái sử dụng kết nối, tránh mở/đóng liên tục.
// ============================================================

const { Pool } = require('pg');
require('dotenv').config();

const poolConfig = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host:     process.env.DB_HOST     || 'localhost',
      port:     parseInt(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME     || 'vticket_db',
      user:     process.env.DB_USER     || 'postgres',
      password: process.env.DB_PASSWORD || '',
    };

const pool = new Pool({
  ...poolConfig,
  // Số kết nối tối đa trong pool
  max: 10,
  // Thời gian chờ nếu không có kết nối khả dụng (ms)
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Kiểm tra kết nối khi khởi động
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ [DB] Lỗi kết nối PostgreSQL:', err.message);
  } else {
    console.log('✅ [DB] Kết nối PostgreSQL thành công!');
    release();
  }
});

/**
 * Helper function để chạy query với auto-release connection.
 * @param {string} text  - SQL query string
 * @param {Array}  params - Parameterized values [$1, $2, ...]
 */
const query = (text, params) => pool.query(text, params);

module.exports = { pool, query };
