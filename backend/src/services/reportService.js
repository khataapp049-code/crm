// Financial, GST & Sales Analytics Service
const { query, queryOne } = require('../db');

function getExecutiveDashboardMetrics(range = 'all') {
  // Normalize range
  const r = (range || 'all').toLowerCase();
  let dateFilter = '';
  if (r === 'today') {
    dateFilter = "AND date(created_at) = date('now')";
  } else if (r === '7d' || r === 'last 7 days') {
    dateFilter = "AND created_at >= datetime('now', '-7 days')";
  } else if (r === '30d' || r === 'last 30 days') {
    dateFilter = "AND created_at >= datetime('now', '-30 days')";
  } else if (r === 'this month' || r === 'month') {
    dateFilter = "AND created_at >= date('now', 'start of month')";
  }

  // 1. Overall Revenue & Orders (filtered by range if specified)
  const revenueStats = queryOne(`
    SELECT 
      COALESCE(SUM(total_amount), 0) as total_revenue,
      COUNT(*) as total_orders,
      COALESCE(AVG(total_amount), 0) as aov
    FROM orders 
    WHERE status NOT IN ('CANCELLED', 'RETURNED')
    ${dateFilter}
  `);

  // 2. Today's Revenue & Orders
  const todayStats = queryOne(`
    SELECT 
      COALESCE(SUM(total_amount), 0) as today_revenue,
      COUNT(*) as today_orders
    FROM orders 
    WHERE date(created_at) = date('now')
      AND status NOT IN ('CANCELLED', 'RETURNED')
  `);

  // 3. Online vs Store POS Split
  const channelSplit = query(`
    SELECT 
      channel,
      COUNT(*) as order_count,
      COALESCE(SUM(total_amount), 0) as total_amount
    FROM orders
    WHERE status NOT IN ('CANCELLED', 'RETURNED')
    ${dateFilter}
    GROUP BY channel
  `);

  // 4. Customer Metrics
  const customerStats = queryOne(`
    SELECT 
      COUNT(*) as total_customers,
      SUM(CASE WHEN total_orders > 1 THEN 1 ELSE 0 END) as repeat_customers,
      SUM(CASE WHEN rfm_segment = 'VIP' THEN 1 ELSE 0 END) as vip_customers,
      SUM(CASE WHEN rfm_segment = 'AT_RISK' THEN 1 ELSE 0 END) as at_risk_customers
    FROM customers
  `);

  const repeatRate = customerStats && customerStats.total_customers > 0
    ? ((customerStats.repeat_customers / customerStats.total_customers) * 100).toFixed(1)
    : 0;

  // 5. Low-Stock Alerts
  const lowStockItems = query(`
    SELECT pv.id, pv.sku, pv.title as variant_title, pv.stock_quantity, pv.low_stock_threshold, p.title as product_title, p.image_url
    FROM product_variants pv
    JOIN products p ON pv.product_id = p.id
    WHERE pv.stock_quantity <= pv.low_stock_threshold
    ORDER BY pv.stock_quantity ASC
  `);

  // 6. Top 5 Selling Products
  const oFilter = dateFilter ? dateFilter.replace(/created_at/g, 'o.created_at') : '';
  const topProducts = query(`
    SELECT 
      oi.product_name,
      oi.variant_name,
      SUM(oi.quantity) as units_sold,
      SUM(oi.line_total) as revenue,
      MAX(p.image_url) as image_url
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    LEFT JOIN product_variants pv ON oi.product_variant_id = pv.id
    LEFT JOIN products p ON pv.product_id = p.id
    WHERE o.status NOT IN ('CANCELLED', 'RETURNED')
    ${oFilter}
    GROUP BY oi.product_name, oi.variant_name
    ORDER BY units_sold DESC
    LIMIT 5
  `);

  // 7. Recent 5 Orders
  const recentOrders = query(`
    SELECT o.id, o.order_number, o.channel, o.status, o.payment_method, o.total_amount, o.created_at, c.full_name as customer_name
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    ORDER BY o.created_at DESC
    LIMIT 5
  `);

  // 8. 7-Day Revenue Trend
  const sevenDayTrend = query(`
    SELECT 
      date(created_at) as sale_date,
      COALESCE(SUM(total_amount), 0) as daily_revenue,
      COUNT(*) as daily_orders
    FROM orders
    WHERE created_at >= datetime('now', '-7 days')
      AND status NOT IN ('CANCELLED', 'RETURNED')
    GROUP BY date(created_at)
    ORDER BY sale_date ASC
  `);

  // 9. Best-Selling Grocery Categories
  const topCategories = query(`
    SELECT c.name as category_name, SUM(oi.quantity) as units_sold, SUM(oi.line_total) as revenue
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    JOIN product_variants pv ON oi.product_variant_id = pv.id
    JOIN products p ON pv.product_id = p.id
    JOIN categories c ON p.category_id = c.id
    WHERE o.status NOT IN ('CANCELLED', 'RETURNED')
    ${oFilter}
    GROUP BY c.name
    ORDER BY revenue DESC
  `);

  // 10. Expiring Batches (Within 90 Days)
  const expiringBatches = query(`
    SELECT pv.id, pv.sku, pv.batch_number, pv.expiry_date, pv.stock_quantity, p.title as product_title
    FROM product_variants pv
    JOIN products p ON pv.product_id = p.id
    WHERE pv.expiry_date IS NOT NULL 
      AND pv.expiry_date <= date('now', '+90 days')
      AND pv.stock_quantity > 0
    ORDER BY pv.expiry_date ASC
  `);

  // 11. Pantry Refill Candidates (Purchased 25+ days ago)
  const pantryRefills = query(`
    SELECT c.id as customer_id, c.full_name, c.phone, oi.product_name, MAX(o.created_at) as last_purchased
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    JOIN order_items oi ON o.id = oi.order_id
    WHERE o.status NOT IN ('CANCELLED', 'RETURNED')
      AND o.created_at <= datetime('now', '-25 days')
    GROUP BY c.id, oi.product_name
    ORDER BY last_purchased ASC
    LIMIT 5
  `);

  // 12. Corporate Gifting Enquiries
  const corpStats = queryOne(`
    SELECT COUNT(*) as total_enquiries,
           SUM(CASE WHEN status IN ('NEW', 'CONTACTED', 'QUOTED') THEN 1 ELSE 0 END) as open_enquiries
    FROM corporate_gifting_enquiries
  `);

  return {
    kpis: {
      total_revenue: revenueStats ? revenueStats.total_revenue : 0,
      total_orders: revenueStats ? revenueStats.total_orders : 0,
      aov: revenueStats ? parseFloat(revenueStats.aov.toFixed(2)) : 0,
      today_revenue: todayStats ? todayStats.today_revenue : 0,
      today_orders: todayStats ? todayStats.today_orders : 0,
      total_customers: customerStats ? customerStats.total_customers : 0,
      repeat_rate: parseFloat(repeatRate),
      vip_count: customerStats ? customerStats.vip_customers : 0,
      at_risk_count: customerStats ? customerStats.at_risk_customers : 0,
      low_stock_count: lowStockItems.length,
      corporate_enquiries_count: corpStats ? (corpStats.open_enquiries || 0) : 0
    },
    channel_split: channelSplit,
    top_categories: topCategories,
    expiring_batches: expiringBatches,
    pantry_refills: pantryRefills,
    top_products: topProducts,
    low_stock_items: lowStockItems,
    recent_orders: recentOrders,
    seven_day_trend: sevenDayTrend,
    range: r
  };
}

function getSalesTaxReport({ startDate = null, endDate = null } = {}) {
  let whereClause = "WHERE o.status NOT IN ('CANCELLED', 'RETURNED')";
  const params = [];

  if (startDate) {
    whereClause += " AND date(o.created_at) >= date(?)";
    params.push(startDate);
  }
  if (endDate) {
    whereClause += " AND date(o.created_at) <= date(?)";
    params.push(endDate);
  }

  // Payment Breakdown
  const paymentBreakdown = query(`
    SELECT 
      o.payment_method,
      COUNT(*) as transactions,
      SUM(o.total_amount) as total_amount
    FROM orders o
    ${whereClause}
    GROUP BY o.payment_method
  `, params);

  // Channel Breakdown
  const channelBreakdown = query(`
    SELECT 
      o.channel,
      COUNT(*) as transactions,
      SUM(o.total_amount) as total_amount,
      SUM(o.discount) as total_discounts
    FROM orders o
    ${whereClause}
    GROUP BY o.channel
  `, params);

  // Category Revenue & Estimated GST Breakdown
  // Food items: Edible Oils (5%), Spices & Ghee (5% to 12%), Sweets (5%), Dry Fruits (12%)
  const categorySummary = query(`
    SELECT 
      c.name as category_name,
      SUM(oi.quantity) as total_units,
      SUM(oi.line_total) as gross_sales,
      ROUND(SUM(oi.line_total) * 0.05, 2) as estimated_gst_5pct
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    JOIN product_variants pv ON oi.product_variant_id = pv.id
    JOIN products p ON pv.product_id = p.id
    JOIN categories c ON p.category_id = c.id
    ${whereClause}
    GROUP BY c.name
    ORDER BY gross_sales DESC
  `, params);

  const totals = queryOne(`
    SELECT 
      COUNT(*) as total_orders,
      COALESCE(SUM(total_amount), 0) as net_sales,
      COALESCE(SUM(discount), 0) as total_discounts,
      COALESCE(SUM(tax), 0) as recorded_tax
    FROM orders o
    ${whereClause}
  `, params);

  const netSales = totals ? Number(totals.net_sales || 0) : 0;
  const recordedTax = totals ? Number(totals.recorded_tax || 0) : 0;
  const categoryGst = categorySummary.reduce((sum, c) => sum + Number(c.estimated_gst_5pct || 0), 0);
  const totalGst = recordedTax > 0 ? recordedTax : Math.round(categoryGst * 100) / 100;

  return {
    date_range: { startDate, endDate },
    totals: totals || { total_orders: 0, net_sales: 0, total_discounts: 0, recorded_tax: 0 },
    summary: {
      total_sales: netSales,
      total_gst: totalGst,
      orders_count: totals ? Number(totals.total_orders || 0) : 0,
      total_discounts: totals ? Number(totals.total_discounts || 0) : 0
    },
    payment_breakdown: paymentBreakdown,
    channel_breakdown: channelBreakdown,
    category_summary: categorySummary
  };
}

module.exports = {
  getExecutiveDashboardMetrics,
  getSalesTaxReport
};
