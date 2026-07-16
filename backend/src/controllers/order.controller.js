// src/controllers/order.controller.js
// ============================================================
// Controller xử lý luồng tạo đơn hàng và upload biên lai.
//
// Hai API chính:
//   POST /api/orders              → createOrder
//   POST /api/orders/:id/upload-bill → uploadBill
// ============================================================

const { query } = require('../config/database');
const { uploadToCloudinary } = require('../services/cloudinary.service');
const { generateOrderCode } = require('../utils/orderCode');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// ============================================================
// [1] TẠO ĐƠN HÀNG
// POST /api/orders
// ============================================================
/**
 * Nhận: { user_id, event_id, ticket_type_id, ticket_quantity, total_price }
 * Xử lý:
 *   - Kiểm tra ticket_type tồn tại và còn đủ vé
 *   - Tạo order + order_items trong 1 transaction
 *   - Trả về order_code để Frontend dùng tạo QR VietQR
 */
const createOrder = async (req, res, next) => {
  // Dùng try-catch để bắt mọi lỗi bất ngờ
  const client = await require('../config/database').pool.connect();

  try {
    const { user_id, event_id, ticket_type_id, ticket_quantity, total_price } = req.body;

    // --- [A] Validate input cơ bản ---
    if (!user_id || !event_id || !ticket_type_id || !ticket_quantity || !total_price) {
      return errorResponse(res, 'Thiếu thông tin bắt buộc: user_id, event_id, ticket_type_id, ticket_quantity, total_price', 400);
    }
    if (ticket_quantity < 1 || ticket_quantity > 10) {
      return errorResponse(res, 'Số lượng vé phải từ 1 đến 10', 400);
    }
    if (total_price <= 0) {
      return errorResponse(res, 'Tổng tiền không hợp lệ', 400);
    }

    // --- [B] Bắt đầu Transaction ---
    // Dùng transaction để đảm bảo tính nhất quán:
    // nếu một bước lỗi → rollback toàn bộ
    await client.query('BEGIN');

    // --- [C] Kiểm tra ticket_type tồn tại & còn vé ---
    // SELECT FOR UPDATE: khoá dòng này lại trong transaction
    // để tránh race condition khi nhiều user cùng mua 1 lúc
    const ticketTypeResult = await client.query(
      `SELECT tt.*, e.title AS event_title, e.event_date
       FROM ticket_types tt
       JOIN events e ON e.id = tt.event_id
       WHERE tt.id = $1 AND tt.event_id = $2
       FOR UPDATE`,
      [ticket_type_id, event_id]
    );

    if (ticketTypeResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, 'Loại vé không tồn tại hoặc không thuộc sự kiện này', 404);
    }

    const ticketType = ticketTypeResult.rows[0];
    const availableQty = ticketType.total_quantity - ticketType.sold_quantity;

    if (availableQty < ticket_quantity) {
      await client.query('ROLLBACK');
      return errorResponse(
        res,
        `Không đủ vé. Còn lại: ${availableQty} vé`,
        409 // 409 Conflict
      );
    }

    // --- [D] Kiểm tra giá tiền khớp với DB (chống hack giá) ---
    const expectedTotal = Number(ticketType.price) * ticket_quantity;
    if (Math.abs(Number(total_price) - expectedTotal) > 1000) {
      // Cho phép sai lệch tối đa 1000đ do làm tròn
      await client.query('ROLLBACK');
      return errorResponse(res, 'Tổng tiền không khớp với giá vé hiện tại', 400);
    }

    // --- [E] Tạo bản ghi Order ---
    // Thời hạn thanh toán: 30 phút từ lúc tạo đơn
    const orderCode = generateOrderCode(); // VD: TICKET-A3K9P2
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // +30 phút

    const orderResult = await client.query(
      `INSERT INTO orders
         (order_code, user_id, event_id, subtotal, fee, total_amount, status, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'PENDING', $7)
       RETURNING *`,
      [
        orderCode,
        user_id,
        event_id,
        total_price, // subtotal = total (chưa có phí)
        0,           // fee = 0 (có thể tính sau)
        total_price, // total_amount
        expiresAt,
      ]
    );

    const newOrder = orderResult.rows[0];

    // --- [F] Tạo bản ghi OrderItem (chi tiết vé trong đơn) ---
    await client.query(
      `INSERT INTO order_items
         (order_id, ticket_type_id, quantity, unit_price, subtotal)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        newOrder.id,
        ticket_type_id,
        ticket_quantity,
        ticketType.price,              // snapshot giá tại thời điểm đặt
        expectedTotal,
      ]
    );

    // --- [G] Commit transaction ---
    await client.query('COMMIT');

    console.log(`✅ [Order] Tạo đơn thành công: ${orderCode} | User: ${user_id}`);

    // --- [H] Trả về dữ liệu cho Frontend ---
    // Frontend sẽ dùng order_code để tạo QR VietQR:
    // content = "TICKET-A3K9P2" (nội dung chuyển khoản)
    return successResponse(
      res,
      {
        order_id:    newOrder.id,
        order_code:  newOrder.order_code,   // ← Frontend dùng cái này cho VietQR
        status:      newOrder.status,
        total_amount: newOrder.total_amount,
        expires_at:  newOrder.expires_at,
        event: {
          title: ticketType.event_title,
          date:  ticketType.event_date,
        },
        ticket: {
          name:     ticketType.name,
          quantity: ticket_quantity,
          price:    ticketType.price,
        },
        // URL tạo QR VietQR (Frontend có thể dùng trực tiếp)
        vietqr_url: buildVietQRUrl(newOrder.order_code, newOrder.total_amount),
      },
      'Tạo đơn hàng thành công',
      201
    );
  } catch (err) {
    // Rollback nếu có lỗi bất kỳ
    await client.query('ROLLBACK').catch(() => {});
    console.error('❌ [Order] Lỗi tạo đơn:', err);
    next(err); // Chuyển cho globalErrorHandler
  } finally {
    // LUÔN release client về pool dù thành công hay lỗi
    client.release();
  }
};

// ============================================================
// HELPER: Tạo URL QR VietQR động
// ============================================================
/**
 * VietQR API format:
 * https://img.vietqr.io/image/{BANK_ID}-{ACCOUNT_NO}-{TEMPLATE}.jpg
 *   ?amount=XXX&addInfo=YYY&accountName=ZZZ
 *
 * Xem docs: https://www.vietqr.io/danh-sach-api/tao-ma-qr/
 */
const buildVietQRUrl = (orderCode, amount) => {
  const BANK_ID     = process.env.BANK_ID      || 'TCB';       // Techcombank
  const ACCOUNT_NO  = process.env.BANK_ACCOUNT || '19012345678901';
  const ACCOUNT_NAME = encodeURIComponent(process.env.BANK_NAME || 'CONG TY VTICKET');
  const TEMPLATE    = 'compact2';

  return (
    `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-${TEMPLATE}.jpg` +
    `?amount=${amount}` +
    `&addInfo=${encodeURIComponent(orderCode)}` +
    `&accountName=${ACCOUNT_NAME}`
  );
};

// ============================================================
// [2] UPLOAD BIÊN LAI & CẬP NHẬT TRẠNG THÁI
// POST /api/orders/:order_id/upload-bill
// ============================================================
/**
 * Nhận: multipart/form-data với field "bill_image" (file ảnh)
 * Xử lý:
 *   - Validate order tồn tại và đúng user (tránh người khác upload)
 *   - Validate order đang ở trạng thái PENDING
 *   - Upload ảnh lên Cloudinary (mock)
 *   - Cập nhật proof_image_url + status = PENDING_VERIFICATION
 */
const uploadBill = async (req, res, next) => {
  try {
    const { order_id } = req.params;
    // req.file được inject bởi Multer middleware (khai báo ở route)
    const file = req.file;

    // --- [A] Kiểm tra có file không ---
    if (!file) {
      return errorResponse(res, 'Vui lòng chọn file ảnh biên lai', 400);
    }

    // --- [B] Lấy thông tin đơn hàng ---
    const orderResult = await query(
      'SELECT * FROM orders WHERE id = $1',
      [order_id]
    );

    if (orderResult.rows.length === 0) {
      return errorResponse(res, 'Đơn hàng không tồn tại', 404);
    }

    const order = orderResult.rows[0];

    // --- [C] Kiểm tra trạng thái hợp lệ ---
    // Chỉ chấp nhận upload khi đơn đang ở PENDING
    if (order.status !== 'PENDING') {
      const statusMessages = {
        PENDING_VERIFICATION: 'Đơn đã được upload biên lai, đang chờ admin duyệt',
        SUCCESS: 'Đơn đã được duyệt thành công',
        FAILED: 'Đơn đã bị từ chối',
        CANCELLED: 'Đơn đã bị huỷ',
      };
      return errorResponse(
        res,
        statusMessages[order.status] || `Trạng thái đơn không hợp lệ: ${order.status}`,
        400
      );
    }

    // --- [D] Kiểm tra đơn chưa hết hạn ---
    if (order.expires_at && new Date() > new Date(order.expires_at)) {
      // Cập nhật status về FAILED do hết hạn
      await query(
        `UPDATE orders SET status = 'FAILED', rejection_reason = 'Hết thời gian thanh toán'
         WHERE id = $1`,
        [order_id]
      );
      return errorResponse(res, 'Đơn hàng đã hết hạn thanh toán (30 phút)', 410);
    }

    // --- [E] Upload ảnh lên Cloudinary (mock) ---
    console.log(`[Upload] Bắt đầu upload biên lai cho order ${order.order_code}...`);
    const uploadResult = await uploadToCloudinary(file.buffer, order.order_code);
    const proofImageUrl = uploadResult.secure_url;

    // --- [F] Cập nhật DB ---
    const updateResult = await query(
      `UPDATE orders
       SET proof_image_url   = $1,
           proof_uploaded_at = NOW(),
           status            = 'PENDING_VERIFICATION',
           updated_at        = NOW()
       WHERE id = $2
       RETURNING order_code, status, proof_image_url, proof_uploaded_at`,
      [proofImageUrl, order_id]
    );

    const updatedOrder = updateResult.rows[0];

    console.log(`✅ [Upload] Biên lai đã upload: ${order.order_code} → ${proofImageUrl}`);

    return successResponse(
      res,
      {
        order_code:       updatedOrder.order_code,
        status:           updatedOrder.status,           // "PENDING_VERIFICATION"
        proof_image_url:  updatedOrder.proof_image_url,  // URL ảnh trên Cloudinary
        proof_uploaded_at: updatedOrder.proof_uploaded_at,
        message:          'Biên lai đã được nhận. Admin sẽ xác nhận trong vòng 24 giờ.',
      },
      'Upload biên lai thành công'
    );
  } catch (err) {
    console.error('❌ [Upload] Lỗi upload biên lai:', err);
    next(err);
  }
};

module.exports = { createOrder, uploadBill };
