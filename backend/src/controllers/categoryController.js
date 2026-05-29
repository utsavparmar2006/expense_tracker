import * as Category from '../models/categoryModel.js';

/**
 * Get all categories
 */
export async function getAllCategories(req, res) {
  try {
    const categories = await Category.findAllCategories();
    res.status(200).json({
      status: 'success',
      categories
    });
  } catch (err) {
    console.error('Failed to retrieve categories:', err);
    res.status(500).json({ error: 'Server error retrieving product categories.' });
  }
}

/**
 * Create a new category
 */
export async function createCategory(req, res) {
  const { name, description, image_url } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Category name is a required field.' });
  }

  try {
    const existingCategory = await Category.findCategoryByName(name);
    if (existingCategory) {
      return res.status(400).json({ error: 'A category with this name already exists.' });
    }

    const newCategory = await Category.createCategory({
      name,
      description,
      image_url,
      created_by: req.user.id
    });

    res.status(201).json({
      status: 'success',
      message: 'Product category created successfully!',
      category: newCategory
    });
  } catch (err) {
    console.error('Failed to create category:', err);
    res.status(500).json({ error: 'Server error creating product category.' });
  }
}

/**
 * Update an existing category
 */
export async function updateCategory(req, res) {
  const { id } = req.params;
  const { name, description, image_url } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Category name is a required field.' });
  }

  try {
    const category = await Category.findCategoryById(id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    // Check name collision with other categories
    const nameCollision = await Category.findCategoryByName(name);
    if (nameCollision && nameCollision.id !== parseInt(id)) {
      return res.status(400).json({ error: 'Another category with this name already exists.' });
    }

    const updatedCategory = await Category.updateCategory(id, { name, description, image_url });

    res.status(200).json({
      status: 'success',
      message: 'Category updated successfully!',
      category: updatedCategory
    });
  } catch (err) {
    console.error('Failed to update category:', err);
    res.status(500).json({ error: 'Server error updating category.' });
  }
}

/**
 * Delete a category
 */
export async function deleteCategory(req, res) {
  const { id } = req.params;

  try {
    const category = await Category.findCategoryById(id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    const deleted = await Category.deleteCategory(id);
    if (!deleted) {
      return res.status(500).json({ error: 'Failed to delete category.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Category deleted successfully!',
      id: parseInt(id)
    });
  } catch (err) {
    console.error('Failed to delete category:', err);
    res.status(500).json({ error: 'Server error deleting category.' });
  }
}
