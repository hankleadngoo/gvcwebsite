// src/controllers/admin.controller.js
// ============================================================
// Controller dành riêng cho Admin.
//
// Hai API chính:
//   GET  /api/admin/orders/pending    → getPendingOrders
//   POST /api/admin/orders/:id/verify → verifyOrder
// ============================================================

const { query } = require('../config/database');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { pool } = require('../config/database');
const { sendTicketConfirmation, sendOrderRejected } = require('../services/email.service');

// ============================================================
// [1] LẤY DANH SÁCH ĐƠN ĐANG CHỜ DUYỆT
// GET /api/admin/orders/pending
// ============================================================
/**
 * Trả về danh sách các đơn hàng có status = 'PENDING_VERIFICATION'.
 * Kèm theo:
 *   - Thông tin người mua (tên, email, SĐT)
 *   - Thông tin sự kiện
 *   - Loại vé và số lượng
 *   - URL ảnh biên lai (proof_image_url) — Admin xem để duyệt
 */
const getPendingOrders = async (req, res, next) => {
  try {
    // Optional: phân trang (page, limit)
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    // Lấy tổng số đơn chờ duyệt (để phân trang)
    const countResult = await query(
      `SELECT COUNT(*) FROM orders WHERE status = 'PENDING_VERIFICATION'`
    );
    const totalCount = parseInt(countResult.rows[0].count);

    // Query chính: JOIN nhiều bảng để lấy đủ thông tin cho Admin
    const ordersResult = await query(
      `SELECT
         o.id              AS order_id,
         o.order_code,
         o.status,
         o.total_amount,
         o.proof_image_url,
         o.proof_uploaded_at,
         o.expires_at,
         o.created_at,

         u.id              AS user_id,
         COALESCE(u.full_name, o.guest_name) AS buyer_name,
         COALESCE(u.email, o.guest_email)    AS buyer_email,
         COALESCE(u.phone, o.guest_phone)    AS buyer_phone,

         e.id              AS event_id,
         e.title           AS event_title,
         e.event_date,
         e.venue_name,

         json_agg(
           json_build_object(
             'ticket_type_name', tt.name,
             'quantity',         oi.quantity,
             'unit_price',       oi.unit_price,
             'subtotal',         oi.subtotal
           )
         ) AS items

       FROM orders o
       LEFT JOIN users u     ON u.id = o.user_id
       JOIN events e         ON e.id = o.event_id
       JOIN order_items oi   ON oi.order_id = o.id
       JOIN ticket_types tt  ON tt.id = oi.ticket_type_id

       WHERE o.status = 'PENDING_VERIFICATION'

       GROUP BY o.id, u.id, e.id
       ORDER BY o.proof_uploaded_at ASC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return successResponse(res, {
      orders:      ordersResult.rows,
      pagination: {
        total:       totalCount,
        page,
        limit,
        total_pages: Math.ceil(totalCount / limit),
      },
    });
  } catch (err) {
    console.error('❌ [Admin] Lỗi lấy danh sách đơn chờ:', err);
    next(err);
  }
};

// ============================================================
// [2] ADMIN DUYỆT / TỪ CHỐI ĐƠN HÀNG
// POST /api/admin/orders/:order_id/verify
// ============================================================
/**
 * Body: { action: "APPROVE" | "REJECT", rejection_reason?: string, admin_id: string }
 *
 * Logic APPROVE:
 *   1. Kiểm tra đơn đang ở PENDING_VERIFICATION
 *   2. Cập nhật order.status = 'SUCCESS'
 *   3. Tăng ticket_types.sold_quantity (trừ vé trong kho)
 *   4. Tạo bản ghi ticket (vé điện tử) cho mỗi quantity
 *   5. [TODO Bước 4] Gửi email xác nhận + vé cho khách
 *
 * Logic REJECT:
 *   1. Cập nhật order.status = 'FAILED'
 *   2. Ghi rejection_reason
 *   3. [TODO] Hoàn vé nếu sold_quantity đã được cộng trước
 */
const verifyOrder = async (req, res, next) => {
  // Dùng Transaction vì cần cập nhật nhiều bảng đồng thời
  const client = await pool.connect();

  try {
    const { order_id } = req.params;
    const { action, rejection_reason, admin_id } = req.body;

    // --- [A] Validate input ---
    if (!action || !['APPROVE', 'REJECT'].includes(action)) {
      return errorResponse(res, 'action phải là "APPROVE" hoặc "REJECT"', 400);
    }
    if (!admin_id) {
      return errorResponse(res, 'Thiếu admin_id', 400);
    }
    if (action === 'REJECT' && !rejection_reason) {
      return errorResponse(res, 'Vui lòng nhập lý do từ chối', 400);
    }

    await client.query('BEGIN');

    // --- [B] Lấy thông tin đơn hàng (FOR UPDATE để lock) ---
    const orderResult = await client.query(
      `SELECT * FROM orders WHERE id = $1 FOR UPDATE`,
      [order_id]
    );

    if (orderResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, 'Đơn hàng không tồn tại', 404);
    }

    const order = orderResult.rows[0];

    const itemsResult = await client.query(
      `SELECT id AS item_id, ticket_type_id, quantity FROM order_items WHERE order_id = $1`,
      [order_id]
    );
    order.items = itemsResult.rows;



    // --- [C] Chỉ xử lý đơn đang ở PENDING_VERIFICATION ---
    if (order.status !== 'PENDING_VERIFICATION') {
      await client.query('ROLLBACK');
      return errorResponse(
        res,
        `Không thể xử lý đơn hàng ở trạng thái: ${order.status}`,
        400
      );
    }

    // ========================================================
    // NHÁNH APPROVE
    // ========================================================
    if (action === 'APPROVE') {
      // [D1] Cập nhật trạng thái đơn hàng → SUCCESS
      await client.query(
        `UPDATE orders
         SET status       = 'SUCCESS',
             updated_at   = NOW()
         WHERE id = $1`,
        [order_id]
      );

      // [D2] Trừ vé trong kho (tăng sold_quantity cho mỗi ticket_type)
      for (const item of order.items) {
        // Kiểm tra lại số vé còn đủ không (double-check)
        const ttResult = await client.query(
          `SELECT total_quantity, sold_quantity
           FROM ticket_types WHERE id = $1 FOR UPDATE`,
          [item.ticket_type_id]
        );

        const tt = ttResult.rows[0];
        if (!tt) {
          await client.query('ROLLBACK');
          return errorResponse(res, `Loại vé ${item.ticket_type_id} không tồn tại`, 500);
        }

        const newSold = tt.sold_quantity + item.quantity;
        if (newSold > tt.total_quantity) {
          await client.query('ROLLBACK');
          return errorResponse(res, 'Không đủ vé trong kho để duyệt đơn này', 409);
        }

        await client.query(
          `UPDATE ticket_types
           SET sold_quantity = sold_quantity + $1
           WHERE id = $2`,
          [item.quantity, item.ticket_type_id]
        );

        // [D3] Tạo vé điện tử (e-ticket) cho mỗi vé trong đơn
        for (let i = 0; i < item.quantity; i++) {
          const ticketCode = generateTicketCode(order.order_code, i);
          await client.query(
            `INSERT INTO tickets (order_item_id, ticket_code, issued_at)
             VALUES ($1, $2, NOW())`,
            [item.item_id, ticketCode]
          );
        }
      }

      await client.query('COMMIT');

      console.log(`✅ [Admin] DUYỆT đơn ${order.order_code} bởi admin ${admin_id}`);

      // --- Gửi email xác nhận vé cho khách ---
      // Lấy thông tin buyer và ticket codes để gửi kèm (hỗ trợ cả guest và user)
      const buyerResult = await client.query(
        `SELECT COALESCE(u.full_name, o.guest_name) AS full_name,
                COALESCE(u.email, o.guest_email) AS email,
                COALESCE(u.phone, o.guest_phone) AS phone,
                e.title AS event_title, e.event_date, e.venue_name,
                (SELECT json_agg(t.ticket_code) FROM tickets t
                 JOIN order_items oi ON oi.id = t.order_item_id
                 WHERE oi.order_id = $1) AS ticket_codes,
                oi.quantity, tt.name AS ticket_name,
                o.total_amount
         FROM orders o
         LEFT JOIN users u ON u.id = o.user_id
         JOIN events e ON e.id = o.event_id
         JOIN order_items oi ON oi.order_id = o.id
         JOIN ticket_types tt ON tt.id = oi.ticket_type_id
         WHERE o.id = $1
         LIMIT 1`,
        [order_id]
      );

      if (buyerResult.rows.length > 0) {
        const b = buyerResult.rows[0];
        
        // --- Lưu thông tin về Google Sheet ---
        try {
          const axios = require('axios');
          const sheetWebhook = process.env.GOOGLE_SHEET_WEBHOOK_URL;
          if (sheetWebhook) {
            axios.post(sheetWebhook, {
              order_code: order.order_code,
              full_name: b.full_name || '',
              email: b.email || '',
              phone: b.phone || '',
              ticket_name: b.ticket_name || '',
              quantity: b.quantity || 0,
              total_amount: order.total_amount || 0,
              ticket_codes: (b.ticket_codes || []).join(', '),
              status: 'SUCCESS',
              approved_at: new Date().toISOString()
            }).then(() => console.log(`✅ [Google Sheet] Đã đồng bộ đơn ${order.order_code}`))
              .catch(e => console.error('❌ [Google Sheet] Lỗi đồng bộ:', e.message));
          } else {
            console.log(`⚠️ [Google Sheet] Bỏ qua đồng bộ vì chưa cấu hình GOOGLE_SHEET_WEBHOOK_URL`);
          }
        } catch (sheetErr) {
          console.error('❌ [Google Sheet] Exception:', sheetErr);
        }

          // --- Gửi email (await để đảm bảo mail đi trước khi kết thúc request) ---
          const { sendAudienceConfirmationEmail } = require('../services/email.service');
          try {
            await sendAudienceConfirmationEmail(b.email, {
              order_code: order.order_code,
              full_name: b.full_name,
              event_title: b.event_title,
              event_date: new Date(b.event_date).toLocaleString('vi-VN'),
              venue_name: b.venue_name,
              ticket_name: b.ticket_name,
              ticket_quantity: b.quantity,
              total_amount: order.total_amount,
              status: 'SUCCESS',
              ticket_codes: b.ticket_codes || []
            }, req.get('origin'));
            console.log(`[Email] Đã gửi mail thành công cho ${b.email}`);
          } catch (emailErr) {
            console.error('[Email Error] Lỗi gửi mail:', emailErr);
          }
      }

      return successResponse(res, {
        order_code: order.order_code,
        new_status: 'SUCCESS',
        reviewed_by: admin_id,
        message: 'Đơn hàng đã được duyệt, lưu Google Sheet và gửi email cho khách!',
      });
    }

    // ========================================================
    // NHÁNH REJECT
    // ========================================================
    if (action === 'REJECT') {
      // [E1] Cập nhật trạng thái đơn hàng → FAILED
      await client.query(
        `UPDATE orders
         SET status            = 'FAILED',
             rejection_reason  = $1,
             updated_at        = NOW()
         WHERE id = $2`,
        [rejection_reason, order_id]
      );

      // Lưu ý: Khi REJECT, sold_quantity KHÔNG bị trừ vì ta chưa tăng nó
      // (sold_quantity chỉ được tăng khi APPROVE).

      await client.query('COMMIT');

      console.log(`❌ [Admin] TỪ CHỐI đơn ${order.order_code} | Lý do: ${rejection_reason}`);

      // --- Gửi email thông báo từ chối ---
      const rejectedBuyer = await query(
        `SELECT u.full_name, u.email, e.title AS event_title
         FROM orders o
         JOIN users u ON u.id = o.user_id
         JOIN events e ON e.id = o.event_id
         WHERE o.id = $1 LIMIT 1`,
        [order_id]
      );
      if (rejectedBuyer.rows.length > 0) {
        const rb = rejectedBuyer.rows[0];
        sendOrderRejected({
          toEmail:         rb.email,
          buyerName:       rb.full_name,
          orderCode:       order.order_code,
          eventTitle:      rb.event_title,
          rejectionReason: rejection_reason,
        }).catch(console.error);
      }

      return successResponse(res, {
        order_code:       order.order_code,
        new_status:       'FAILED',
        rejection_reason: rejection_reason,
        reviewed_by:      admin_id,
        message:          'Đơn hàng đã bị từ chối.',
      });
    }
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('❌ [Admin] Lỗi duyệt đơn:', err);
    next(err);
  } finally {
    client.release();
  }
};

// ============================================================
// HELPER: Tạo mã vé điện tử duy nhất
// ============================================================
const generateTicketCode = (orderCode, index) => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random    = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${orderCode}-T${index + 1}-${timestamp}${random}`;
  // Ví dụ: TICKET-A3K9P2-T1-LJ3K2ABX
};

// ============================================================
// [3] LẤY CHI TIẾT 1 ĐƠN HÀNG (cho Admin xem)
// GET /api/admin/orders/:order_id
// ============================================================
const getOrderDetail = async (req, res, next) => {
  try {
    const { order_id } = req.params;

    const result = await query(
      `SELECT
         o.*,
         COALESCE(u.full_name, o.guest_name) AS buyer_name,
         COALESCE(u.email, o.guest_email)    AS buyer_email,
         COALESCE(u.phone, o.guest_phone)    AS buyer_phone,
         e.title      AS event_title,
         e.event_date,
         e.venue_name,
         json_agg(
           json_build_object(
             'ticket_type_name', tt.name,
             'quantity',         oi.quantity,
             'unit_price',       oi.unit_price
           )
         ) AS items
       FROM orders o
       LEFT JOIN users u     ON u.id = o.user_id
       JOIN events e         ON e.id = o.event_id
       JOIN order_items oi   ON oi.order_id = o.id
       JOIN ticket_types tt  ON tt.id = oi.ticket_type_id
       WHERE o.id = $1
       GROUP BY o.id, u.id, e.id`,
      [order_id]
    );

    if (result.rows.length === 0) {
      return errorResponse(res, 'Đơn hàng không tồn tại', 404);
    }

    return successResponse(res, result.rows[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = { getPendingOrders, verifyOrder, getOrderDetail };
