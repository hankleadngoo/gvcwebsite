// src/app.js
// ============================================================
// Cấu hình Express application.
// Tách biệt app.js và server.js để dễ test (không cần listen).
// ============================================================

const express = require('express');
const cors    = require('cors');
require('dotenv').config();

// --- Import Routes ---
const orderRoutes = require('./routes/order.routes');
const adminRoutes = require('./routes/admin.routes');
const authRoutes  = require('./routes/auth.routes');
const eventRoutes = require('./routes/event.routes');

// --- Import Global Error Handler ---
const errorHandler = require('./middlewares/errorHandler.middleware');

const app = express();

// ============================================================
// MIDDLEWARES TOÀN CỤC
// ============================================================

// CORS: Cho phép Frontend (Next.js chạy ở domain khác) gọi API
app.use(cors({
  origin: '*', // Cho phép mọi domain kết nối để không bị lỗi Network Error trên Vercel
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Parse JSON body (cho các request không phải multipart)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ============================================================
// HEALTH CHECK
// ============================================================
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'VTicket API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ============================================================
// ROUTES
// ============================================================
app.use('/api/auth',   authRoutes);    // → /api/auth/register, /api/auth/login, /api/auth/me
app.use('/api/events', eventRoutes);   // → /api/events, /api/events/:slug
app.use('/api/orders', orderRoutes);   // → /api/orders, /api/orders/:id/upload-bill
app.use('/api/admin',  adminRoutes);   // → /api/admin/orders/pending, /api/admin/orders/:id/verify

// ============================================================
// 404 Handler (phải đặt sau tất cả route)
// ============================================================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy route: ${req.method} ${req.originalUrl}`,
  });
});

// ============================================================
// GLOBAL ERROR HANDLER (phải đặt cuối cùng, sau 404)
// ============================================================
app.use(errorHandler);

module.exports = app;
