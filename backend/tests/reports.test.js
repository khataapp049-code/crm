// Executive Dashboard & GST Reporting Unit Tests
const test = require('node:test');
const assert = require('node:assert');
const { getDb } = require('../src/db');
const { getExecutiveDashboardMetrics, getSalesTaxReport } = require('../src/services/reportService');

getDb();

test('Reports: Executive Dashboard KPIs and Trends', () => {
  const metrics = getExecutiveDashboardMetrics();
  
  assert.ok(metrics.kpis);
  assert.ok(metrics.kpis.total_revenue > 0);
  assert.ok(metrics.kpis.total_orders > 0);
  assert.ok(metrics.kpis.aov > 0);
  assert.ok(metrics.channel_split.length > 0);
  assert.ok(metrics.top_products.length > 0);
  assert.ok(metrics.recent_orders.length > 0);
});

test('Reports: Sales Tax & GST Category Summary', () => {
  const taxReport = getSalesTaxReport();

  assert.ok(taxReport.totals.total_orders > 0);
  assert.ok(taxReport.totals.net_sales > 0);
  assert.ok(taxReport.payment_breakdown.length > 0);
  assert.ok(taxReport.category_summary.length > 0);
});
