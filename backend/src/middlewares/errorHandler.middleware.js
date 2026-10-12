// src/middlewares/errorHandler.middleware.js
// ============================================================
// Global Error Handler — đặt ở cuối cùng trong Express app.
// Bắt mọi lỗi được `next(err)` chuyển đến.
// ============================================================

const { errorResponse } = require('../utils/apiResponse');

/**
 * Express error-handling middleware (4 tham số: err, req, res, next)
 */
const errorHandler = (err, req, res, next) => {
  console.error('🔴 [Error]', err.stack || err.message);

  // Lỗi từ Multer (file quá lớn, sai loại)
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return errorResponse(res, 'File quá lớn. Tối đa 10MB.', 400);
    }
    return errorResponse(res, err.message, 400);
  }

  // Lỗi custom từ fileFilter
  if (err.message && err.message.includes('Chỉ chấp nhận file')) {
    return errorResponse(res, err.message, 400);
  }

  // Lỗi PostgreSQL (foreign key, duplicate, v.v.)
  if (err.code === '23505') {
    return errorResponse(res, 'Dữ liệu đã tồn tại (duplicate key)', 409);
  }
  if (err.code === '23503') {
    return errorResponse(res, 'Dữ liệu liên kết không tồn tại', 400);
  }

  // Lỗi mặc định
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Lỗi server nội bộ';
  return errorResponse(res, message, statusCode);
};

module.exports = errorHandler;
