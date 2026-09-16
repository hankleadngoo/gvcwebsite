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

// GET /api/admin/test-email
router.get('/test-email', async (req, res) => {
    try {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
            host: (process.env.SMTP_HOST || 'smtp.ethereal.email').trim(),
            port: parseInt(process.env.SMTP_PORT) || 587,
            secure: String(process.env.SMTP_SECURE).trim().toLowerCase() === 'true',
            auth: {
                user: (process.env.SMTP_USER || 'p2xq5pbjnrq2dly7@ethereal.email').trim(),
                pass: (process.env.SMTP_PASS || 'QNmb1ydcdHHvmeABCx').trim()
            }
        });
        
        const info = await transporter.sendMail({
            from: '"Test GVC" <no-reply@gvc.com>',
            to: (process.env.SMTP_USER).trim(),
            subject: 'Test Email từ Render',
            text: 'Nếu bạn nhận được email này, SMTP trên Render đã hoạt động tốt!'
        });
        res.json({ success: true, message: 'Đã gửi thành công!', messageId: info.messageId });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Lỗi gửi mail: ' + e.message, error: e.toString() });
    }
});

module.exports = router;
