// src/services/cloudinary.service.js
// ============================================================
// Service xử lý upload file lên Cloudinary.
//
// ĐỂ DEMO: Hàm `mockUploadToCloudinary` giả lập việc upload
// và trả về URL giả. Khi deploy production, thay bằng hàm
// `uploadToCloudinary` thật (đã viết sẵn bên dưới, chỉ cần
// uncomment và cài thư viện `cloudinary`).
// ============================================================

/**
 * =====================================================
 * MOCK FUNCTION — Dùng cho môi trường development/demo
 * =====================================================
 * Giả lập việc upload ảnh lên Cloudinary.
 * Trả về một URL giả sau khi "delay" 500ms để giống thật.
 *
 * @param {Buffer} fileBuffer - Buffer của file ảnh
 * @param {string} orderId    - ID đơn hàng (dùng làm tên file)
 * @returns {Promise<{ secure_url: string, public_id: string }>}
 */
const mockUploadToCloudinary = async (fileBuffer, orderId) => {
  // Giả lập độ trễ network khi upload (~500ms)
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Trả về URL giả nhưng có cấu trúc giống Cloudinary thật
  const fakePublicId = `vticket/proofs/proof_${orderId}_${Date.now()}`;
  const fakeSecureUrl = `https://res.cloudinary.com/demo/image/upload/${fakePublicId}.jpg`;

  console.log(`[Cloudinary MOCK] Đã "upload" ảnh cho order ${orderId}:`, fakeSecureUrl);

  return {
    secure_url: fakeSecureUrl,
    public_id: fakePublicId,
  };
};

/**
 * =====================================================
 * REAL FUNCTION — Bỏ comment khi deploy production
 * =====================================================
 * Yêu cầu: npm install cloudinary
 * Và điền đầy đủ CLOUDINARY_* trong file .env
 *
 * const cloudinary = require('cloudinary').v2;
 * cloudinary.config({
 *   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
 *   api_key:    process.env.CLOUDINARY_API_KEY,
 *   api_secret: process.env.CLOUDINARY_API_SECRET,
 * });
 *
 * const uploadToCloudinary = (fileBuffer, orderId) => {
 *   return new Promise((resolve, reject) => {
 *     const uploadStream = cloudinary.uploader.upload_stream(
 *       {
 *         folder: `vticket/proofs`,
 *         public_id: `proof_${orderId}`,
 *         overwrite: true,
 *         resource_type: 'auto',
 *         transformation: [{ quality: 'auto', fetch_format: 'auto' }],
 *       },
 *       (error, result) => {
 *         if (error) return reject(error);
 *         resolve(result);
 *       }
 *     );
 *     // Pipe buffer vào stream upload
 *     const { Readable } = require('stream');
 *     Readable.from(fileBuffer).pipe(uploadStream);
 *   });
 * };
 */

// Export hàm mock (đổi thành uploadToCloudinary khi production)
module.exports = { uploadToCloudinary: mockUploadToCloudinary };
