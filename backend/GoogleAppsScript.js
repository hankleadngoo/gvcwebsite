/**
 * HƯỚNG DẪN CÀI ĐẶT WEBHOOK CHO GOOGLE SHEET:
 * 
 * 1. Tạo 1 file Google Sheet mới.
 * 2. Đặt tên các cột ở Hàng 1 lần lượt như sau (bắt buộc phải đúng):
 *    A1: Order Code
 *    B1: Tên Khách Hàng
 *    C1: Email
 *    D1: Số điện thoại
 *    E1: Tên vé
 *    F1: Số lượng
 *    G1: Tổng tiền
 *    H1: Các mã vé (Ticket Codes)
 *    I1: Trạng thái
 *    J1: Thời gian duyệt
 * 
 * 3. Bấm vào menu: Extensions (Tiện ích mở rộng) > Apps Script.
 * 4. Xóa hết code cũ và dán toàn bộ đoạn code bên dưới vào.
 * 5. Lưu lại (Ctrl + S).
 * 6. Bấm Deploy (Triển khai) > New deployment (Triển khai mới).
 * 7. Chọn loại "Web app" (Ứng dụng web).
 *    - Execute as (Thực thi dưới quyền): Me (Tài khoản của bạn)
 *    - Who has access (Ai có quyền truy cập): Anyone (Bất kỳ ai)
 * 8. Bấm Deploy > Authorize access (nếu được hỏi) > Bấm Advanced (Nâng cao) > Go to...
 * 9. Copy URL Web app (dạng https://script.google.com/macros/s/xyz.../exec)
 * 10. Mở file `e:\GVC\backend\.env` trên máy của bạn, thêm dòng sau:
 *     GOOGLE_SHEET_WEBHOOK_URL="URL_bạn_vừa_copy"
 * 11. Xong! Mỗi khi duyệt vé, thông tin sẽ tự động chảy về Google Sheet của bạn.
 */

function doPost(e) {
  try {
    // Nhận dữ liệu JSON từ hệ thống backend
    var data = JSON.parse(e.postData.contents);
    
    // Mở Sheet hiện tại (sheet đầu tiên)
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    
    // Thêm 1 dòng mới vào cuối Sheet với thông tin vé
    sheet.appendRow([
      data.order_code,
      data.full_name,
      data.email,
      data.phone,
      data.ticket_name,
      data.quantity,
      data.total_amount,
      data.ticket_codes,
      data.status,
      data.approved_at
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({"status": "success"}))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch(error) {
    return ContentService.createTextOutput(JSON.stringify({"status": "error", "message": error.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
