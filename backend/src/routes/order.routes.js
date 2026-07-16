// src/routes/order.routes.js
// ============================================================
// Định nghĩa các route cho luồng đặt vé của khách hàng.
// ============================================================

const express = require('express');
const router = express.Router();

const { createOrder, uploadBill } = require('../controllers/order.controller');
const upload = require('../middlewares/upload.middleware');

// POST /api/orders
// → Tạo đơn hàng mới
router.post('/', createOrder);

// POST /api/orders/:order_id/upload-bill
// → Upload ảnh biên lai chuyển khoản
//   upload.single('bill_image'): Multer xử lý 1 file với field name "bill_image"
router.post('/:order_id/upload-bill', upload.single('bill_image'), uploadBill);

module.exports = router;
