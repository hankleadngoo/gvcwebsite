// src/controllers/auth.controller.js
// ============================================================
// Controller xử lý Đăng nhập/Đăng ký người dùng qua Email & SĐT
//
// Routes:
//   POST /api/auth/register → register
//   POST /api/auth/login    → login
//   GET  /api/auth/me       → getMe (protected)
// ============================================================

const { query } = require('../config/database');
const { signToken } = require('../services/auth.service');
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
    const { full_name, email, phone } = req.body;

    // --- Validate input ---
    const errors = [];
    if (!full_name || full_name.trim().length < 2) errors.push('Họ tên tối thiểu 2 ký tự');
    if (!email || !isValidEmail(email))             errors.push('Email không hợp lệ');
    if (!phone || !/^(0|\+84)[0-9]{8,9}$/.test(phone)) errors.push('Số điện thoại không hợp lệ');

    if (errors.length > 0) {
      return errorResponse(res, 'Dữ liệu không hợp lệ', 400, errors);
    }

    // --- Kiểm tra email đã tồn tại ---
    const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length > 0) {
      return errorResponse(res, 'Email này đã được sử dụng', 409);
    }

    // --- Tạo user mới (không dùng password) ---
    const result = await query(
      `INSERT INTO users (full_name, email, password_hash, phone, role)
       VALUES ($1, $2, 'NO_PASSWORD', $3, 'customer')
       RETURNING id, full_name, email, phone, role, created_at`,
      [full_name.trim(), email.toLowerCase(), phone]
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
    const { email, phone } = req.body;

    // --- Validate input ---
    if (!email || !phone) {
      return errorResponse(res, 'Vui lòng nhập email và số điện thoại', 400);
    }

    // --- Tìm user trong DB ---
    const result = await query(
      `SELECT id, full_name, email, phone, role, is_active
       FROM users WHERE email = $1`,
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      // Tự động đăng ký nếu email chưa tồn tại
      const newResult = await query(
        `INSERT INTO users (full_name, email, password_hash, phone, role)
         VALUES ($1, $2, 'NO_PASSWORD', $3, 'customer')
         RETURNING id, full_name, email, phone, role, created_at`,
        [email.split('@')[0], email.toLowerCase(), phone]
      );
      
      const newUser = newResult.rows[0];
      const token = signToken({
        id:    newUser.id,
        email: newUser.email,
        role:  newUser.role,
      });

      console.log(`✅ [Auth] Auto Đăng ký & Đăng nhập: ${newUser.email}`);
      return successResponse(res, {
        token,
        user: {
          id:        newUser.id,
          full_name: newUser.full_name,
          email:     newUser.email,
          phone:     newUser.phone,
          role:      newUser.role,
        },
      }, 'Đăng nhập thành công');
    }

    const user = result.rows[0];

    // --- Kiểm tra tài khoản bị vô hiệu hoá ---
    if (!user.is_active) {
      return errorResponse(res, 'Tài khoản của bạn đã bị vô hiệu hoá. Vui lòng liên hệ hỗ trợ.', 403);
    }

    // --- Kiểm tra số điện thoại (đóng vai trò như password) ---
    if (user.phone !== phone) {
      return errorResponse(res, 'Email hoặc số điện thoại không khớp', 401);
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
    }, 'Đăng nhập thành công');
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

