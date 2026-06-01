import * as Product from '../models/productModel.js';
import { createExpense } from '../models/expenseModel.js';
import * as db from '../db.js';

/**
 * Retrieve all product ledger listings
 */
export async function getAllProducts(req, res) {
  try {
    const products = await Product.findAllProducts();
    res.status(200).json({
      status: 'success',
      products
    });
  } catch (err) {
    console.error('Failed to retrieve products:', err);
    res.status(500).json({ error: 'Server error retrieving inventory catalog.' });
  }
}

/**
 * Register a new product
 */
export async function createProduct(req, res) {
  const {
    category_id,
    name,
    sku,
    description,
    product_image,
    cost_price,
    selling_price,
    stock_quantity,
    min_stock_alert,
    barcode,
    brand,
    status
  } = req.body;

  // Basic Validations
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Product name is a required field.' });
  }

  if (selling_price === undefined || selling_price === null || isNaN(parseFloat(selling_price))) {
    return res.status(400).json({ error: 'Valid selling price is required.' });
  }

  try {
    // Unique SKU collision check
    if (sku && sku.trim()) {
      const existingSku = await Product.findProductBySku(sku);
      if (existingSku) {
        return res.status(400).json({ error: `A product with the SKU "${sku.trim()}" already exists.` });
      }
    }

    const newProduct = await Product.createProduct({
      category_id: category_id ? parseInt(category_id) : null,
      name,
      sku,
      description,
      product_image,
      cost_price: cost_price ? parseFloat(cost_price) : 0,
      selling_price: parseFloat(selling_price),
      stock_quantity: stock_quantity ? parseInt(stock_quantity) : 0,
      min_stock_alert: min_stock_alert ? parseInt(min_stock_alert) : 5,
      barcode,
      brand,
      status: status || 'active',
      created_by: req.user.id
    });

    // Automatically generate expense if cost_price and stock_quantity are positive
    const initialCost = (cost_price ? parseFloat(cost_price) : 0) * (stock_quantity ? parseInt(stock_quantity) : 0);
    if (initialCost > 0) {
      try {
        // Find the 'Operations' category ID or any category as fallback
        const catRes = await db.query(
          "SELECT id FROM expense_categories WHERE LOWER(name) = 'operations' LIMIT 1"
        );
        let expense_category_id = catRes.rows[0] ? catRes.rows[0].id : null;
        
        // If 'Operations' does not exist, get the first available category
        if (!expense_category_id) {
          const fallbackCatRes = await db.query(
            "SELECT id FROM expense_categories LIMIT 1"
          );
          expense_category_id = fallbackCatRes.rows[0] ? fallbackCatRes.rows[0].id : null;
        }

        // Log the expense
        await createExpense({
          expense_category_id,
          title: `Inventory Stock - ${name.trim()}${sku ? ` (${sku.trim()})` : ''}`,
          description: `Auto-generated operational cost for initial inventory stock of product: ${name.trim()}. Cost per unit: ₹${parseFloat(cost_price).toFixed(2)}, Quantity: ${parseInt(stock_quantity)}.`,
          amount: initialCost,
          expense_date: new Date().toISOString().split('T')[0],
          payment_method: 'Bank Transfer',
          vendor_name: brand ? brand.trim() : 'System Inventory Intake',
          status: 'approved',
          created_by: req.user.id
        });
      } catch (expenseErr) {
        // Log the error but do not block product creation response
        console.error('Failed to auto-generate inventory expense:', expenseErr);
      }
    }

    res.status(201).json({
      status: 'success',
      message: 'Product registered successfully!',
      product: newProduct
    });
  } catch (err) {
    console.error('Failed to create product:', err);
    res.status(500).json({ error: 'Server error creating product record.' });
  }
}

/**
 * Update an existing product record
 */
export async function updateProduct(req, res) {
  const { id } = req.params;
  const {
    category_id,
    name,
    sku,
    description,
    product_image,
    cost_price,
    selling_price,
    stock_quantity,
    min_stock_alert,
    barcode,
    brand,
    status
  } = req.body;

  // Basic Validations
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Product name is a required field.' });
  }

  if (selling_price === undefined || selling_price === null || isNaN(parseFloat(selling_price))) {
    return res.status(400).json({ error: 'Valid selling price is required.' });
  }

  try {
    const product = await Product.findProductById(id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    // Unique SKU collision check
    if (sku && sku.trim()) {
      const existingSku = await Product.findProductBySku(sku);
      if (existingSku && existingSku.id !== parseInt(id)) {
        return res.status(400).json({ error: `Another product with the SKU "${sku.trim()}" already exists.` });
      }
    }

    const updatedProduct = await Product.updateProduct(id, {
      category_id: category_id ? parseInt(category_id) : null,
      name,
      sku,
      description,
      product_image,
      cost_price: cost_price ? parseFloat(cost_price) : 0,
      selling_price: parseFloat(selling_price),
      stock_quantity: stock_quantity ? parseInt(stock_quantity) : 0,
      min_stock_alert: min_stock_alert ? parseInt(min_stock_alert) : 5,
      barcode,
      brand,
      status: status || 'active'
    });

    res.status(200).json({
      status: 'success',
      message: 'Product updated successfully!',
      product: updatedProduct
    });
  } catch (err) {
    console.error('Failed to update product:', err);
    res.status(500).json({ error: 'Server error updating product record.' });
  }
}

/**
 * Delete a product
 */
export async function deleteProduct(req, res) {
  const { id } = req.params;

  try {
    const product = await Product.findProductById(id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const deleted = await Product.deleteProduct(id);
    if (!deleted) {
      return res.status(500).json({ error: 'Failed to delete product.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Product deleted successfully!',
      id: parseInt(id)
    });
  } catch (err) {
    console.error('Failed to delete product:', err);
    res.status(500).json({ error: 'Server error deleting product.' });
  }
}
