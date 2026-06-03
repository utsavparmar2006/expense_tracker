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

  /**
   * Customer CRM API operations
   */
  customerService: {
    async getAll(accessToken) {
      return request('/customers', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async create(accessToken, customerData) {
      return request('/customers', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          first_name: customerData.firstName,
          last_name: customerData.lastName || null,
          email: customerData.email || null,
          phone: customerData.phone || null,
          address: customerData.address || null,
          city: customerData.city || null,
          state: customerData.state || null,
          country: customerData.country || null,
          postal_code: customerData.postalCode || null
        }),
      });
    },
    async update(accessToken, id, customerData) {
      return request(`/customers/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          first_name: customerData.firstName,
          last_name: customerData.lastName || null,
          email: customerData.email || null,
          phone: customerData.phone || null,
          address: customerData.address || null,
          city: customerData.city || null,
          state: customerData.state || null,
          country: customerData.country || null,
          postal_code: customerData.postalCode || null
        }),
      });
    },
    async delete(accessToken, id) {
      return request(`/customers/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
  },

  /**
   * Order and Invoicing API operations
   */
  orderService: {
    async getAll(accessToken) {
      return request('/orders', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async getById(accessToken, id) {
      return request(`/orders/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async create(accessToken, orderData) {
      return request('/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          customer_id: orderData.customerId || null,
          subtotal: orderData.subtotal || 0,
          tax_amount: orderData.taxAmount || 0,
          discount_amount: orderData.discountAmount || 0,
          shipping_charge: orderData.shippingCharge || 0,
          total_amount: orderData.totalAmount,
          payment_method: orderData.paymentMethod || 'Cash',
          payment_status: orderData.paymentStatus || 'pending',
          order_status: orderData.orderStatus || 'pending',
          notes: orderData.notes || null,
          items: orderData.items
        }),
      });
    },
    async updateStatus(accessToken, id, { orderStatus, paymentStatus }) {
      return request(`/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          order_status: orderStatus,
          payment_status: paymentStatus
        }),
      });
    },
    async delete(accessToken, id) {
      return request(`/orders/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
  },

  /**
   * Corporate Expense & Category API operations
   */
  expenseService: {
    async getAllCategories(accessToken) {
      return request('/expenses/categories', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async createCategory(accessToken, { name, description }) {
      return request('/expenses/categories', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ name, description }),
      });
    },
    async deleteCategory(accessToken, id) {
      return request(`/expenses/categories/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async getAll(accessToken) {
      return request('/expenses', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async getById(accessToken, id) {
      return request(`/expenses/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async create(accessToken, expenseData) {
      return request('/expenses', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          expense_category_id: expenseData.expenseCategoryId || null,
          title: expenseData.title,
          description: expenseData.description || null,
          amount: expenseData.amount,
          expense_date: expenseData.expenseDate,
          payment_method: expenseData.paymentMethod || 'Cash',
          receipt_image: expenseData.receiptImage || null,
          vendor_name: expenseData.vendorName || null,
          status: expenseData.status || 'approved'
        }),
      });
    },
    async update(accessToken, id, expenseData) {
      return request(`/expenses/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          expense_category_id: expenseData.expenseCategoryId || null,
          title: expenseData.title,
          description: expenseData.description || null,
          amount: expenseData.amount,
          expense_date: expenseData.expenseDate,
          payment_method: expenseData.paymentMethod || 'Cash',
          receipt_image: expenseData.receiptImage || null,
          vendor_name: expenseData.vendorName || null,
          status: expenseData.status || 'approved'
        }),
      });
    },
    async delete(accessToken, id) {
      return request(`/expenses/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
  },
  incomeService: {
    async getAll(accessToken) {
      return request('/income', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async getById(accessToken, id) {
      return request(`/income/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async create(accessToken, incomeData) {
      return request('/income', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          order_id: incomeData.orderId || null,
          source: incomeData.source,
          amount: incomeData.amount,
          income_date: incomeData.incomeDate,
          payment_method: incomeData.paymentMethod || 'Cash',
          notes: incomeData.notes || null
        }),
      });
    },
    async update(accessToken, id, incomeData) {
      return request(`/income/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          order_id: incomeData.orderId || null,
          source: incomeData.source,
          amount: incomeData.amount,
          income_date: incomeData.incomeDate,
          payment_method: incomeData.paymentMethod || 'Cash',
          notes: incomeData.notes || null
        }),
      });
    },
    async delete(accessToken, id) {
      return request(`/income/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
  },
  employeeService: {
    async getAll(accessToken) {
      return request('/employees', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async create(accessToken, employeeData) {
      return request('/employees', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          first_name: employeeData.firstName,
          last_name: employeeData.lastName || null,
          email: employeeData.email,
          phone: employeeData.phone || null,
          password: employeeData.password,
          role: employeeData.role || 'employee',
          department: employeeData.department || 'Operations',
          salary: employeeData.salary ? parseFloat(employeeData.salary) : 0,
          hire_date: employeeData.hireDate || null,
          profile_image: employeeData.profileImage || null
        }),
      });
    },
    async update(accessToken, id, employeeData) {
      return request(`/employees/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          first_name: employeeData.firstName,
          last_name: employeeData.lastName || null,
          phone: employeeData.phone || null,
          role: employeeData.role,
          department: employeeData.department,
          salary: employeeData.salary ? parseFloat(employeeData.salary) : 0,
          hire_date: employeeData.hireDate,
          is_active: employeeData.isActive,
          profile_image: employeeData.profileImage || null
        }),
      });
    },
    async delete(accessToken, id) {
      return request(`/employees/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
  },
  taskService: {
    async getAll(accessToken) {
      return request('/tasks', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
    async create(accessToken, taskData) {
      return request('/tasks', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          title: taskData.title,
          description: taskData.description || null,
          status: taskData.status || 'todo',
          priority: taskData.priority || 'medium',
          due_date: taskData.dueDate || null,
          assigned_to: taskData.assignedTo || null,
        }),
      });
    },
    async update(accessToken, id, taskData) {
      return request(`/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          title: taskData.title,
          description: taskData.description,
          status: taskData.status,
          priority: taskData.priority,
          due_date: taskData.dueDate,
          assigned_to: taskData.assignedTo,
        }),
      });
    },
    async delete(accessToken, id) {
      return request(`/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
  },
  reportService: {
    async getSummary(accessToken) {
      return request('/reports/summary', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
    },
  },
};
