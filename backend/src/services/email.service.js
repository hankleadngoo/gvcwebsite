// src/services/email.service.js
// ============================================================
// Dịch vụ gửi email dùng Nodemailer.
//
// DEVELOPMENT: dùng Ethereal Mail (SMTP test miễn phí, không
//   cần cấu hình thật) — email xuất hiện tại ethereal.email
//
// PRODUCTION: thay bằng Gmail App Password hoặc SendGrid.
//   Hướng dẫn ở cuối file.
// ============================================================

const nodemailer = require('nodemailer');

// ============================================================
// Tạo transporter (kết nối SMTP)
// ============================================================
let transporter;

const getTransporter = async () => {
  if (transporter) return transporter;

  if (process.env.NODE_ENV === 'production') {
    // --- PRODUCTION: Gmail hoặc SendGrid ---
    // Gmail App Password:
    //   SMTP_HOST=smtp.gmail.com  SMTP_PORT=587
    //   SMTP_USER=your@gmail.com  SMTP_PASS=app_password
    transporter = nodemailer.createTransport({
      host:   process.env.SMTP_HOST,
      port:   parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // --- DEVELOPMENT: Ethereal Mail (auto-tạo account test) ---
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host:   'smtp.ethereal.email',
      port:   587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log(`📧 [Email] Ethereal test account: ${testAccount.user}`);
  }

  return transporter;
};

// ============================================================
// TEMPLATES HTML EMAIL
// ============================================================

/** Template email xác nhận vé thành công */
const ticketConfirmationTemplate = ({ buyerName, orderCode, eventTitle, eventDate, venueName, ticketName, quantity, totalAmount, tickets }) => `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Xác nhận vé - ${orderCode}</title>
</head>
<body style="margin:0;padding:0;background:#0a0a0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#f4f4f5;">
  <div style="max-width:560px;margin:0 auto;padding:40px 20px;">

    <!-- Header -->
    <div style="text-align:center;margin-bottom:32px;">
      <h1 style="font-size:24px;font-weight:700;color:#ffffff;margin:0;">
        <span style="color:#3b82f6;">V</span>TICKET
      </h1>
    </div>

    <!-- Success icon -->
    <div style="text-align:center;margin-bottom:24px;">
      <div style="display:inline-block;width:64px;height:64px;border-radius:50%;background:rgba(34,197,94,0.15);border:2px solid rgba(34,197,94,0.3);line-height:64px;font-size:28px;">✅</div>
    </div>

    <h2 style="text-align:center;font-size:20px;font-weight:700;color:#ffffff;margin:0 0 8px;">Đặt vé thành công!</h2>
    <p style="text-align:center;color:#a1a1aa;font-size:14px;margin:0 0 32px;">Cảm ơn ${buyerName}! Vé của bạn đã được xác nhận.</p>

    <!-- Order card -->
    <div style="background:#141419;border:1px solid #27272a;border-radius:16px;padding:24px;margin-bottom:20px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <span style="font-size:12px;color:#52525b;text-transform:uppercase;letter-spacing:0.1em;">Mã đơn hàng</span>
        <span style="font-family:monospace;font-size:16px;font-weight:700;color:#3b82f6;">${orderCode}</span>
      </div>

      <hr style="border:none;border-top:1px solid #27272a;margin:0 0 16px;"/>

      <table style="width:100%;border-collapse:collapse;">
        ${[
          ['Sự kiện', eventTitle],
          ['Ngày diễn', eventDate],
          ['Địa điểm', venueName],
          ['Loại vé', ticketName],
          ['Số lượng', `${quantity} vé`],
          ['Tổng tiền', totalAmount],
        ].map(([label, value]) => `
          <tr>
            <td style="padding:8px 0;font-size:13px;color:#52525b;width:40%;">${label}</td>
            <td style="padding:8px 0;font-size:13px;color:#f4f4f5;text-align:right;font-weight:500;">${value}</td>
          </tr>
        `).join('')}
      </table>
    </div>

    <!-- Tickets -->
    <div style="background:#141419;border:1px solid #27272a;border-radius:16px;padding:24px;margin-bottom:24px;">
      <p style="font-size:12px;font-weight:500;color:#52525b;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 16px;">Mã vé điện tử</p>
      ${(tickets || []).map((code, i) => `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#0a0a0f;border-radius:8px;margin-bottom:8px;">
          <span style="font-size:12px;color:#52525b;">Vé ${i + 1}</span>
          <span style="font-family:monospace;font-size:13px;font-weight:600;color:#3b82f6;">${code}</span>
        </div>
      `).join('')}
      <p style="font-size:11px;color:#52525b;margin:12px 0 0;">Vui lòng xuất trình mã vé tại cổng vào sự kiện.</p>
    </div>

    <!-- Footer -->
    <p style="text-align:center;font-size:12px;color:#52525b;margin:0;">
      Nếu có thắc mắc, liên hệ <a href="mailto:support@vticket.vn" style="color:#3b82f6;">support@vticket.vn</a>
    </p>
  </div>
</body>
</html>
`;

/** Template email từ chối đơn hàng */
const orderRejectedTemplate = ({ buyerName, orderCode, eventTitle, rejectionReason }) => `
<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"/><title>Đơn hàng bị từ chối - ${orderCode}</title></head>
<body style="margin:0;padding:0;background:#0a0a0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#f4f4f5;">
  <div style="max-width:560px;margin:0 auto;padding:40px 20px;">
    <div style="text-align:center;margin-bottom:32px;">
      <h1 style="font-size:24px;font-weight:700;color:#ffffff;margin:0;"><span style="color:#3b82f6;">V</span>TICKET</h1>
    </div>
    <div style="text-align:center;margin-bottom:24px;">
      <div style="display:inline-block;width:64px;height:64px;border-radius:50%;background:rgba(239,68,68,0.15);border:2px solid rgba(239,68,68,0.3);line-height:64px;font-size:28px;">❌</div>
    </div>
    <h2 style="text-align:center;font-size:20px;font-weight:700;color:#ffffff;margin:0 0 8px;">Đơn hàng bị từ chối</h2>
    <p style="text-align:center;color:#a1a1aa;font-size:14px;margin:0 0 32px;">Xin lỗi ${buyerName}, đơn hàng <strong style="color:#3b82f6;font-family:monospace;">${orderCode}</strong> cho sự kiện <strong>${eventTitle}</strong> đã bị từ chối.</p>
    <div style="background:#141419;border:1px solid #ef4444;border-left:3px solid #ef4444;border-radius:12px;padding:20px;margin-bottom:24px;">
      <p style="font-size:12px;color:#52525b;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 8px;">Lý do từ chối</p>
      <p style="font-size:14px;color:#f4f4f5;margin:0;">${rejectionReason}</p>
    </div>
    <p style="text-align:center;font-size:13px;color:#a1a1aa;">Bạn có thể <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout/${orderCode}" style="color:#3b82f6;">tải lại biên lai</a> hoặc liên hệ support.</p>
  </div>
</body>
</html>
`;

// ============================================================
// HÀM GỬI EMAIL
// ============================================================

/**
 * Gửi email xác nhận vé thành công
 */
const sendTicketConfirmation = async ({ toEmail, buyerName, orderCode, eventTitle, eventDate, venueName, ticketName, quantity, totalAmount, tickets }) => {
  try {
    const smtp = await getTransporter();
    const info = await smtp.sendMail({
      from:    `"VTicket 🎫" <noreply@vticket.vn>`,
      to:      toEmail,
      subject: `✅ Xác nhận vé - ${orderCode} | ${eventTitle}`,
      html:    ticketConfirmationTemplate({ buyerName, orderCode, eventTitle, eventDate, venueName, ticketName, quantity, totalAmount, tickets }),
    });

    console.log(`📧 [Email] Gửi vé thành công → ${toEmail}`);

    // Trong development: in URL xem email
    if (process.env.NODE_ENV !== 'production') {
      console.log(`   📬 Xem email tại: ${nodemailer.getTestMessageUrl(info)}`);
    }
    return { success: true, messageId: info.messageId };
  } catch (err) {
    // Không throw — email lỗi không nên crash luồng chính
    console.error('❌ [Email] Lỗi gửi email xác nhận:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Gửi email thông báo đơn bị từ chối
 */
const sendOrderRejected = async ({ toEmail, buyerName, orderCode, eventTitle, rejectionReason }) => {
  try {
    const smtp = await getTransporter();
    const info = await smtp.sendMail({
      from:    `"VTicket 🎫" <noreply@vticket.vn>`,
      to:      toEmail,
      subject: `❌ Đơn hàng bị từ chối - ${orderCode}`,
      html:    orderRejectedTemplate({ buyerName, orderCode, eventTitle, rejectionReason }),
    });

    console.log(`📧 [Email] Gửi thông báo từ chối → ${toEmail}`);
    if (process.env.NODE_ENV !== 'production') {
      console.log(`   📬 Xem email tại: ${nodemailer.getTestMessageUrl(info)}`);
    }
    return { success: true };
  } catch (err) {
    console.error('❌ [Email] Lỗi gửi email từ chối:', err.message);
    return { success: false, error: err.message };
  }
};

module.exports = { sendTicketConfirmation, sendOrderRejected };
