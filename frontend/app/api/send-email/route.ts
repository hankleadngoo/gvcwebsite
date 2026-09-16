import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { toEmail, orderInfo, smtpUser, smtpPass } = body;

    if (!toEmail || !orderInfo || !smtpUser || !smtpPass) {
      return NextResponse.json({ success: false, message: 'Thiếu thông tin' }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    });

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2 style="color: #1a1a1a;">Xin chào ${orderInfo.guest_name || orderInfo.full_name || 'bạn'},</h2>
          <p>Cảm ơn bạn đã đặt vé tham gia sự kiện của Câu lạc bộ Guitar Bách Khoa (GVC).</p>
          <p>Dưới đây là thông tin đơn đặt vé của bạn:</p>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Mã đơn hàng:</strong> <span style="color: #e50914; font-size: 1.2em;">${orderInfo.order_code}</span></p>
              <p><strong>Sự kiện:</strong> ${orderInfo.event_title || 'Show GVC'}</p>
              <p><strong>Thời gian:</strong> ${orderInfo.event_date || 'Đang cập nhật'}</p>
              <p><strong>Địa điểm:</strong> ${orderInfo.venue_name || 'Đang cập nhật'}</p>
              <p><strong>Số lượng vé:</strong> ${orderInfo.ticket_quantity} vé</p>
              <p><strong>Tổng tiền:</strong> ${Number(orderInfo.total_amount).toLocaleString('vi-VN')} VND</p>
              <p><strong>Trạng thái:</strong> <span style="color: green; font-weight: bold;">Đã thanh toán thành công</span></p>
          </div>
          
          ${orderInfo.ticket_codes && orderInfo.ticket_codes.length > 0 ? `
          <div style="margin-top: 20px;">
              <h3 style="color: #1a1a1a;">🎫 THÔNG TIN VÉ (MÃ VÉ ĐIỆN TỬ)</h3>
              <p>Vui lòng đưa các mã vé này (hoặc mã QR tương ứng) cho Ban tổ chức khi đến sự kiện:</p>
              <ul style="list-style-type: none; padding: 0;">
                  ${orderInfo.ticket_codes.map((code: string) => `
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
    `;

    const info = await transporter.sendMail({
      from: '"Ban Tổ Chức GVC" <no-reply@gvc.com>',
      to: toEmail,
      subject: `[GVC] Xác nhận đặt vé thành công - Mã đơn: ${orderInfo.order_code}`,
      html: htmlContent
    });

    return NextResponse.json({ success: true, messageId: info.messageId });
  } catch (error: any) {
    console.error('Lỗi gửi mail qua Vercel:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}