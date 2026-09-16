const nodemailer = require('nodemailer');

// Cấu hình tài khoản gửi Email (ưu tiên lấy từ file .env)
const transporter = nodemailer.createTransport({
    host: (process.env.SMTP_HOST || 'smtp.ethereal.email').trim(),
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: String(process.env.SMTP_SECURE).trim().toLowerCase() === 'true', // true cho port 465, false cho 587
    auth: {
        user: (process.env.SMTP_USER || 'p2xq5pbjnrq2dly7@ethereal.email').trim(),
        pass: (process.env.SMTP_PASS || 'QNmb1ydcdHHvmeABCx').trim()
    }
});

/**
 * Gửi email xác nhận đặt vé cho khán giả
 * @param {string} toEmail 
 * @param {object} orderInfo 
 */
const sendAudienceConfirmationEmail = async (toEmail, orderInfo) => {
    if (!toEmail) return;

    try {
        const info = await transporter.sendMail({
            from: '"Ban Tổ Chức GVC" <no-reply@gvc.com>',
            to: toEmail,
            subject: `[GVC] Xác nhận đặt vé thành công - Mã đơn: ${orderInfo.order_code}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                    <h2 style="color: #1a1a1a;">Xin chào ${orderInfo.guest_name || 'bạn'},</h2>
                    <p>Cảm ơn bạn đã đặt vé tham gia sự kiện của Câu lạc bộ Guitar Bách Khoa (GVC).</p>
                    <p>Dưới đây là thông tin đơn đặt vé của bạn:</p>
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Mã đơn hàng:</strong> <span style="color: #e50914; font-size: 1.2em;">${orderInfo.order_code}</span></p>
                        <p><strong>Sự kiện:</strong> ${orderInfo.event_title || 'Show GVC'}</p>
                        <p><strong>Thời gian:</strong> ${orderInfo.event_date || 'Đang cập nhật'}</p>
                        <p><strong>Địa điểm:</strong> ${orderInfo.venue_name || 'Đang cập nhật'}</p>
                        <p><strong>Số lượng vé:</strong> ${orderInfo.ticket_quantity} vé</p>
                        <p><strong>Tổng tiền:</strong> ${Number(orderInfo.total_amount).toLocaleString('vi-VN')} VND</p>
                        <p><strong>Trạng thái:</strong> <span style="color: green; font-weight: bold;">${orderInfo.status === 'PENDING' ? 'Chờ thanh toán' : 'Đã thanh toán thành công'}</span></p>
                    </div>
                    
                    ${orderInfo.ticket_codes && orderInfo.ticket_codes.length > 0 ? `
                    <div style="margin-top: 20px;">
                        <h3 style="color: #1a1a1a;">🎫 THÔNG TIN VÉ (MÃ VÉ ĐIỆN TỬ)</h3>
                        <p>Vui lòng đưa các mã vé này (hoặc mã QR tương ứng) cho Ban tổ chức khi đến sự kiện:</p>
                        <ul style="list-style-type: none; padding: 0;">
                            ${orderInfo.ticket_codes.map(code => `
                                <li style="background: #eef2ff; padding: 10px; margin-bottom: 8px; border-left: 4px solid #4f46e5; font-size: 1.1em; font-weight: bold; letter-spacing: 2px;">
                                    ${code}
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                    ` : ''}

                    <p>Hẹn gặp lại bạn tại sự kiện!</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
                    <p style="font-size: 0.9em; color: #666;">Đây là email tự động, vui lòng không phản hồi.</p>
                </div>
            `
        });
        console.log(`✉️ [Email Sent to Audience] Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    } catch (error) {
        console.error('❌ [Email Error]', error);
    }
};

/**
 * Gửi email thông báo cho Ban tổ chức khi có người đặt vé mới
 * @param {object} orderInfo 
 */
const sendOrganizerNotificationEmail = async (orderInfo) => {
    try {
        const info = await transporter.sendMail({
            from: '"Hệ thống GVC" <system@gvc.com>',
            to: 'admin@gvc.com', // Ban tổ chức
            subject: `[Thông báo] Có đơn đặt vé mới: ${orderInfo.order_code}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                    <h2 style="color: #1a1a1a;">Đơn Đặt Vé Mới!</h2>
                    <p>Hệ thống vừa ghi nhận một đơn đặt vé mới. Vui lòng kiểm tra trên trang quản trị.</p>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                        <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Mã đơn:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${orderInfo.order_code}</td></tr>
                        <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Tên Khách:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${orderInfo.guest_name || 'Khách vãng lai'}</td></tr>
                        <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Email/Phone:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${orderInfo.guest_email || ''} / ${orderInfo.guest_phone || ''}</td></tr>
                        <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Số lượng vé:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${orderInfo.ticket_quantity}</td></tr>
                        <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Tổng tiền:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${orderInfo.total_amount.toLocaleString('vi-VN')} VND</td></tr>
                    </table>
                </div>
            `
        });
        console.log(`✉️ [Email Sent to Organizer] Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    } catch (error) {
        console.error('❌ [Email Error]', error);
    }
};

module.exports = {
    sendAudienceConfirmationEmail,
    sendOrganizerNotificationEmail
};
