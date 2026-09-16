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
 * Gửi email xác nhận đặt vé cho khán giả (Ủy quyền cho Vercel Frontend để tránh bị Render chặn SMTP)
 */
const sendAudienceConfirmationEmail = async (toEmail, orderInfo, originUrl) => {
    if (!toEmail) return;

    try {
        const axios = require('axios');
        // Nếu không có originUrl, dùng biến môi trường hoặc fallback
        const frontendUrl = originUrl || process.env.FRONTEND_URL || 'https://gvcwebsite.vercel.app';
        
        const response = await axios.post(`${frontendUrl}/api/send-email`, {
            toEmail,
            orderInfo,
            smtpUser: (process.env.SMTP_USER || '').trim(),
            smtpPass: (process.env.SMTP_PASS || '').trim()
        });
        
        console.log(`[Email Proxy] Đã ủy quyền cho Vercel gửi mail tới ${toEmail} thành công!`);
    } catch (error) {
        console.error('❌ [Email Error]', error.response?.data || error.message);
        throw error;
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
