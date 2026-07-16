// src/controllers/auth.controller.js
// ============================================================
// Controller xử lý Đăng ký & Đăng nhập người dùng.
//
// Routes:
//   POST /api/auth/register → register
//   POST /api/auth/login    → login
//   GET  /api/auth/me       → getMe (protected)
// ============================================================

const { query } = require('../config/database');
const { hashPassword, comparePassword, signToken } = require('../services/auth.service');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// ============================================================
// Validate email format
// ============================================================
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// ============================================================
// [1] ĐĂNG KÝ TÀI KHOẢN MỚI
// POST /api/auth/register
// ============================================================
const register = async (req, res, next) => {
  try {
    const { full_name, email, password, phone } = req.body;

    // --- Validate input ---
    const errors = [];
    if (!full_name || full_name.trim().length < 2) errors.push('Họ tên tối thiểu 2 ký tự');
    if (!email || !isValidEmail(email))             errors.push('Email không hợp lệ');
    if (!password || password.length < 8)           errors.push('Mật khẩu tối thiểu 8 ký tự');
    if (phone && !/^(0|\+84)[0-9]{8,9}$/.test(phone)) errors.push('Số điện thoại không hợp lệ');

    if (errors.length > 0) {
      return errorResponse(res, 'Dữ liệu không hợp lệ', 400, errors);
    }

    // --- Kiểm tra email đã tồn tại ---
    const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length > 0) {
      return errorResponse(res, 'Email này đã được sử dụng', 409);
    }

    // --- Hash password ---
    const hashedPassword = await hashPassword(password);

    // --- Tạo user mới ---
    const result = await query(
      `INSERT INTO users (full_name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, 'customer')
       RETURNING id, full_name, email, phone, role, created_at`,
      [full_name.trim(), email.toLowerCase(), hashedPassword, phone || null]
    );

    const newUser = result.rows[0];

    // --- Sinh JWT ---
    const token = signToken({
      id:    newUser.id,
      email: newUser.email,
      role:  newUser.role,
    });

    console.log(`✅ [Auth] Đăng ký thành công: ${newUser.email}`);

    return successResponse(
      res,
      {
        token,
        user: {
          id:        newUser.id,
          full_name: newUser.full_name,
          email:     newUser.email,
          phone:     newUser.phone,
          role:      newUser.role,
        },
      },
      'Đăng ký thành công',
      201
    );
  } catch (err) {
    console.error('❌ [Auth] Lỗi đăng ký:', err);
    next(err);
  }
};

// ============================================================
// [2] ĐĂNG NHẬP
// POST /api/auth/login
// ============================================================
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // --- Validate input ---
    if (!email || !password) {
      return errorResponse(res, 'Vui lòng nhập email và mật khẩu', 400);
    }

    // --- Tìm user trong DB ---
    const result = await query(
      `SELECT id, full_name, email, phone, password_hash, role, is_active
       FROM users WHERE email = $1`,
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      // Dùng thông báo chung để tránh lộ thông tin
      return errorResponse(res, 'Email hoặc mật khẩu không đúng', 401);
    }

    const user = result.rows[0];

    // --- Kiểm tra tài khoản bị vô hiệu hoá ---
    if (!user.is_active) {
      return errorResponse(res, 'Tài khoản của bạn đã bị vô hiệu hoá. Vui lòng liên hệ hỗ trợ.', 403);
    }

    // --- So sánh password ---
    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      return errorResponse(res, 'Email hoặc mật khẩu không đúng', 401);
    }

    // --- Sinh JWT ---
    const token = signToken({
      id:    user.id,
      email: user.email,
      role:  user.role,
    });

    console.log(`✅ [Auth] Đăng nhập: ${user.email} [${user.role}]`);

    return successResponse(res, {
      token,
      user: {
        id:        user.id,
        full_name: user.full_name,
        email:     user.email,
        phone:     user.phone,
        role:      user.role,
      },
    });
  } catch (err) {
    console.error('❌ [Auth] Lỗi đăng nhập:', err);
    next(err);
  }
};

// ============================================================
// [3] LẤY THÔNG TIN BẢN THÂN (Profile)
// GET /api/auth/me  → cần token
// ============================================================
const getMe = async (req, res, next) => {
  try {
    // req.user được inject bởi middleware `protect`
    const result = await query(
      `SELECT id, full_name, email, phone, role, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return errorResponse(res, 'Không tìm thấy người dùng', 404);
    }

    return successResponse(res, result.rows[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe };
