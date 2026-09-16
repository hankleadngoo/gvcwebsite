require('dotenv').config();
const { pool } = require('./src/config/database');

async function migrateTickets() {
  try {
    console.log('Migrating ticket types to new combos...');
    await pool.query("SET client_encoding TO 'UTF8'");
    
    // Delete old order items and orders first
    await pool.query('DELETE FROM order_items');
    await pool.query('DELETE FROM orders');
    
    // Delete old ticket types
    await pool.query('DELETE FROM ticket_types');
    
    // Get the event id
    const eventRes = await pool.query('SELECT id FROM events LIMIT 1');
    if (eventRes.rows.length === 0) {
      console.error('No events found!');
      return;
    }
    const eventId = eventRes.rows[0].id;
    console.log('Event ID:', eventId);
    
    // Insert new combo ticket types
    await pool.query(`
      INSERT INTO ticket_types (id, event_id, name, description, price, total_quantity, max_per_order)
      VALUES 
        ('tt-combo1', $1, 'Combo 1', 'Móc khoá + Quạt + Sổ tay (Early Bird: 16-19/10)', 88000, 500, 10),
        ('tt-combo2', $1, 'Combo 2', 'Móc khoá + Quạt + Khăn Bandana + Sổ tay (Early Bird: 16-19/10)', 119000, 300, 10)
    `, [eventId]);
    
    console.log('Migration success! New combos created.');
    
    // Verify
    const verify = await pool.query('SELECT id, name, description, price, total_quantity FROM ticket_types');
    console.table(verify.rows);
    
  } catch (err) {
    console.error('Migration error:', err);
  } finally {
    process.exit(0);
  }
}

migrateTickets();
