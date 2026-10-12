// src/controllers/event.controller.js
// ============================================================
// Controller lấy danh sách & chi tiết sự kiện từ DB.
//
// Routes:
//   GET /api/events         → listEvents  (có filter + pagination)
//   GET /api/events/:slug   → getEventBySlug
// ============================================================

const { query } = require('../config/database');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// ============================================================
// [1] DANH SÁCH SỰ KIỆN
// GET /api/events
// Query params: ?category=concert&city=hanoi&q=blackpink&page=1&limit=12
// ============================================================
const listEvents = async (req, res, next) => {
  try {
    const { category, city, q, page = 1, limit = 12 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Xây dựng điều kiện WHERE động
    const conditions = [`e.status = 'published'`];
    const params     = [];
    let   paramIndex = 1;

    if (category) {
      conditions.push(`e.category = $${paramIndex++}`);
      params.push(category.toLowerCase());
    }
    if (city) {
      // Tìm kiếm không phân biệt hoa thường
      conditions.push(`LOWER(e.city) LIKE $${paramIndex++}`);
      params.push(`%${city.toLowerCase()}%`);
    }
    if (q) {
      // Full-text search trên tên sự kiện
      conditions.push(`LOWER(e.title) LIKE $${paramIndex++}`);
      params.push(`%${q.toLowerCase()}%`);
    }

    const whereClause = conditions.join(' AND ');

    // Đếm tổng để phân trang
    const countResult = await query(
      `SELECT COUNT(*) FROM events e WHERE ${whereClause}`,
      params
    );
    const totalCount = parseInt(countResult.rows[0].count);

    // Query chính
    const eventsResult = await query(
      `SELECT
         e.id, e.title, e.slug, e.description, e.category,
         e.venue_name, e.venue_address, e.city,
         e.event_date, e.cover_image_url, e.status, e.is_featured,
         -- Lấy danh sách loại vé kèm theo (aggregate)
         COALESCE(
           json_agg(
             json_build_object(
               'id',               tt.id,
               'name',             tt.name,
               'price',            tt.price,
               'total_quantity',   tt.total_quantity,
               'sold_quantity',    tt.sold_quantity,
               'available_quantity', tt.total_quantity - tt.sold_quantity,
               'max_per_order',    tt.max_per_order
             ) ORDER BY tt.price ASC
           ) FILTER (WHERE tt.id IS NOT NULL),
           '[]'
         ) AS ticket_types
       FROM events e
       LEFT JOIN ticket_types tt ON tt.event_id = e.id
       WHERE ${whereClause}
       GROUP BY e.id
       ORDER BY e.is_featured DESC, e.event_date ASC
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...params, parseInt(limit), offset]
    );

    return successResponse(res, {
      events: eventsResult.rows,
      pagination: {
        total:       totalCount,
        page:        parseInt(page),
        limit:       parseInt(limit),
        total_pages: Math.ceil(totalCount / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error('❌ [Events] Lỗi lấy danh sách:', err);
    next(err);
  }
};

// ============================================================
// [2] CHI TIẾT SỰ KIỆN THEO SLUG
// GET /api/events/:slug
// ============================================================
const getEventBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const result = await query(
      `SELECT
         e.*,
         COALESCE(
           json_agg(
             json_build_object(
               'id',               tt.id,
               'name',             tt.name,
               'description',      tt.description,
               'price',            tt.price,
               'total_quantity',   tt.total_quantity,
               'sold_quantity',    tt.sold_quantity,
               'available_quantity', tt.total_quantity - tt.sold_quantity,
               'max_per_order',    tt.max_per_order
             ) ORDER BY tt.price ASC
           ) FILTER (WHERE tt.id IS NOT NULL),
           '[]'
         ) AS ticket_types
       FROM events e
       LEFT JOIN ticket_types tt ON tt.event_id = e.id
       WHERE e.slug = $1 AND e.status = 'published'
       GROUP BY e.id`,
      [slug]
    );

    if (result.rows.length === 0) {
      return errorResponse(res, 'Sự kiện không tồn tại hoặc đã kết thúc', 404);
    }

    return successResponse(res, result.rows[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = { listEvents, getEventBySlug };
