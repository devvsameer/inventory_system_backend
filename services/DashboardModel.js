import pool from "../config/db.js";

// "Today" and the daily chart follow the shop's timezone, not the server's.
const TIMEZONE = process.env.APP_TIMEZONE || "Asia/Kolkata";

export async function getDashboardStats() {
  const [today, products, week, recent, lowItems] = await Promise.all([
    pool.query(
      `SELECT COALESCE(SUM(total), 0) AS sales, COUNT(*)::int AS invoices
       FROM invoices
       WHERE (created_at AT TIME ZONE $1)::date = (now() AT TIME ZONE $1)::date`,
      [TIMEZONE]
    ),

    pool.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE stock <= low_stock_threshold)::int AS low_stock,
              COUNT(*) FILTER (WHERE stock = 0)::int AS out_of_stock
       FROM products`
    ),

    pool.query(
      `SELECT to_char(days.day, 'YYYY-MM-DD') AS day,
              COALESCE(SUM(invoices.total), 0) AS sales
       FROM (SELECT ((now() AT TIME ZONE $1)::date - n) AS day
             FROM generate_series(0, 6) AS n) AS days
       LEFT JOIN invoices
         ON (invoices.created_at AT TIME ZONE $1)::date = days.day
       GROUP BY days.day
       ORDER BY days.day`,
      [TIMEZONE]
    ),

    pool.query(
      `SELECT invoice_number, created_at, payment_method, total,
              (SELECT COUNT(*) FROM invoice_items
               WHERE invoice_items.invoice_id = invoices.id)::int AS items_count
       FROM invoices
       ORDER BY created_at DESC, id DESC
       LIMIT 5`
    ),

    pool.query(
      `SELECT sku, name, stock, low_stock_threshold
       FROM products
       WHERE stock <= low_stock_threshold
       ORDER BY stock ASC, id ASC
       LIMIT 5`
    ),
  ]);

  return {
    today: today.rows[0],
    products: products.rows[0],
    sales_last_7_days: week.rows,
    recent_invoices: recent.rows,
    low_stock_items: lowItems.rows,
  };
}
