import * as db from '../db.js';

/**
 * Compile aggregate reports and analytics (Admin and Manager only)
 */
export async function getReportSummary(req, res) {
  // Role gate: Only admins and managers can view reports
  if (req.user?.role !== 'admin' && req.user?.role !== 'manager') {
    return res.status(403).json({ 
      error: 'Forbidden. Executive analytics and payroll summary metrics are gated from employee accounts.' 
    });
  }

  try {
    // 1. Financial totals (incomes and approved expenses)
    const incomeTotalRes = await db.query('SELECT COALESCE(SUM(amount), 0)::double precision as total FROM income');
    const expenseTotalRes = await db.query("SELECT COALESCE(SUM(amount), 0)::double precision as total FROM expenses WHERE status = 'approved'");
    
    const totalIncome = incomeTotalRes.rows[0].total;
    const totalExpense = expenseTotalRes.rows[0].total;
    const netProfit = totalIncome - totalExpense;

    // 2. Financial time-series breakdowns (by month)
    const incomeSeriesRes = await db.query(`
      SELECT TO_CHAR(income_date, 'YYYY-MM') as month, SUM(amount)::double precision as amount
      FROM income
      GROUP BY TO_CHAR(income_date, 'YYYY-MM')
      ORDER BY month ASC
    `);

    const expenseSeriesRes = await db.query(`
      SELECT TO_CHAR(expense_date, 'YYYY-MM') as month, SUM(amount)::double precision as amount
      FROM expenses
      WHERE status = 'approved'
      GROUP BY TO_CHAR(expense_date, 'YYYY-MM')
      ORDER BY month ASC
    `);

    // 3. Category-wise expense allocations
    const expenseCategoriesRes = await db.query(`
      SELECT COALESCE(ec.name, 'Operations') as category, SUM(e.amount)::double precision as amount
      FROM expenses e
      LEFT JOIN expense_categories ec ON e.expense_category_id = ec.id
      WHERE e.status = 'approved'
      GROUP BY ec.name
      ORDER BY amount DESC
    `);

    // 4. Inventory stats
    const productStatsRes = await db.query(`
      SELECT 
        COUNT(*)::integer as total_products,
        COUNT(CASE WHEN stock_quantity <= min_stock_alert AND stock_quantity > 0 THEN 1 END)::integer as low_stock,
        COUNT(CASE WHEN stock_quantity <= 0 THEN 1 END)::integer as out_of_stock
      FROM products
    `);

    const topSellingProductsRes = await db.query(`
      SELECT p.name, p.sku, SUM(oi.quantity)::integer as units_sold, SUM(oi.total_price)::double precision as revenue
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE p.name IS NOT NULL
      GROUP BY p.name, p.sku
      ORDER BY units_sold DESC
      LIMIT 5
    `);

    // 5. Customer leaderboard
    const topCustomersRes = await db.query(`
      SELECT c.id, c.first_name, c.last_name, c.email, COUNT(o.id)::integer as order_count, SUM(o.total_amount)::double precision as total_spend
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      WHERE c.id IS NOT NULL
      GROUP BY c.id, c.first_name, c.last_name, c.email
      ORDER BY total_spend DESC
      LIMIT 5
    `);

    // 6. HR & Payroll summary
    const hrSummaryRes = await db.query(`
      SELECT department, COUNT(*)::integer as employee_count, SUM(salary)::double precision as total_payroll
      FROM users
      WHERE role = 'employee' OR role = 'manager'
      GROUP BY department
      ORDER BY total_payroll DESC
    `);

    // 7. Tasks operational metrics
    const taskStatsRes = await db.query(`
      SELECT status, COUNT(*)::integer as count
      FROM tasks
      GROUP BY status
    `);

    // Format response
    res.status(200).json({
      status: 'success',
      data: {
        financials: {
          totalIncome,
          totalExpense,
          netProfit,
          monthlyIncomeSeries: incomeSeriesRes.rows,
          monthlyExpenseSeries: expenseSeriesRes.rows,
        },
        expensesByCategory: expenseCategoriesRes.rows,
        inventory: {
          stats: productStatsRes.rows[0] || { total_products: 0, low_stock: 0, out_of_stock: 0 },
          topProducts: topSellingProductsRes.rows
        },
        customers: topCustomersRes.rows,
        hr: hrSummaryRes.rows,
        tasks: taskStatsRes.rows
      }
    });

  } catch (err) {
    console.error('Failed to compile reports summary:', err);
    res.status(500).json({ error: 'Server error generating business reports.' });
  }
}
