const fs = require('fs');
const path = require('path');
const { pool } = require('./src/config/database');

async function initDB() {
  try {
    console.log('Khởi tạo database schema...');
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await pool.query(schemaSql);
    console.log('Schema created!');

    console.log('Seeding data...');
    await pool.query("SET client_encoding TO 'UTF8'");
    await pool.query('DELETE FROM order_items');
    await pool.query('DELETE FROM orders');
    await pool.query('DELETE FROM ticket_types');
    await pool.query('DELETE FROM events');

    // Thêm event SHOW 12: Mặt Nạ
    const eventRes = await pool.query(`
      INSERT INTO events (title, slug, description, category, venue_name, venue_address, city, event_date, cover_image_url, status, is_featured)
      VALUES (
        'SHOW 12: Mat Na',
        'show-12-mat-na',
        'Show thuong nien cua Cau lac bo Am nhac GVC - Cau lac bo Guitar Bach Khoa.',
        'concert',
        'Truong Dai hoc Bach Khoa Ha Noi',
        'So 1 Dai Co Viet',
        'Ha Noi',
        '2026-09-30 18:30:00+07',
        'https://picsum.photos/seed/gvc-show-12/1400/500',
        'published',
        true
      )
      RETURNING id
    `);

    const eventId = eventRes.rows[0].id;

    // Thêm các combo vé
    await pool.query(`
      INSERT INTO ticket_types (id, event_id, name, description, price, total_quantity, max_per_order)
      VALUES 
        ('tt-combo1', $1, 'Silver Mirage', 'Móc khoá + Quạt + Sổ tay (Early Bird: 16 - 19/09)', 88000, 500, 10),
        ('tt-combo2', $1, 'Golden Persona', 'Móc khoá + Quạt + Khăn Bandana + Sổ tay (Early Bird: 16 - 19/09)', 119000, 300, 10)
    `, [eventId]);

    console.log('Seed success!');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    process.exit(0);
  }
}

initDB();
