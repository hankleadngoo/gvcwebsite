// src/middlewares/auth.middleware.js
// ============================================================
// Middleware xác thực JWT cho các route cần đăng nhập.
//
// Dùng:  router.get('/protected', protect, handler)
// Admin: router.post('/admin/...', protect, adminOnly, handler)
// ============================================================

const { verifyToken } = require('../services/auth.service');
const { errorResponse } = require('../utils/apiResponse');

/**
 * Middleware: Xác thực JWT token từ header Authorization.
 * Nếu hợp lệ → gắn req.user = { id, email, role }
 * Nếu không  → trả 401 Unauthorized
 */
const protect = (req, res, next) => {
  try {
    // Lấy token từ header: "Bearer <token>"
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'Bạn chưa đăng nhập. Vui lòng đăng nhập để tiếp tục.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token); // throws nếu token hết hạn hoặc sai

    // Gắn thông tin user vào request để controller dùng
    req.user = {
      id:    decoded.id,
      email: decoded.email,
      role:  decoded.role,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return errorResponse(res, 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
    }
    return errorResponse(res, 'Token không hợp lệ.', 401);
  }
};

/**
 * Middleware: Chỉ cho phép user có role = 'admin'.
 * Phải dùng SAU middleware `protect`.
 */
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return errorResponse(res, 'Bạn không có quyền thực hiện hành động này.', 403);
  }
  next();
};

module.exports = { protect, adminOnly };
