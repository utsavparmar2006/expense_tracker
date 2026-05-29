import * as db from '../db.js';

/**
 * Create a new order with line items in a secure transaction
 */
export async function createOrder({
  customer_id,
  order_number,
  subtotal,
  tax_amount,
  discount_amount,
  shipping_charge,
  total_amount,
  payment_method,
  payment_status,
  order_status,
  notes,
  created_by,
  items
}) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Transactional stock checks & deductions for each item
    for (const item of items) {
      if (!item.product_id || !item.quantity || item.quantity <= 0) {
        throw new Error('Invalid order item specifications.');
      }

      // Lock product row to avoid concurrent race conditions
      const prodRes = await client.query(
        'SELECT name, stock_quantity, min_stock_alert FROM products WHERE id = $1 FOR UPDATE',
        [item.product_id]
      );
      const product = prodRes.rows[0];

      if (!product) {
        throw new Error(`Product with ID ${item.product_id} does not exist in inventory.`);
      }

      if (product.stock_quantity < item.quantity) {
        throw new Error(
          `Insufficient stock for product "${product.name}". Available: ${product.stock_quantity}, Requested: ${item.quantity}`
        );
      }

      // Deduct stock quantity
      const newStock = product.stock_quantity - item.quantity;
      await client.query(
        'UPDATE products SET stock_quantity = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [newStock, item.product_id]
      );

      // Write to inventory logs
      const logQuery = `
        INSERT INTO inventory_logs (product_id, previous_stock, new_stock, change_type, notes, updated_by)
        VALUES ($1, $2, $3, 'order_created', $4, $5)
      `;
      const logNotes = `Deducted ${item.quantity} units for Order ${order_number}`;
      await client.query(logQuery, [
        item.product_id,
        product.stock_quantity,
        newStock,
        logNotes,
        created_by || null
      ]);
    }

    // 2. Insert main Order record
    const orderQuery = `
      INSERT INTO orders (
        customer_id, order_number, subtotal, tax_amount, discount_amount, 
        shipping_charge, total_amount, payment_method, payment_status, 
        order_status, notes, created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING id, customer_id, order_number, subtotal::double precision, 
                tax_amount::double precision, discount_amount::double precision, 
                shipping_charge::double precision, total_amount::double precision, 
                payment_method, payment_status, order_status, notes, 
                created_by, created_at, updated_at
    `;
    const orderValues = [
      customer_id || null,
      order_number.trim(),
      subtotal || 0,
      tax_amount || 0,
      discount_amount || 0,
      shipping_charge || 0,
      total_amount,
      payment_method || 'Cash',
      payment_status || 'pending',
      order_status || 'pending',
      notes ? notes.trim() : null,
      created_by || null
    ];
    const orderRes = await client.query(orderQuery, orderValues);
    const newOrder = orderRes.rows[0];

    // 3. Insert Order line items
    const itemInsertQuery = `
      INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
      VALUES ($1, $2, $3, $4, $5)
    `;

    for (const item of items) {
      const totalPrice = item.quantity * item.unit_price;
      await client.query(itemInsertQuery, [
        newOrder.id,
        item.product_id,
        item.quantity,
        item.unit_price,
        totalPrice
      ]);
    }

    await client.query('COMMIT');
    return newOrder;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Retrieve all orders joined with Customer names, creator details and totals
 */
export async function findAllOrders() {
  const queryText = `
    SELECT o.id, o.customer_id, o.order_number, 
           o.subtotal::double precision as subtotal, 
           o.tax_amount::double precision as tax_amount, 
           o.discount_amount::double precision as discount_amount, 
           o.shipping_charge::double precision as shipping_charge, 
           o.total_amount::double precision as total_amount, 
           o.payment_method, o.payment_status, o.order_status, o.notes, 
           o.created_by, o.created_at, o.updated_at,
           c.first_name as customer_first_name, c.last_name as customer_last_name,
           u.first_name as creator_first_name, u.last_name as creator_last_name,
           COALESCE(SUM(oi.quantity), 0)::integer as total_items
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    LEFT JOIN users u ON o.created_by = u.id
    LEFT JOIN order_items oi ON oi.order_id = o.id
    GROUP BY o.id, c.first_name, c.last_name, u.first_name, u.last_name
    ORDER BY o.created_at DESC
  `;
  const result = await db.query(queryText);
  return result.rows;
}

/**
 * Retrieve detailed single Order and its nested line items
 */
export async function findOrderById(id) {
  const orderQuery = `
    SELECT o.id, o.customer_id, o.order_number, 
           o.subtotal::double precision as subtotal, 
           o.tax_amount::double precision as tax_amount, 
           o.discount_amount::double precision as discount_amount, 
           o.shipping_charge::double precision as shipping_charge, 
           o.total_amount::double precision as total_amount, 
           o.payment_method, o.payment_status, o.order_status, o.notes, 
           o.created_by, o.created_at, o.updated_at,
           c.first_name as customer_first_name, c.last_name as customer_last_name,
           c.email as customer_email, c.phone as customer_phone,
           c.address as customer_address, c.city as customer_city,
           c.state as customer_state, c.country as customer_country,
           c.postal_code as customer_postal_code,
           u.first_name as creator_first_name, u.last_name as creator_last_name
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    LEFT JOIN users u ON o.created_by = u.id
    WHERE o.id = $1
  `;
  const orderRes = await db.query(orderQuery, [id]);
  const order = orderRes.rows[0];

  if (!order) return null;

  const itemsQuery = `
    SELECT oi.id, oi.product_id, oi.quantity, 
           oi.unit_price::double precision as unit_price, 
           oi.total_price::double precision as total_price,
           p.name as product_name, p.sku as product_sku
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = $1
    ORDER BY oi.id ASC
  `;
  const itemsRes = await db.query(itemsQuery, [id]);
  order.items = itemsRes.rows;
  return order;
}

/**
 * Securely update order status (restoring stock if order is cancelled)
 */
export async function updateOrderStatus(id, { order_status, payment_status, updated_by }) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // Fetch previous status
    const orderRes = await client.query(
      'SELECT order_number, order_status FROM orders WHERE id = $1 FOR UPDATE',
      [id]
    );
    const order = orderRes.rows[0];

    if (!order) {
      throw new Error('Order not found.');
    }

    // Dynamic Inventory replenishment if order status transitions to 'cancelled'
    if (order_status === 'cancelled' && order.order_status !== 'cancelled') {
      const itemsRes = await client.query(
        'SELECT product_id, quantity FROM order_items WHERE order_id = $1',
        [id]
      );
      const items = itemsRes.rows;

      for (const item of items) {
        if (item.product_id) {
          const prodRes = await client.query(
            'SELECT name, stock_quantity FROM products WHERE id = $1 FOR UPDATE',
            [item.product_id]
          );
          const product = prodRes.rows[0];

          if (product) {
            const restoredStock = product.stock_quantity + item.quantity;
            // Update stock level
            await client.query(
              'UPDATE products SET stock_quantity = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
              [restoredStock, item.product_id]
            );

            // Log restoration
            const logQuery = `
              INSERT INTO inventory_logs (product_id, previous_stock, new_stock, change_type, notes, updated_by)
              VALUES ($1, $2, $3, 'return', $4, $5)
            `;
            const logNotes = `Restored ${item.quantity} units due to Order ${order.order_number} cancellation`;
            await client.query(logQuery, [
              item.product_id,
              product.stock_quantity,
              restoredStock,
              logNotes,
              updated_by || null
            ]);
          }
        }
      }
    }

    // Update statuses
    const updateQuery = `
      UPDATE orders
      SET order_status = $1, payment_status = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING id, customer_id, order_number, subtotal::double precision, 
                tax_amount::double precision, discount_amount::double precision, 
                shipping_charge::double precision, total_amount::double precision, 
                payment_method, payment_status, order_status, notes, 
                created_by, created_at, updated_at
    `;
    const updateRes = await client.query(updateQuery, [order_status, payment_status, id]);
    const updatedOrder = updateRes.rows[0];

    await client.query('COMMIT');
    return updatedOrder;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Hard delete order from ledger (cascades order_items through FK constraints)
 */
export async function deleteOrder(id) {
  const queryText = 'DELETE FROM orders WHERE id = $1 RETURNING id';
  const result = await db.query(queryText, [id]);
  return result.rowCount > 0;
}
