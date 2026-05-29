import * as db from '../db.js';

/**
 * Register a new product in inventory
 */
export async function createProduct({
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
  status,
  created_by
}) {
  const queryText = `
    INSERT INTO products (
      category_id, name, sku, description, product_image, 
      cost_price, selling_price, stock_quantity, min_stock_alert, 
      barcode, brand, status, created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    RETURNING id, category_id, name, sku, description, product_image, 
              cost_price::double precision as cost_price, 
              selling_price::double precision as selling_price, 
              stock_quantity, min_stock_alert, barcode, brand, status, 
              created_by, created_at, updated_at
  `;

  const values = [
    category_id || null,
    name.trim(),
    sku ? sku.trim() : null,
    description ? description.trim() : null,
    product_image || null,
    cost_price || 0,
    selling_price,
    stock_quantity || 0,
    min_stock_alert || 5,
    barcode ? barcode.trim() : null,
    brand ? brand.trim() : null,
    status || 'active',
    created_by
  ];

  const result = await db.query(queryText, values);
  return result.rows[0];
}

/**
 * Retrieve all products in catalog joined with category titles and creator names
 */
export async function findAllProducts() {
  const queryText = `
    SELECT p.id, p.category_id, p.name, p.sku, p.description, p.product_image,
           p.cost_price::double precision as cost_price, 
           p.selling_price::double precision as selling_price, 
           p.stock_quantity, p.min_stock_alert, p.barcode, p.brand, p.status, 
           p.created_by, p.created_at, p.updated_at,
           c.name as category_name,
           u.first_name as creator_first_name, u.last_name as creator_last_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN users u ON p.created_by = u.id
    ORDER BY p.name ASC
  `;
  const result = await db.query(queryText);
  return result.rows;
}

/**
 * Find a specific product by ID
 */
export async function findProductById(id) {
  const queryText = `
    SELECT id, category_id, name, sku, description, product_image,
           cost_price::double precision as cost_price, 
           selling_price::double precision as selling_price, 
           stock_quantity, min_stock_alert, barcode, brand, status, 
           created_by, created_at, updated_at
    FROM products
    WHERE id = $1
  `;
  const result = await db.query(queryText, [id]);
  return result.rows[0] || null;
}

/**
 * Find a product by SKU (case-insensitive check)
 */
export async function findProductBySku(sku) {
  if (!sku) return null;
  const queryText = `
    SELECT id, category_id, name, sku, description, product_image,
           cost_price::double precision as cost_price, 
           selling_price::double precision as selling_price, 
           stock_quantity, min_stock_alert, barcode, brand, status, 
           created_by, created_at, updated_at
    FROM products
    WHERE LOWER(sku) = $1
  `;
  const result = await db.query(queryText, [sku.toLowerCase().trim()]);
  return result.rows[0] || null;
}

/**
 * Update an existing product record
 */
export async function updateProduct(id, {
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
}) {
  const queryText = `
    UPDATE products
    SET category_id = $1, name = $2, sku = $3, description = $4, product_image = $5,
        cost_price = $6, selling_price = $7, stock_quantity = $8, min_stock_alert = $9,
        barcode = $10, brand = $11, status = $12, updated_at = CURRENT_TIMESTAMP
    WHERE id = $13
    RETURNING id, category_id, name, sku, description, product_image, 
              cost_price::double precision as cost_price, 
              selling_price::double precision as selling_price, 
              stock_quantity, min_stock_alert, barcode, brand, status, 
              created_by, created_at, updated_at
  `;

  const values = [
    category_id || null,
    name.trim(),
    sku ? sku.trim() : null,
    description ? description.trim() : null,
    product_image || null,
    cost_price || 0,
    selling_price,
    stock_quantity || 0,
    min_stock_alert || 5,
    barcode ? barcode.trim() : null,
    brand ? brand.trim() : null,
    status || 'active',
    id
  ];

  const result = await db.query(queryText, values);
  return result.rows[0];
}

/**
 * Delete a product from inventory catalog
 */
export async function deleteProduct(id) {
  const queryText = 'DELETE FROM products WHERE id = $1 RETURNING id';
  const result = await db.query(queryText, [id]);
  return result.rowCount > 0;
}
