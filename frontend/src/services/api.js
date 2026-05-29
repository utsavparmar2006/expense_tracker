const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

/**
 * Helper to make HTTP requests with JSON headers and cross-origin credentials (for cookies)
 */
async function request(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
    credentials: 'include', // Always send and receive cookies (JWT Refresh token) cross-origin
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));
    
    if (!response.ok) {
      const errorMsg = data.error || `HTTP error! status: ${response.status}`;
      throw new Error(errorMsg);
    }
    
    return data;
  } catch (error) {
    if (!options.suppressErrorLog) {
      console.error(`API service request to ${endpoint} failed:`, error);
    }
    throw error;
  }
}

/**
 * Authentication endpoints wrapper
 */
export const authService = {
  /**
   * Log in user using email and password
   */
  async login(email, password) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  /**
   * Register a new user account
   */
  async register({ firstName, lastName, email, phone, role, password, profileImage }) {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName || null,
        email,
        phone: phone || null,
        role: role || 'employee',
        password,
        profile_image: profileImage || null,
      }),
    });
  },

  /**
   * Request silent refresh using secure cookie to get a new access token
   */
  async refresh() {
    return request('/auth/refresh', {
      method: 'POST',
      suppressErrorLog: true
    });
  },

  /**
   * Clear secure refresh cookies in browser
   */
  async logout() {
    return request('/auth/logout', {
      method: 'POST',
    });
  },

  /**
   * Fetch current user profile details using active in-memory access token
   */
  async getProfile(accessToken) {
    return request('/auth/profile', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });
  },

  /**
   * Update current user profile details using active access token
   */
  async updateProfile(accessToken, { firstName, lastName, phone, profileImage }) {
    return request('/auth/profile', {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName || null,
        phone: phone || null,
        profile_image: profileImage || null,
      }),
    });
  },

  /**
   * Product Category API operations
   */
  categoryService: {
    async getAll(accessToken) {
      return request('/categories', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async create(accessToken, { name, description, imageUrl }) {
      return request('/categories', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ name, description, image_url: imageUrl }),
      });
    },
    async update(accessToken, id, { name, description, imageUrl }) {
      return request(`/categories/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ name, description, image_url: imageUrl }),
      });
    },
    async delete(accessToken, id) {
      return request(`/categories/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
  },

  /**
   * Product Inventory API operations
   */
  productService: {
    async getAll(accessToken) {
      return request('/products', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async create(accessToken, productData) {
      return request('/products', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          category_id: productData.categoryId || null,
          name: productData.name,
          sku: productData.sku || null,
          description: productData.description || null,
          product_image: productData.productImage || null,
          cost_price: productData.costPrice || 0,
          selling_price: productData.sellingPrice,
          stock_quantity: productData.stockQuantity || 0,
          min_stock_alert: productData.minStockAlert || 5,
          barcode: productData.barcode || null,
          brand: productData.brand || null,
          status: productData.status || 'active'
        }),
      });
    },
    async update(accessToken, id, productData) {
      return request(`/products/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          category_id: productData.categoryId || null,
          name: productData.name,
          sku: productData.sku || null,
          description: productData.description || null,
          product_image: productData.productImage || null,
          cost_price: productData.costPrice || 0,
          selling_price: productData.sellingPrice,
          stock_quantity: productData.stockQuantity || 0,
          min_stock_alert: productData.minStockAlert || 5,
          barcode: productData.barcode || null,
          brand: productData.brand || null,
          status: productData.status || 'active'
        }),
      });
    },
    async delete(accessToken, id) {
      return request(`/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
  },
};
