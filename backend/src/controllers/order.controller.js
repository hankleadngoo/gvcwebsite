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
const { sendAudienceConfirmationEmail, sendOrganizerNotificationEmail } = require('../services/email.service');

// ============================================================
// [1] TẠO ĐƠN HÀNG
// POST /api/orders
// ============================================================
const createOrder = async (req, res, next) => {
  const client = await require('../config/database').pool.connect();

  try {
    const { user_id, guest_name, guest_phone, guest_email, event_id, ticket_type_id, ticket_quantity, total_price } = req.body;

    if (!event_id || !ticket_type_id || !ticket_quantity || !total_price) {
      return errorResponse(res, 'Thiếu thông tin bắt buộc: event_id, ticket_type_id, ticket_quantity, total_price', 400);
    }
    if (!user_id && (!guest_name || !guest_phone)) {
      return errorResponse(res, 'Vui lòng cung cấp Họ tên và Số điện thoại', 400);
    }
    if (ticket_quantity < 1 || ticket_quantity > 10) {
      return errorResponse(res, 'Số lượng vé phải từ 1 đến 10', 400);
    }
    if (total_price <= 0) {
      return errorResponse(res, 'Tổng tiền không hợp lệ', 400);
    }

    await client.query('BEGIN');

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
      return errorResponse(res, `Không đủ vé. Còn lại: ${availableQty} vé`, 409);
    }

    const expectedTotal = Number(ticketType.price) * ticket_quantity;
    if (Math.abs(Number(total_price) - expectedTotal) > 1000) {
      await client.query('ROLLBACK');
      return errorResponse(res, 'Tổng tiền không khớp với giá vé hiện tại', 400);
    }

    const orderCode = generateOrderCode();
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    const orderResult = await client.query(
      `INSERT INTO orders
         (order_code, user_id, guest_name, guest_phone, guest_email, event_id, subtotal, fee, total_amount, status, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'PENDING', $10)
       RETURNING *`,
      [orderCode, user_id || null, guest_name || null, guest_phone || null, guest_email || null, event_id, total_price, 0, total_price, expiresAt]
    );

    const newOrder = orderResult.rows[0];

    await client.query(
      `INSERT INTO order_items
         (order_id, ticket_type_id, quantity, unit_price, subtotal)
       VALUES ($1, $2, $3, $4, $5)`,
      [newOrder.id, ticket_type_id, ticket_quantity, ticketType.price, expectedTotal]
    );

    await client.query('COMMIT');

    console.log(`✅ [Order] Tạo đơn thành công: ${orderCode} | User: ${user_id}`);
    
    // Gửi email thông báo cho Khán giả và Ban tổ chức
    // Gửi email giả lập, link xem trước sẽ hiện trong console của server (task log)
    const orderInfoToEmail = {
      order_code: orderCode,
      ticket_quantity: ticket_quantity,
      total_amount: total_price,
      status: 'PENDING',
      guest_name: guest_name,
      guest_email: guest_email,
      guest_phone: guest_phone
    };
    
    if (guest_email || user_id) {
       // Khách yêu cầu: CHỈ gửi mail khi duyệt thành công, không gửi mail báo "đang chờ thanh toán"
       // sendAudienceConfirmationEmail(guest_email || 'khachhang@example.com', orderInfoToEmail);
    }
    sendOrganizerNotificationEmail(orderInfoToEmail);

    return successResponse(
      res,
      {
        order_id:    newOrder.id,
        order_code:  newOrder.order_code,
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
        vietqr_url: buildVietQRUrl(newOrder.order_code, newOrder.total_amount),
      },
      'Tạo đơn hàng thành công',
      201
    );
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('❌ [Order] Lỗi tạo đơn:', err);
    next(err);
  } finally {
    client.release();
  }
};

const buildVietQRUrl = (orderCode, amount) => {
  const BANK_ID     = process.env.BANK_ID      || 'TCB';
  const ACCOUNT_NO  = process.env.BANK_ACCOUNT || '19012345678901';
  const ACCOUNT_NAME = encodeURIComponent(process.env.BANK_NAME || 'HankbocuaGVC');
  const TEMPLATE    = 'compact2';

  return (
    `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-${TEMPLATE}.jpg` +
    `?amount=${amount}` +
    `&addInfo=${encodeURIComponent(orderCode)}` +
    `&accountName=${ACCOUNT_NAME}`
  );
};

const uploadBill = async (req, res, next) => {
  try {
    const { order_id } = req.params;
    const file = req.file;

    if (!file) {
      return errorResponse(res, 'Vui lòng chọn file ảnh biên lai', 400);
    }

    const orderResult = await query('SELECT * FROM orders WHERE id = $1', [order_id]);

    if (orderResult.rows.length === 0) {
      return errorResponse(res, 'Đơn hàng không tồn tại', 404);
    }

    const order = orderResult.rows[0];

    if (order.status !== 'PENDING') {
      return errorResponse(res, `Trạng thái đơn không hợp lệ: ${order.status}`, 400);
    }

    if (order.expires_at && new Date() > new Date(order.expires_at)) {
      await query(
        `UPDATE orders SET status = 'FAILED', rejection_reason = 'Hết thời gian thanh toán'
         WHERE id = $1`,
        [order_id]
      );
      return errorResponse(res, 'Đơn hàng đã hết hạn thanh toán (30 phút)', 410);
    }

    console.log(`[Upload] Bắt đầu upload biên lai cho order ${order.order_code}...`);
    const uploadResult = await uploadToCloudinary(file.buffer, order.order_code);
    const proofImageUrl = uploadResult.secure_url;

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
        status:           updatedOrder.status,
        proof_image_url:  updatedOrder.proof_image_url,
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

const getOrderByCode = async (req, res, next) => {
  try {
    const { order_code } = req.params;
    const result = await query(
      `SELECT o.*, 
              e.title as event_title, e.event_date as event_date,
              tt.name as ticket_name, tt.price as ticket_price,
              oi.quantity as ticket_quantity
       FROM orders o
       JOIN events e ON o.event_id = e.id
       JOIN order_items oi ON o.id = oi.order_id
       JOIN ticket_types tt ON oi.ticket_type_id = tt.id
       WHERE o.order_code = $1`,
      [order_code]
    );

    if (result.rows.length === 0) {
      return errorResponse(res, 'Không tìm thấy đơn hàng', 404);
    }

    const o = result.rows[0];
    const order = {
      order_id: o.id,
      order_code: o.order_code,
      status: o.status,
      total_amount: o.total_amount,
      expires_at: o.expires_at,
      event: { title: o.event_title, date: o.event_date },
      ticket: { name: o.ticket_name, quantity: o.ticket_quantity, price: o.ticket_price }
    };
    return successResponse(res, order, 'Lấy thông tin đơn hàng thành công');
  } catch (err) {
    next(err);
  }
};

module.exports = { createOrder, uploadBill, getOrderByCode };