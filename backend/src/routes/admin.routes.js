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

// GET /api/admin/migrate-combos
// TEMPORARY: Chạy migration để chuyển vé sang combo
router.get('/migrate-combos', async (req, res) => {
    try {
        const { pool } = require('../config/database');
        
        await pool.query('DELETE FROM order_items');
        await pool.query('DELETE FROM orders');
        await pool.query('DELETE FROM ticket_types');
        
        const eventRes = await pool.query('SELECT id FROM events LIMIT 1');
        if (eventRes.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'No events found' });
        }
        const eventId = eventRes.rows[0].id;
        
        // Update the event date to correct Vietnam time
        await pool.query(`UPDATE events SET event_date = '2026-09-30 18:30:00+07' WHERE id = $1`, [eventId]);
        
        await pool.query(`
            INSERT INTO ticket_types (id, event_id, name, description, price, total_quantity, max_per_order)
            VALUES 
                ('tt-combo1', $1, 'Silver Mirage', 'Móc khoá + Quạt + Sổ tay (Late Owl)', 99000, 500, 10),
                ('tt-combo2', $1, 'Golden Persona', 'Móc khoá + Quạt + Khăn Bandana + Sổ tay (Late Owl)', 149000, 300, 10)
        `, [eventId]);
        
        res.json({ success: true, message: 'Migration success! New combos created.' });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Migration error: ' + e.message, error: e.toString() });
    }
});

// GET /api/admin/update-late-owl
// Safe update for prices without deleting existing orders
router.get('/update-late-owl', async (req, res) => {
    try {
        const { pool } = require('../config/database');
        
        await pool.query(`
            UPDATE ticket_types 
            SET price = 99000, description = 'Móc khoá + Quạt + Sổ tay (Late Owl)' 
            WHERE id = 'tt-combo1'
        `);
        
        await pool.query(`
            UPDATE ticket_types 
            SET price = 149000, description = 'Móc khoá + Quạt + Khăn Bandana + Sổ tay (Late Owl)' 
            WHERE id = 'tt-combo2'
        `);
        
        res.json({ success: true, message: 'Updated to Late Owl successfully! Prices are now 99k and 149k.' });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Update error: ' + e.message, error: e.toString() });
    }
});

module.exports = router;
