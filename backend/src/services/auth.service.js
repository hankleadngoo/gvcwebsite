// src/services/auth.service.js
// ============================================================
// Xử lý logic nghiệp vụ xác thực: hash password, sinh JWT
// ============================================================

const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');

const JWT_SECRET     = process.env.JWT_SECRET     || 'changeme_in_production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Hash password với bcrypt (salt rounds = 12)
 * @param {string} plain - Mật khẩu thuần văn bản
 * @returns {Promise<string>} Hashed password
 */
const hashPassword = (plain) => bcrypt.hash(plain, 12);

/**
 * So sánh password nhập vào với hash trong DB
 * @param {string} plain  - Mật khẩu thuần
 * @param {string} hashed - Hash trong DB
 * @returns {Promise<boolean>}
 */
const comparePassword = (plain, hashed) => bcrypt.compare(plain, hashed);

/**
 * Tạo JWT token chứa { id, email, role }
 * @param {{ id: string, email: string, role: string }} payload
 * @returns {string} JWT token
 */
const signToken = (payload) =>
  jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

/**
 * Verify JWT token
 * @param {string} token
 * @returns {{ id, email, role, iat, exp }}
 */
const verifyToken = (token) => jwt.verify(token, JWT_SECRET);

module.exports = { hashPassword, comparePassword, signToken, verifyToken };
