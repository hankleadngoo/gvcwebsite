// src/routes/admin.routes.js
// ============================================================
// Định nghĩa các route dành riêng cho Admin.
// Prefix: /api/admin
//
// Trong thực tế, các route này cần middleware xác thực Admin
// (JWT + role check). Đã chuẩn bị sẵn placeholder comment.
// ============================================================

const express = require('express');
const router = express.Router();

const {
  getPendingOrders,
  verifyOrder,
  getOrderDetail,
} = require('../controllers/admin.controller');

// --- [Middleware Auth Placeholder] ---
// Khi có hệ thống auth (Bước 4), uncomment dòng sau:
// const { protect, adminOnly } = require('../middlewares/auth.middleware');
// router.use(protect, adminOnly); // Áp dụng cho tất cả route bên dưới

// GET /api/admin/orders/pending
// → Danh sách đơn đang chờ duyệt (kèm URL ảnh biên lai)
router.get('/orders/pending', getPendingOrders);

// GET /api/admin/orders/:order_id
// → Chi tiết 1 đơn hàng cụ thể
router.get('/orders/:order_id', getOrderDetail);

// POST /api/admin/orders/:order_id/verify
// → Duyệt hoặc từ chối đơn hàng
//   Body: { action: "APPROVE" | "REJECT", rejection_reason?: string, admin_id: string }
router.post('/orders/:order_id/verify', verifyOrder);

module.exports = router;
