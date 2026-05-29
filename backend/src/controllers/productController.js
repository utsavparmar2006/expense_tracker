import * as Product from '../models/productModel.js';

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
