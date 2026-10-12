// src/utils/apiResponse.js
// ============================================================
// Chuẩn hoá format response trả về cho mọi API.
// Giúp Frontend dễ xử lý vì luôn có cùng cấu trúc JSON.
// ============================================================

/**
 * Response thành công
 * @param {object} res   - Express response object
 * @param {*}      data  - Dữ liệu trả về
 * @param {string} message
 * @param {number} statusCode - HTTP status (default 200)
 */
const successResponse = (res, data, message = 'Thành công', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Response lỗi
 * @param {object} res
 * @param {string} message   - Thông báo lỗi cho user
 * @param {number} statusCode
 * @param {*}      errors    - Chi tiết lỗi (optional, dùng cho validate)
 */
const errorResponse = (res, message = 'Đã có lỗi xảy ra', statusCode = 500, errors = null) => {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(statusCode).json(body);
};

module.exports = { successResponse, errorResponse };
