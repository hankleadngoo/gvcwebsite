// src/utils/orderCode.js
// ============================================================
// Sinh mã đơn hàng thân thiện: TICKET-XXXXXX
// Dùng nanoid để tạo chuỗi ngẫu nhiên 6 ký tự (uppercase).
// ============================================================

const { nanoid } = require('nanoid');

/**
 * Tạo Order Code theo định dạng TICKET-XXXXXX
 * Ví dụ: TICKET-A3K9P2
 * @returns {string}
 */
const generateOrderCode = () => {
  // customAlphabet đảm bảo chỉ dùng ký tự uppercase + số, dễ đọc
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // bỏ 0/O, 1/I dễ nhầm
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `TICKET-${code}`;
};

module.exports = { generateOrderCode };
