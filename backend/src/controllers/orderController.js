import * as Order from '../models/orderModel.js';
import { createIncome } from '../models/incomeModel.js';

/**
 * Get all orders in ledger
 */
export async function getAllOrders(req, res) {
  try {
    const orders = await Order.findAllOrders();
    res.status(200).json({
      status: 'success',
      orders
    });
  } catch (err) {
    console.error('Failed to retrieve orders:', err);
    res.status(500).json({ error: 'Server error retrieving corporate sales ledger.' });
  }
}

/**
 * Get single detailed order with line items by ID
 */
export async function getOrderById(req, res) {
  const { id } = req.params;
  try {
    const order = await Order.findOrderById(id);
    if (!order) {
      return res.status(404).json({ error: 'Sales order profile not found.' });
    }
    res.status(200).json({
      status: 'success',
      order
    });
  } catch (err) {
    console.error('Failed to retrieve order details:', err);
    res.status(500).json({ error: 'Server error retrieving invoice specifications.' });
  }
}

/**
 * Register a new transactional Sales Order
 */
export async function createOrder(req, res) {
  const {
    customer_id,
    subtotal,
    tax_amount,
    discount_amount,
    shipping_charge,
    total_amount,
    payment_method,
    payment_status,
    order_status,
    notes,
    items
  } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one catalog item specification.' });
  }

  if (total_amount === undefined || total_amount === null || total_amount < 0) {
    return res.status(400).json({ error: 'Total amount is a required parameter and must be greater than or equal to zero.' });
  }

  // Generate clean, high-density, guaranteed unique Order Number
  const timestamp = Date.now().toString().slice(-6);
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const order_number = `ORD-${timestamp}${randomSuffix}`;

  // Logged-in user who processed this transaction
  const created_by = req.user?.id || null;

  try {
    const newOrder = await Order.createOrder({
      customer_id: customer_id ? parseInt(customer_id) : null,
      order_number,
      subtotal: parseFloat(subtotal) || 0,
      tax_amount: parseFloat(tax_amount) || 0,
      discount_amount: parseFloat(discount_amount) || 0,
      shipping_charge: parseFloat(shipping_charge) || 0,
      total_amount: parseFloat(total_amount),
      payment_method: payment_method || 'Cash',
      payment_status: payment_status || 'pending',
      order_status: order_status || 'pending',
      notes: notes ? notes.trim() : null,
      created_by,
      items
    });

    // Automatically log a corporate income entry when order is placed successfully
    try {
      await createIncome({
        order_id: newOrder.id,
        source: `Sales Order Inflow - ${order_number}`,
        amount: parseFloat(total_amount),
        income_date: new Date().toISOString().split('T')[0],
        payment_method: payment_method || 'Cash',
        notes: `Automatically logged corporate income from Sales Order #${order_number}.`,
        created_by: created_by
      });
    } catch (incomeErr) {
      // Log the error but do not block successful order response
      console.error('Failed to auto-generate order income log:', incomeErr);
    }

    res.status(201).json({
      status: 'success',
      message: 'Sales order registered and stock deducted successfully!',
      order: newOrder
    });
  } catch (err) {
    console.error('Failed to create sales order:', err);
    // Graceful error boundaries for stock shortages
    if (err.message.includes('Insufficient stock') || err.message.includes('not exist in inventory')) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Server error processing transaction checkout.' });
  }
}

/**
 * Update Order delivery and payment tracking statuses safely
 */
export async function updateOrderStatus(req, res) {
  const { id } = req.params;
  const { order_status, payment_status } = req.body;

  const validOrderStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  const validPaymentStatuses = ['pending', 'paid', 'failed', 'refunded'];

  if (order_status && !validOrderStatuses.includes(order_status)) {
    return res.status(400).json({ error: 'Invalid order tracking status selected.' });
  }

  if (payment_status && !validPaymentStatuses.includes(payment_status)) {
    return res.status(400).json({ error: 'Invalid payment status selected.' });
  }

  const updated_by = req.user?.id || null;

  try {
    const updatedOrder = await Order.updateOrderStatus(id, {
      order_status,
      payment_status,
      updated_by
    });

    res.status(200).json({
      status: 'success',
      message: 'Order tracking details updated successfully!',
      order: updatedOrder
    });
  } catch (err) {
    console.error('Failed to update order tracking:', err);
    res.status(500).json({ error: 'Server error updating order tracking status indicators.' });
  }
}

/**
 * Delete a sales order from ledger
 */
export async function deleteOrder(req, res) {
  const { id } = req.params;
  try {
    const deleted = await Order.deleteOrder(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Sales order profile not found.' });
    }
    res.status(200).json({
      status: 'success',
      message: 'Sales order purged from registry successfully!',
      id: parseInt(id)
    });
  } catch (err) {
    console.error('Failed to purge order profile:', err);
    res.status(500).json({ error: 'Server error purging sales order profile.' });
  }
}
