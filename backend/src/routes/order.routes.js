const express = require('express');
const router = express.Router();

const { createOrder, uploadBill, getOrderByCode } = require('../controllers/order.controller');
const upload = require('../middlewares/upload.middleware');

// GET /api/orders/:order_code
router.get('/:order_code', getOrderByCode);

// POST /api/orders
// → Tạo đơn hàng mới
router.post('/', createOrder);

// POST /api/orders/:order_id/upload-bill
// → Upload ảnh biên lai chuyển khoản
//   upload.single('bill_image'): Multer xử lý 1 file với field name "bill_image"
router.post('/:order_id/upload-bill', upload.single('bill_image'), uploadBill);

module.exports = router;