// server.js (root của backend)
// ============================================================
// Entry point: Khởi động HTTP server.
// Tách biệt với app.js để có thể import app trong unit tests
// mà không cần thực sự listen port.
// ============================================================

require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════╗');
  console.log('║        🎫  VTicket API Server            ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log(`║  Listening on : http://localhost:${PORT}   ║`);
  console.log(`║  Environment  : ${process.env.NODE_ENV || 'development'}               ║`);
  console.log('╚══════════════════════════════════════════╝');
  console.log('');
  console.log('📌 API Endpoints:');
  console.log('  POST   /api/orders                        → Tạo đơn hàng');
  console.log('  POST   /api/orders/:id/upload-bill        → Upload biên lai');
  console.log('  GET    /api/admin/orders/pending          → DS chờ duyệt');
  console.log('  GET    /api/admin/orders/:id              → Chi tiết đơn');
  console.log('  POST   /api/admin/orders/:id/verify       → Duyệt/Từ chối');
  console.log('  GET    /health                            → Health check');
  console.log('');
});

// Xử lý Unhandled Rejection (Promise không được catch)
process.on('unhandledRejection', (reason, promise) => {
  console.error('🔴 Unhandled Rejection at:', promise, 'reason:', reason);
});

// Xử lý Uncaught Exception
process.on('uncaughtException', (err) => {
  console.error('🔴 Uncaught Exception:', err);
  process.exit(1);
});
