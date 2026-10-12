// src/middlewares/upload.middleware.js
// ============================================================
// Cấu hình Multer để nhận file ảnh từ multipart/form-data.
//
// Lưu ý: Dùng `memoryStorage()` thay vì `diskStorage()`
// vì chúng ta không lưu file xuống disk — chỉ đọc buffer
// rồi stream thẳng lên Cloudinary.
// ============================================================

const multer = require('multer');

// --- Cấu hình Storage ---
// memoryStorage: lưu file vào RAM dưới dạng Buffer (req.file.buffer)
// Phù hợp khi upload trực tiếp lên cloud storage
const storage = multer.memoryStorage();

// --- Bộ lọc loại file ---
const fileFilter = (req, file, callback) => {
  // Chỉ chấp nhận ảnh JPG, PNG, WebP và PDF
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    // null = không có lỗi, true = chấp nhận file
    callback(null, true);
  } else {
    callback(
      new Error('Chỉ chấp nhận file ảnh JPG, PNG, WebP hoặc PDF'),
      false
    );
  }
};

// --- Tạo Multer instance ---
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // Giới hạn 10MB
  },
});

module.exports = upload;
