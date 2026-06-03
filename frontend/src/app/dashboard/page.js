'use client';

import React, { useState, useEffect } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute.js';
import { useAuth } from '../../context/AuthContext.js';
import { authService } from '../../services/api.js';
import { 
  X,
  Plus,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Inventory,
  Lock,
  ShieldCheck,
  Key,
  RefreshCw,
  Info,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';

export default function Dashboard() {
  const { user, logout, accessToken, updateProfile } = useAuth();
  
  // Navigation State
  const [currentTab, setCurrentTab] = useState('dashboard'); // 'dashboard', 'products', 'categories', 'orders', 'expenses', 'income', 'employees', 'tasks', 'reports', 'settings'

  // Centralized Application State
  const [expenses, setExpenses] = useState([]);
  const [expensesLoading, setExpensesLoading] = useState(false);
  const [expenseSearch, setExpenseSearch] = useState('');
  const [expenseCategories, setExpenseCategories] = useState([]);
  const [expenseCategoriesLoading, setExpenseCategoriesLoading] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null); // holds expense object if editing, null if adding
  const [expenseForm, setExpenseForm] = useState({
    title: '',
    expenseCategoryId: '',
    description: '',
    amount: '',
    expenseDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Cash',
    receiptImage: '',
    vendorName: '',
    status: 'approved'
  });
  const [expenseError, setExpenseError] = useState('');
  const [submittingExpense, setSubmittingExpense] = useState(false);
  const [isExpenseDeleteModalOpen, setIsExpenseDeleteModalOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(false);
  const [receiptImageFile, setReceiptImageFile] = useState(null);
  const [receiptImagePreview, setReceiptImagePreview] = useState(null);

  const [incomes, setIncomes] = useState([]);
  const [incomesLoading, setIncomesLoading] = useState(false);
  const [incomeSearch, setIncomeSearch] = useState('');
  const [editingIncome, setEditingIncome] = useState(null);
  const [incomeForm, setIncomeForm] = useState({
    source: '',
    amount: '',
    incomeDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Cash',
    notes: '',
    orderId: ''
  });
  const [incomeError, setIncomeError] = useState('');
  const [submittingIncome, setSubmittingIncome] = useState(false);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [isIncomeDeleteModalOpen, setIsIncomeDeleteModalOpen] = useState(false);
  const [incomeToDelete, setIncomeToDelete] = useState(null);
  const [deletingIncome, setDeletingIncome] = useState(false);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null); // holds detailed invoice order object
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isOrderStatusModalOpen, setIsOrderStatusModalOpen] = useState(false);
  const [orderToUpdateStatus, setOrderToUpdateStatus] = useState(null);
  const [statusForm, setStatusForm] = useState({ orderStatus: 'pending', paymentStatus: 'pending' });
  const [isOrderDeleteModalOpen, setIsOrderDeleteModalOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [deletingOrder, setDeletingOrder] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [checkoutForm, setCheckoutForm] = useState({
    customerId: '',
    items: [{ product_id: '', quantity: 1, unit_price: 0 }],
    paymentMethod: 'Cash',
    notes: '',
    discountAmount: 0,
    shippingCharge: 0,
    paymentStatus: 'pending',
    orderStatus: 'pending'
  });

  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [taskSearch, setTaskSearch] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    dueDate: '',
    assignedTo: ''
  });
  const [taskError, setTaskError] = useState('');
  const [submittingTask, setSubmittingTask] = useState(false);
  const [isTaskDeleteModalOpen, setIsTaskDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deletingTask, setDeletingTask] = useState(false);

  const [reportsData, setReportsData] = useState(null);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState('');

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // holds product object if editing, null if adding
  const [productForm, setProductForm] = useState({
    name: '',
    sku: '',
    description: '',
    costPrice: '',
    sellingPrice: '',
    stockQuantity: '',
    minStockAlert: '',
    barcode: '',
    brand: '',
    status: 'active',
    categoryId: ''
  });
  const [productImageFile, setProductImageFile] = useState(null);
  const [productImagePreview, setProductImagePreview] = useState(null);
  const [productError, setProductError] = useState('');
  const [submittingProduct, setSubmittingProduct] = useState(false);
  const [isProductDeleteModalOpen, setIsProductDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(false);

  // Customers Module States
  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null); // holds customer object if editing, null if adding
  const [customerForm, setCustomerForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: ''
  });
  const [customerError, setCustomerError] = useState('');
  const [submittingCustomer, setSubmittingCustomer] = useState(false);
  const [isCustomerDeleteModalOpen, setIsCustomerDeleteModalOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [deletingCustomer, setDeletingCustomer] = useState(false);

  // Employees Module States
  const [employees, setEmployees] = useState([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [isEmployeeDeleteModalOpen, setIsEmployeeDeleteModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [employeeForm, setEmployeeForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: 'employee',
    department: 'Operations',
    salary: '',
    hireDate: new Date().toISOString().split('T')[0],
    isActive: true,
    profileImage: ''
  });
  const [employeeError, setEmployeeError] = useState('');
  const [submittingEmployee, setSubmittingEmployee] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [deletingEmployee, setDeletingEmployee] = useState(false);

  // Modal Open/Close States
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  // Form Fields States
  const [orderForm, setOrderForm] = useState({ customer: '', amount: '', status: 'PAID' });

  // Custom mock product images for visual excellence
  const mockProductImages = [
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDfDHlVe2i6-aP7uyQlCYVbSdh7ytANiOKxw1WwKHUDtTiGvLFLfzKaus4e5aUJIWD1qhUyPQG6S0sv6E0absF1wKm0SgTgaqwLO_Ld5bl8b0KXEQQA2luJVbTw-kxPNi7IFWXA2JOXn2UAutZKlAf1wb9daDL5Wu4pFHAgPUYk23OEkxdW8boiiuYruVBQN3c9nkgoGI8NqYXD1OsAk7FVWXWgpZ7py-p1u3qVrB1xv0zK9ubuqTXApSsFaJUYgYHPRckg8NfzP6k',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAv565Bs2tfdUeSfDdlQoreJxL_EMnnY0pT0Uy5uTTnnSJcAz9n6iCqkaK9we8JMEoz7i7Jsz4mWs-ZGXBJjKAHAG9Zoj7UqrZNOItYMBGaBM6HONRlmFc8t7Bcih4aFaAdlVOUnjDT0TqneDgSg1eJkahCzEu8W1SHL5jJXuAOY3uaj8PJdzfp5s9I1l_r7NEvf9C4iuZAxws63Kr6_C57-8qr5fkQRL8rDaJMeWCi4eMlwyC9YJ6n27TumgTLKiYy8mbvVGFwGlI',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCweC8q419piV5sbDHvIpD_nRx9KXRe92J0ZfqRMnLSINe3xBTUY2jsnfzG-RtenRuSEi_g8lDXl6_ftkx9NaMIv1VdysbSNkudXp2p0Y_TYpYPzOsLMZU5HbvQROp_8PtAZx3CEcfKJXUqxs41tA6HSY8acWgYHIaWSb8Be8xq8ds8vCBrvWorwXsighwtSiO7M_MhI72stSbAIdOWKcPPH3WfKYOAENjqOKDCs2woQ3TrFDr_o4fJS9El8kNQZSIRHgwnAQ7e8fc',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDfDcl76jynz49_EvHOyRTRAfVLUEJiIh8MoupQKWzDYt49rRrbA8CMNGm3G_gYbKlUCIig_tfqepBvMAd75KCIhSJgj3tEQzYR1MwnHBXCjeXn8zmT6j6awBVqF1kFhSQxe7Y2FucCEv82f5P8_5C9K3fWdC_KVprS-Jn8zbBKXX2pI0R-ZgXDrJKKFXlE0bCaNbunRUW5IXsrqL2-VMclbTriAdneCjeqPkErdPy6LkIOLLQDGDgScCWRe9YWveAOPXJ7C-Sl1Hs'
  ];

  // Profile Modal & Editing States
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', phone: '' });
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Sync profile editing form when user state or modal opening status changes
  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.first_name || '',
        lastName: user.last_name || '',
        phone: user.phone || ''
      });
      setProfileImagePreview(user.profile_image || null);
    }
  }, [user, isProfileModalOpen]);

  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImageFile(file);
      setProfileImagePreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');
    if (!profileForm.firstName.trim()) {
      setProfileError('First name is required.');
      return;
    }
    setUpdatingProfile(true);

    try {
      let uploadedImageUrl = user.profile_image;

      if (profileImageFile) {
        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
        const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '';

        if (!cloudName || !uploadPreset || cloudName === 'YOUR_CLOUD_NAME' || uploadPreset === 'YOUR_UPLOAD_PRESET') {
          throw new Error('Please configure NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in frontend/.env.local to upload profile pictures.');
        }

        const formData = new FormData();
        formData.append('file', profileImageFile);
        formData.append('upload_preset', uploadPreset);

        const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error?.message || 'Failed to upload profile picture to Cloudinary.');
        }
        uploadedImageUrl = uploadData.secure_url;
      }

      await updateProfile({
        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim() || null,
        phone: profileForm.phone.trim() || null,
        profileImage: uploadedImageUrl
      });

      setIsEditingProfile(false);
      setProfileImageFile(null);
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile.');
      console.warn('Profile update failed:', err.message);
    } finally {
      setUpdatingProfile(false);
    }
  };

  // Categories Module States
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null); // holds category object if editing, null if adding
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
  const [categoryImageFile, setCategoryImageFile] = useState(null);
  const [categoryImagePreview, setCategoryImagePreview] = useState(null);
  const [categoryError, setCategoryError] = useState('');
  const [submittingCategory, setSubmittingCategory] = useState(false);
  const [isCategoryDeleteModalOpen, setIsCategoryDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(false);

  const handleCategoryImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCategoryImageFile(file);
      setCategoryImagePreview(URL.createObjectURL(file));
    }
  };

  const fetchCategories = async () => {
    if (!accessToken) return;
    setCategoriesLoading(true);
    try {
      const res = await authService.categoryService.getAll(accessToken);
      if (res && res.categories) {
        setCategories(res.categories);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    } finally {
      setCategoriesLoading(false);
    }
  };

  const fetchProducts = async () => {
    if (!accessToken) return;
    setProductsLoading(true);
    try {
      const res = await authService.productService.getAll(accessToken);
      if (res && res.products) {
        setProducts(res.products);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setProductsLoading(false);
    }
  };

  const getProductStockAlert = (prod) => {
    const qty = prod.stock_quantity ?? 0;
    const minAlert = prod.min_stock_alert ?? 5;
    
    if (qty <= 0) {
      return {
        status: 'Out of stock',
        alertColor: 'border-error',
        stockColor: 'bg-error/20 text-error'
      };
    } else if (qty <= minAlert) {
      return {
        status: 'Low stock',
        alertColor: 'border-error',
        stockColor: 'bg-error/20 text-error'
      };
    } else if (qty <= minAlert * 2) {
      return {
        status: 'Reorder soon',
        alertColor: 'border-tertiary',
        stockColor: 'bg-tertiary/20 text-tertiary'
      };
    } else {
      return {
        status: 'Stable',
        alertColor: 'border-outline-variant',
        stockColor: 'bg-outline-variant/20 text-outline'
      };
    }
  };

  const fetchCustomers = async () => {
    if (!accessToken) return;
    setCustomersLoading(true);
    try {
      const res = await authService.customerService.getAll(accessToken);
      if (res && res.customers) {
        setCustomers(res.customers);
      }
    } catch (err) {
      console.error('Failed to fetch customers:', err);
    } finally {
      setCustomersLoading(false);
    }
  };

  const fetchOrders = async () => {
    if (!accessToken) return;
    setOrdersLoading(true);
    try {
      const res = await authService.orderService.getAll(accessToken);
      if (res && res.orders) {
        setOrders(res.orders);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchOrderById = async (id) => {
    if (!accessToken) return;
    setInvoiceLoading(true);
    try {
      const res = await authService.orderService.getById(accessToken, id);
      if (res && res.order) {
        setSelectedOrder(res.order);
      }
    } catch (err) {
      console.error('Failed to fetch order details:', err);
      alert('Failed to retrieve order details.');
    } finally {
      setInvoiceLoading(false);
    }
  };

  const fetchExpenses = async () => {
    if (!accessToken) return;
    setExpensesLoading(true);
    try {
      const res = await authService.expenseService.getAll(accessToken);
      if (res && res.expenses) {
        setExpenses(res.expenses);
      }
    } catch (err) {
      console.error('Failed to fetch expenses:', err);
    } finally {
      setExpensesLoading(false);
    }
  };

  const fetchExpenseCategories = async () => {
    if (!accessToken) return;
    setExpenseCategoriesLoading(true);
    try {
      const res = await authService.expenseService.getAllCategories(accessToken);
      if (res && res.categories) {
        setExpenseCategories(res.categories);
      }
    } catch (err) {
      console.error('Failed to fetch expense categories:', err);
    } finally {
      setExpenseCategoriesLoading(false);
    }
  };

  const fetchIncomes = async () => {
    if (!accessToken) return;
    setIncomesLoading(true);
    try {
      const res = await authService.incomeService.getAll(accessToken);
      if (res && res.incomes) {
        setIncomes(res.incomes);
      }
    } catch (err) {
      console.error('Failed to fetch incomes:', err);
    } finally {
      setIncomesLoading(false);
    }
  };

  const fetchEmployees = async () => {
    if (!accessToken) return;
    setEmployeesLoading(true);
    try {
      const res = await authService.employeeService.getAll(accessToken);
      if (res && res.employees) {
        setEmployees(res.employees);
      }
    } catch (err) {
      console.error('Failed to fetch employees:', err);
    } finally {
      setEmployeesLoading(false);
    }
  };

  const fetchTasks = async () => {
    if (!accessToken) return;
    setTasksLoading(true);
    try {
      const res = await authService.taskService.getAll(accessToken);
      if (res && res.tasks) {
        setTasks(res.tasks);
      }
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setTasksLoading(false);
    }
  };

  const fetchReports = async () => {
    if (user?.role !== 'admin' && user?.role !== 'manager') return;
    if (!accessToken) return;
    setReportsLoading(true);
    setReportsError('');
    try {
      const res = await authService.reportService.getSummary(accessToken);
      if (res && res.data) {
        setReportsData(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch reports summary:', err);
      setReportsError(err.message || 'Failed to retrieve reports data.');
    } finally {
      setReportsLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchCategories();
      fetchProducts();
      fetchCustomers();
      fetchOrders();
      fetchExpenses();
      fetchExpenseCategories();
      fetchIncomes();
      fetchEmployees();
      fetchTasks();
      fetchReports();
    }
  }, [accessToken]);

  useEffect(() => {
    if (currentTab === 'categories') {
      fetchCategories();
    } else if (currentTab === 'products') {
      fetchProducts();
      fetchCategories();
    } else if (currentTab === 'customers') {
      fetchCustomers();
    } else if (currentTab === 'orders') {
      fetchOrders();
      fetchCustomers();
      fetchProducts();
    } else if (currentTab === 'expenses') {
      fetchExpenses();
      fetchExpenseCategories();
    } else if (currentTab === 'income') {
      fetchIncomes();
    } else if (currentTab === 'employees') {
      fetchEmployees();
    } else if (currentTab === 'tasks') {
      fetchTasks();
      fetchEmployees();
    } else if (currentTab === 'reports') {
      fetchReports();
    } else if (currentTab === 'dashboard') {
      fetchProducts();
      fetchOrders();
      fetchExpenses();
      fetchIncomes();
      fetchEmployees();
      fetchTasks();
      fetchReports();
    }
  }, [currentTab]);

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    setCategoryError('');
    if (!categoryForm.name.trim()) {
      setCategoryError('Category name is required.');
      return;
    }
    setSubmittingCategory(true);

    try {
      let uploadedImageUrl = editingCategory ? editingCategory.image_url : null;

      if (categoryImageFile) {
        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
        const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '';

        if (!cloudName || !uploadPreset || cloudName === 'YOUR_CLOUD_NAME' || uploadPreset === 'YOUR_UPLOAD_PRESET') {
          throw new Error('Please configure NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in frontend/.env.local to upload category pictures.');
        }

        const formData = new FormData();
        formData.append('file', categoryImageFile);
        formData.append('upload_preset', uploadPreset);

        const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error?.message || 'Failed to upload category picture to Cloudinary.');
        }
        uploadedImageUrl = uploadData.secure_url;
      }

      if (editingCategory) {
        // Update operation
        await authService.categoryService.update(accessToken, editingCategory.id, {
          name: categoryForm.name.trim(),
          description: categoryForm.description.trim(),
          imageUrl: uploadedImageUrl
        });
      } else {
        // Create operation
        await authService.categoryService.create(accessToken, {
          name: categoryForm.name.trim(),
          description: categoryForm.description.trim(),
          imageUrl: uploadedImageUrl
        });
      }
      
      // Reset form & reload
      setCategoryForm({ name: '', description: '' });
      setCategoryImageFile(null);
      setCategoryImagePreview(null);
      setIsCategoryModalOpen(false);
      setEditingCategory(null);
      await fetchCategories();
    } catch (err) {
      setCategoryError(err.message || 'Failed to save product category.');
    } finally {
      setSubmittingCategory(false);
    }
  };

  const handleCategoryDelete = async () => {
    if (!categoryToDelete) return;
    setDeletingCategory(true);
    try {
      await authService.categoryService.delete(accessToken, categoryToDelete.id);
      setIsCategoryDeleteModalOpen(false);
      setCategoryToDelete(null);
      await fetchCategories();
    } catch (err) {
      alert(err.message || 'Failed to delete category.');
    } finally {
      setDeletingCategory(false);
    }
  };

  // Dynamic calculations derived from centralized states
  const totalExpenseSum = expenses.reduce((sum, item) => sum + item.amount, 0);
  const revenueTotal = incomes.reduce((sum, item) => sum + item.amount, 0);
  const netProfitTotal = revenueTotal - totalExpenseSum;

  // Percentages for Expense breakdown donut chart
  const categorySums = expenses.reduce((acc, item) => {
    const catName = item.category_name || item.category || 'Operations';
    acc[catName] = (acc[catName] || 0) + item.amount;
    return acc;
  }, { Operations: 0, Logistics: 0, Marketing: 0 });

  const opPercent = totalExpenseSum > 0 ? Math.round(((categorySums.Operations || 0) / totalExpenseSum) * 100) : 0;
  const logPercent = totalExpenseSum > 0 ? Math.round(((categorySums.Logistics || 0) / totalExpenseSum) * 100) : 0;
  const markPercent = totalExpenseSum > 0 ? Math.round(((categorySums.Marketing || 0) / totalExpenseSum) * 100) : 0;

  // Glass Card Hover Mouse Effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      const cards = document.querySelectorAll('.glass-card');
      cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Form Submit Handlers
  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    setExpenseError('');

    if (!expenseForm.title.trim()) {
      setExpenseError('Expense title is a required field.');
      return;
    }
    if (!expenseForm.amount || parseFloat(expenseForm.amount) <= 0) {
      setExpenseError('Expense amount must be a positive number.');
      return;
    }
    if (!expenseForm.expenseDate) {
      setExpenseError('Expense date is required.');
      return;
    }

    setSubmittingExpense(true);
    try {
      let uploadedImageUrl = editingExpense ? editingExpense.receipt_image : null;

      if (receiptImageFile) {
        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
        const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '';

        if (!cloudName || !uploadPreset || cloudName === 'YOUR_CLOUD_NAME' || uploadPreset === 'YOUR_UPLOAD_PRESET') {
          throw new Error('Please configure NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in frontend/.env.local to upload receipt pictures.');
        }

        const formData = new FormData();
        formData.append('file', receiptImageFile);
        formData.append('upload_preset', uploadPreset);

        const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error?.message || 'Failed to upload receipt image to Cloudinary.');
        }
        uploadedImageUrl = uploadData.secure_url;
      }

      const isEmployeeRole = user?.role?.toLowerCase() === 'employee';
      const payload = {
        expenseCategoryId: expenseForm.expenseCategoryId ? parseInt(expenseForm.expenseCategoryId) : null,
        title: expenseForm.title.trim(),
        description: expenseForm.description.trim() || null,
        amount: parseFloat(expenseForm.amount),
        expenseDate: expenseForm.expenseDate,
        paymentMethod: expenseForm.paymentMethod,
        receiptImage: uploadedImageUrl,
        vendorName: expenseForm.vendorName.trim() || null,
        status: isEmployeeRole ? 'pending' : expenseForm.status
      };

      if (editingExpense) {
        await authService.expenseService.update(accessToken, editingExpense.id, payload);
      } else {
        await authService.expenseService.create(accessToken, payload);
      }

      setExpenseForm({
        title: '',
        expenseCategoryId: '',
        description: '',
        amount: '',
        expenseDate: new Date().toISOString().split('T')[0],
        paymentMethod: 'Cash',
        receiptImage: '',
        vendorName: '',
        status: 'approved'
      });
      setReceiptImageFile(null);
      setReceiptImagePreview(null);
      setIsExpenseModalOpen(false);
      setEditingExpense(null);
      await fetchExpenses();
    } catch (err) {
      setExpenseError(err.message || 'Failed to log corporate expense.');
    } finally {
      setSubmittingExpense(false);
    }
  };

  const handleExpenseDelete = async () => {
    if (!expenseToDelete) return;
    setDeletingExpense(true);
    try {
      await authService.expenseService.delete(accessToken, expenseToDelete.id);
      setIsExpenseDeleteModalOpen(false);
      setExpenseToDelete(null);
      await fetchExpenses();
    } catch (err) {
      alert(err.message || 'Failed to delete expense record.');
    } finally {
      setDeletingExpense(false);
    }
  };

  const handleIncomeSubmit = async (e) => {
    e.preventDefault();
    setIncomeError('');

    if (!incomeForm.source.trim()) {
      setIncomeError('Income source / title is a required field.');
      return;
    }
    if (!incomeForm.amount || parseFloat(incomeForm.amount) <= 0) {
      setIncomeError('Income amount must be a positive number.');
      return;
    }
    if (!incomeForm.incomeDate) {
      setIncomeError('Income date is required.');
      return;
    }

    setSubmittingIncome(true);
    try {
      const payload = {
        orderId: incomeForm.orderId ? parseInt(incomeForm.orderId) : null,
        source: incomeForm.source.trim(),
        amount: parseFloat(incomeForm.amount),
        incomeDate: incomeForm.incomeDate,
        paymentMethod: incomeForm.paymentMethod,
        notes: incomeForm.notes.trim() || null
      };

      if (editingIncome) {
        await authService.incomeService.update(accessToken, editingIncome.id, payload);
      } else {
        await authService.incomeService.create(accessToken, payload);
      }

      setIncomeForm({
        source: '',
        amount: '',
        incomeDate: new Date().toISOString().split('T')[0],
        paymentMethod: 'Cash',
        notes: '',
        orderId: ''
      });
      setIsIncomeModalOpen(false);
      setEditingIncome(null);
      await fetchIncomes();
    } catch (err) {
      setIncomeError(err.message || 'Failed to log corporate income transaction.');
    } finally {
      setSubmittingIncome(false);
    }
  };

  const handleIncomeDelete = async () => {
    if (!incomeToDelete) return;
    setDeletingIncome(true);
    try {
      await authService.incomeService.delete(accessToken, incomeToDelete.id);
      setIsIncomeDeleteModalOpen(false);
      setIncomeToDelete(null);
      await fetchIncomes();
    } catch (err) {
      alert(err.message || 'Failed to delete income record.');
    } finally {
      setDeletingIncome(false);
    }
  };

  const handleProductImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProductImageFile(file);
      setProductImagePreview(URL.createObjectURL(file));
    }
  };

  const handleReceiptImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReceiptImageFile(file);
      setReceiptImagePreview(URL.createObjectURL(file));
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setProductError('');

    if (!productForm.name.trim()) {
      setProductError('Product name is required.');
      return;
    }
    if (!productForm.sellingPrice || parseFloat(productForm.sellingPrice) <= 0) {
      setProductError('Selling price must be greater than 0.');
      return;
    }

    setSubmittingProduct(true);

    try {
      let uploadedImageUrl = editingProduct ? editingProduct.product_image : null;

      if (productImageFile) {
        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
        const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '';

        if (!cloudName || !uploadPreset || cloudName === 'YOUR_CLOUD_NAME' || uploadPreset === 'YOUR_UPLOAD_PRESET') {
          throw new Error('Please configure NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in frontend/.env.local to upload product images.');
        }

        const formData = new FormData();
        formData.append('file', productImageFile);
        formData.append('upload_preset', uploadPreset);

        const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error?.message || 'Failed to upload product image to Cloudinary.');
        }
        uploadedImageUrl = uploadData.secure_url;
      }

      const payload = {
        categoryId: productForm.categoryId ? parseInt(productForm.categoryId) : null,
        name: productForm.name.trim(),
        sku: productForm.sku.trim() || null,
        description: productForm.description.trim() || null,
        productImage: uploadedImageUrl,
        costPrice: productForm.costPrice ? parseFloat(productForm.costPrice) : 0,
        sellingPrice: parseFloat(productForm.sellingPrice),
        stockQuantity: productForm.stockQuantity ? parseInt(productForm.stockQuantity) : 0,
        minStockAlert: productForm.minStockAlert ? parseInt(productForm.minStockAlert) : 5,
        barcode: productForm.barcode.trim() || null,
        brand: productForm.brand.trim() || null,
        status: productForm.status || 'active'
      };

      if (editingProduct) {
        await authService.productService.update(accessToken, editingProduct.id, payload);
      } else {
        await authService.productService.create(accessToken, payload);
        await fetchExpenses();
      }

      setProductForm({
        name: '',
        sku: '',
        description: '',
        costPrice: '',
        sellingPrice: '',
        stockQuantity: '',
        minStockAlert: '',
        barcode: '',
        brand: '',
        status: 'active',
        categoryId: ''
      });
      setProductImageFile(null);
      setProductImagePreview(null);
      setEditingProduct(null);
      setIsProductModalOpen(false);
      await fetchProducts();
    } catch (err) {
      setProductError(err.message || 'Failed to save product.');
    } finally {
      setSubmittingProduct(false);
    }
  };

  const handleProductDelete = async () => {
    if (!productToDelete) return;
    setDeletingProduct(true);
    try {
      await authService.productService.delete(accessToken, productToDelete.id);
      setIsProductDeleteModalOpen(false);
      setProductToDelete(null);
      await fetchProducts();
    } catch (err) {
      alert(err.message || 'Failed to delete product.');
    } finally {
      setDeletingProduct(false);
    }
  };

  const handleCustomerSubmit = async (e) => {
    e.preventDefault();
    setCustomerError('');
    if (!customerForm.firstName.trim()) {
      setCustomerError('Customer first name is required.');
      return;
    }
    setSubmittingCustomer(true);
    try {
      const payload = {
        firstName: customerForm.firstName.trim(),
        lastName: customerForm.lastName.trim() || null,
        email: customerForm.email.trim() || null,
        phone: customerForm.phone.trim() || null,
        address: customerForm.address.trim() || null,
        city: customerForm.city.trim() || null,
        state: customerForm.state.trim() || null,
        country: customerForm.country.trim() || null,
        postalCode: customerForm.postalCode.trim() || null
      };

      if (editingCustomer) {
        await authService.customerService.update(accessToken, editingCustomer.id, payload);
      } else {
        await authService.customerService.create(accessToken, payload);
      }

      setCustomerForm({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        country: '',
        postalCode: ''
      });
      setEditingCustomer(null);
      setIsCustomerModalOpen(false);
      await fetchCustomers();
    } catch (err) {
      setCustomerError(err.message || 'Failed to save customer.');
    } finally {
      setSubmittingCustomer(false);
    }
  };

  const handleCustomerDelete = async () => {
    if (!customerToDelete) return;
    setDeletingCustomer(true);
    try {
      await authService.customerService.delete(accessToken, customerToDelete.id);
      setIsCustomerDeleteModalOpen(false);
      setCustomerToDelete(null);
      await fetchCustomers();
      // If we are in orders tab, reload orders as well since cascade might have set references to unassigned
      if (currentTab === 'orders' || currentTab === 'dashboard') {
        await fetchOrders();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete customer.');
    } finally {
      setDeletingCustomer(false);
    }
  };

  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();
    setEmployeeError('');

    if (!employeeForm.firstName.trim()) {
      setEmployeeError('First name is required.');
      return;
    }
    if (!editingEmployee) {
      if (!employeeForm.email.trim()) {
        setEmployeeError('Email address is required.');
        return;
      }
      if (!employeeForm.password || employeeForm.password.trim().length < 6) {
        setEmployeeError('A password of at least 6 characters is required.');
        return;
      }
    }

    if (employeeForm.salary !== '' && (isNaN(parseFloat(employeeForm.salary)) || parseFloat(employeeForm.salary) < 0)) {
      setEmployeeError('Salary must be a positive number.');
      return;
    }

    setSubmittingEmployee(true);
    try {
      const payload = {
        firstName: employeeForm.firstName.trim(),
        lastName: employeeForm.lastName.trim() || null,
        email: employeeForm.email.trim(),
        phone: employeeForm.phone.trim() || null,
        password: employeeForm.password,
        role: employeeForm.role,
        department: employeeForm.department || 'Operations',
        salary: employeeForm.salary ? parseFloat(employeeForm.salary) : 0,
        isActive: employeeForm.isActive,
        hireDate: employeeForm.hireDate,
        profileImage: employeeForm.profileImage || null
      };

      if (editingEmployee) {
        await authService.employeeService.update(accessToken, editingEmployee.id, payload);
      } else {
        await authService.employeeService.create(accessToken, payload);
      }

      setEmployeeForm({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        role: 'employee',
        department: 'Operations',
        salary: '',
        hireDate: new Date().toISOString().split('T')[0],
        isActive: true,
        profileImage: ''
      });
      setEditingEmployee(null);
      setIsEmployeeModalOpen(false);
      await fetchEmployees();
    } catch (err) {
      setEmployeeError(err.message || 'Failed to save employee profile.');
    } finally {
      setSubmittingEmployee(false);
    }
  };

  const handleEmployeeDelete = async () => {
    if (!employeeToDelete) return;
    setDeletingEmployee(true);
    try {
      await authService.employeeService.delete(accessToken, employeeToDelete.id);
      setIsEmployeeDeleteModalOpen(false);
      setEmployeeToDelete(null);
      await fetchEmployees();
    } catch (err) {
      alert(err.message || 'Failed to delete employee profile.');
    } finally {
      setDeletingEmployee(false);
    }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setOrderError('');

    if (!checkoutForm.customerId) {
      setOrderError('Please select a customer for this order.');
      return;
    }

    if (!checkoutForm.items || checkoutForm.items.length === 0) {
      setOrderError('Order must contain at least one item.');
      return;
    }

    // Validate items
    for (let i = 0; i < checkoutForm.items.length; i++) {
      const item = checkoutForm.items[i];
      if (!item.product_id) {
        setOrderError(`Please select a product for line item ${i + 1}.`);
        return;
      }
      if (!item.quantity || item.quantity <= 0) {
        setOrderError(`Quantity for item ${i + 1} must be a positive integer.`);
        return;
      }
    }

    // Calculations
    let subtotal = 0;
    checkoutForm.items.forEach(item => {
      subtotal += item.quantity * item.unit_price;
    });

    const gstRate = 0.18; // 18% dynamic GST
    const taxAmount = subtotal * gstRate;
    const discountAmount = parseFloat(checkoutForm.discountAmount) || 0;
    const shippingCharge = parseFloat(checkoutForm.shippingCharge) || 0;
    const totalAmount = subtotal + taxAmount + shippingCharge - discountAmount;

    setSubmittingOrder(true);
    try {
      const payload = {
        customerId: checkoutForm.customerId,
        subtotal,
        taxAmount,
        discountAmount,
        shippingCharge,
        totalAmount,
        paymentMethod: checkoutForm.paymentMethod,
        paymentStatus: checkoutForm.paymentStatus,
        orderStatus: checkoutForm.orderStatus,
        notes: checkoutForm.notes || null,
        items: checkoutForm.items
      };

      await authService.orderService.create(accessToken, payload);
      
      // Reset checkout form
      setCheckoutForm({
        customerId: '',
        items: [{ product_id: '', quantity: 1, unit_price: 0 }],
        paymentMethod: 'Cash',
        notes: '',
        discountAmount: 0,
        shippingCharge: 0,
        paymentStatus: 'pending',
        orderStatus: 'pending'
      });

      setIsOrderModalOpen(false);
      await fetchOrders();
      await fetchIncomes();
    } catch (err) {
      setOrderError(err.message || 'Failed to submit order checkout.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleStatusUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!orderToUpdateStatus) return;

    setSubmittingOrder(true);
    try {
      await authService.orderService.updateStatus(accessToken, orderToUpdateStatus.id, {
        orderStatus: statusForm.orderStatus,
        paymentStatus: statusForm.paymentStatus
      });

      // Reload list and invoice
      await fetchOrders();
      if (selectedOrder && selectedOrder.id === orderToUpdateStatus.id) {
        await fetchOrderById(orderToUpdateStatus.id);
      }

      setIsOrderStatusModalOpen(false);
      setOrderToUpdateStatus(null);
    } catch (err) {
      alert(err.message || 'Failed to update order tracking indicators.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleOrderDeleteConfirm = async () => {
    if (!orderToDelete) return;
    setDeletingOrder(true);
    try {
      await authService.orderService.delete(accessToken, orderToDelete.id);
      await fetchOrders();
      setIsOrderDeleteModalOpen(false);
      setOrderToDelete(null);
    } catch (err) {
      alert(err.message || 'Failed to delete order.');
    } finally {
      setDeletingOrder(false);
    }
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setTaskError('');

    if (!taskForm.title || !taskForm.title.trim()) {
      setTaskError('Task title is required.');
      return;
    }

    setSubmittingTask(true);
    try {
      const payload = {
        title: taskForm.title.trim(),
        description: taskForm.description ? taskForm.description.trim() : null,
        status: taskForm.status || 'todo',
        priority: taskForm.priority || 'medium',
        dueDate: taskForm.dueDate ? taskForm.dueDate : null,
        assignedTo: taskForm.assignedTo ? parseInt(taskForm.assignedTo) : null
      };

      if (editingTask) {
        await authService.taskService.update(accessToken, editingTask.id, payload);
      } else {
        await authService.taskService.create(accessToken, payload);
      }

      setTaskForm({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        dueDate: '',
        assignedTo: ''
      });
      setIsTaskModalOpen(false);
      setEditingTask(null);
      await fetchTasks();
    } catch (err) {
      setTaskError(err.message || 'Failed to save task.');
    } finally {
      setSubmittingTask(false);
    }
  };

  const handleTaskDelete = async () => {
    if (!taskToDelete) return;
    setDeletingTask(true);
    try {
      await authService.taskService.delete(accessToken, taskToDelete.id);
      setIsTaskDeleteModalOpen(false);
      setTaskToDelete(null);
      await fetchTasks();
    } catch (err) {
      alert(err.message || 'Failed to delete task.');
    } finally {
      setDeletingTask(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await authService.taskService.update(accessToken, taskId, { status: newStatus });
      await fetchTasks();
    } catch (err) {
      alert(err.message || 'Failed to update task status.');
    }
  };

  const renderTaskCard = (task) => {
    const initials = `${task.assignee_first_name?.[0] || ''}${task.assignee_last_name?.[0] || ''}`.toUpperCase() || '?';
    const colorIndex = (task.assigned_to || 0) % 5;
    const gradients = [
      'from-[#e06666]/35 to-[#cc0000]/25 text-[#f4c2c2] border-[#cc0000]/15',
      'from-[#93c47d]/35 to-[#38761d]/25 text-[#b6d7a8] border-[#38761d]/15',
      'from-[#76a5af]/35 to-[#1155cc]/25 text-[#a4c2f4] border-[#1155cc]/15',
      'from-[#ffd966]/35 to-[#f1c232]/25 text-[#ffe599] border-[#f1c232]/15',
      'from-[#8e7cc3]/35 to-[#351c75]/25 text-[#b4a7d6] border-[#351c75]/15'
    ];
    const gradientClass = gradients[colorIndex];

    const priorityColors = {
      high: 'bg-rose-500/20 text-rose-400 border border-rose-500/30',
      medium: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
      low: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
    };
    const priorityColor = priorityColors[task.priority] || priorityColors.medium;

    return (
      <div key={task.id} className="p-4 bg-[#101415]/75 border border-outline-variant/20 rounded-xl space-y-3 relative hover:border-primary/50 transition-colors shadow">
        
        {/* Priority & Actions */}
        <div className="flex justify-between items-center">
          <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase tracking-wider ${priorityColor}`}>
            {task.priority}
          </span>
          
          {(user?.role === 'admin' || user?.role === 'manager') && (
            <div className="flex items-center gap-1">
              <button 
                onClick={() => {
                  setEditingTask(task);
                  setTaskForm({
                    title: task.title,
                    description: task.description || '',
                    status: task.status,
                    priority: task.priority,
                    dueDate: task.due_date ? task.due_date.split('T')[0] : '',
                    assignedTo: task.assigned_to || ''
                  });
                  setTaskError('');
                  setIsTaskModalOpen(true);
                }}
                className="p-1.5 bg-[#4edea3]/10 border border-[#4edea3]/20 hover:bg-[#4edea3]/20 text-[#4edea3] rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                title="Edit Task"
              >
                <span className="material-symbols-outlined text-[14px]">edit</span>
              </button>
              <button 
                onClick={() => {
                  setTaskToDelete(task);
                  setIsTaskDeleteModalOpen(true);
                }}
                className="p-1.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                title="Delete Task"
              >
                <span className="material-symbols-outlined text-[14px]">delete</span>
              </button>
            </div>
          )}
        </div>

        {/* Title & Description */}
        <div>
          <h4 className="text-xs font-bold text-white line-clamp-1">{task.title}</h4>
          {task.description && (
            <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{task.description}</p>
          )}
        </div>

        {/* Due Date Indicator */}
        <div className="flex items-center gap-1 text-[10px] text-slate-500">
          <span className="material-symbols-outlined text-[14px]">calendar_today</span>
          <span>
            {task.due_date ? `Due: ${new Date(task.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'No deadline'}
          </span>
        </div>

        {/* Assignee Badge & Status dropdown */}
        <div className="pt-2 border-t border-[#2b3a4a]/10 flex items-center justify-between gap-2">
          {/* Assignee */}
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            {task.assigned_to ? (
              <>
                <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${gradientClass} flex items-center justify-center font-bold text-[9px] border flex-shrink-0`}>
                  {initials}
                </div>
                <div className="leading-none min-w-0 flex-1">
                  <p className="text-[10px] font-bold text-white truncate">
                    {task.assignee_first_name}
                  </p>
                  {task.assignee_department && (
                    <span className="text-[8px] text-slate-500 block truncate">
                      {task.assignee_department}
                    </span>
                  )}
                </div>
              </>
            ) : (
              <span className="text-[9px] text-slate-500 italic">Unassigned</span>
            )}
          </div>

          {/* Quick status dropdown */}
          <select 
            value={task.status}
            onChange={(e) => handleStatusChange(task.id, e.target.value)}
            className="bg-[#101415] border border-outline-variant/20 rounded px-1.5 py-0.5 text-[9px] text-slate-300 font-semibold focus:border-primary outline-none transition-all cursor-pointer flex-shrink-0"
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

      </div>
    );
  };

  return (
    <ProtectedRoute publicOnly={false}>
      <div className="min-h-screen bg-[#101415] text-[#e0e3e5] overflow-x-hidden font-sans antialiased">
        
        {/* Dynamic Interactive Sidebar */}
        <aside className="fixed left-0 top-0 h-full w-64 z-40 flex flex-col bg-surface-container border-r border-outline-variant print:hidden">
          <div className="px-6 py-8">
            <h1 className="font-headline-md text-headline-md font-bold text-on-surface">Norvan ERP</h1>
            <p className="font-body-sm text-[11px] text-on-surface-variant opacity-70 tracking-wide uppercase mt-1">Enterprise Console</p>
          </div>
          
          <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto custom-scrollbar">
            {/* Dashboard Link */}
            <button 
              onClick={() => setCurrentTab('dashboard')}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-all text-left mb-2 cursor-pointer ${currentTab === 'dashboard' ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' : 'text-on-surface-variant hover:bg-surface-variant hover:text-white'}`}
            >
              <span className="material-symbols-outlined mr-3">dashboard</span>
              <span className="font-body-md text-sm">Dashboard</span>
            </button>

            {/* Management Section */}
            <div className="mb-6 pt-2">
              <p className="px-4 mb-2 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/40">Management</p>
              <div className="space-y-0.5">
                <button 
                  onClick={() => setCurrentTab('products')}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-all text-left cursor-pointer ${currentTab === 'products' ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' : 'text-on-surface-variant hover:bg-surface-variant hover:text-white'}`}
                >
                  <span className="material-symbols-outlined mr-3">inventory_2</span>
                  <span className="font-body-md text-sm">Products</span>
                </button>
                <button 
                  onClick={() => setCurrentTab('categories')}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-all text-left cursor-pointer ${currentTab === 'categories' ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' : 'text-on-surface-variant hover:bg-surface-variant hover:text-white'}`}
                >
                  <span className="material-symbols-outlined mr-3">category</span>
                  <span className="font-body-md text-sm">Categories</span>
                </button>
                <button 
                  onClick={() => setCurrentTab('customers')}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-all text-left cursor-pointer ${currentTab === 'customers' ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' : 'text-on-surface-variant hover:bg-surface-variant hover:text-white'}`}
                >
                  <span className="material-symbols-outlined mr-3">group</span>
                  <span className="font-body-md text-sm">Customers</span>
                </button>
                <button 
                  onClick={() => setCurrentTab('orders')}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-all text-left cursor-pointer ${currentTab === 'orders' ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' : 'text-on-surface-variant hover:bg-surface-variant hover:text-white'}`}
                >
                  <span className="material-symbols-outlined mr-3">shopping_cart</span>
                  <span className="font-body-md text-sm">Orders</span>
                </button>
              </div>
            </div>

            {/* Finance Section */}
            <div className="mb-6">
              <p className="px-4 mb-2 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/40">Finance</p>
              <div className="space-y-0.5">
                <button 
                  onClick={() => setCurrentTab('expenses')}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-all text-left cursor-pointer ${currentTab === 'expenses' ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' : 'text-on-surface-variant hover:bg-surface-variant hover:text-white'}`}
                >
                  <span className="material-symbols-outlined mr-3">payments</span>
                  <span className="font-body-md text-sm">Expenses</span>
                </button>
                <button 
                  onClick={() => setCurrentTab('income')}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-all text-left cursor-pointer ${currentTab === 'income' ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' : 'text-on-surface-variant hover:bg-surface-variant hover:text-white'}`}
                >
                  <span className="material-symbols-outlined mr-3">account_balance_wallet</span>
                  <span className="font-body-md text-sm">Income</span>
                </button>
              </div>
            </div>

            {/* HR Section */}
            <div className="mb-6">
              <p className="px-4 mb-2 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/40">HR & Organization</p>
              <div className="space-y-0.5">
                <button 
                  onClick={() => setCurrentTab('employees')}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-all text-left cursor-pointer ${currentTab === 'employees' ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' : 'text-on-surface-variant hover:bg-surface-variant hover:text-white'}`}
                >
                  <span className="material-symbols-outlined mr-3">badge</span>
                  <span className="font-body-md text-sm">Employees</span>
                </button>
                <button 
                  onClick={() => setCurrentTab('tasks')}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-all text-left cursor-pointer ${currentTab === 'tasks' ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' : 'text-on-surface-variant hover:bg-surface-variant hover:text-white'}`}
                >
                  <span className="material-symbols-outlined mr-3">assignment</span>
                  <span className="font-body-md text-sm">Tasks</span>
                </button>
                <button 
                  onClick={() => setCurrentTab('reports')}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-all text-left cursor-pointer ${currentTab === 'reports' ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' : 'text-on-surface-variant hover:bg-surface-variant hover:text-white'}`}
                >
                  <span className="material-symbols-outlined mr-3">assessment</span>
                  <span className="font-body-md text-sm">Reports</span>
                </button>
              </div>
            </div>
          </nav>

          {/* Sidebar Footer Operations */}
          <div className="p-4 border-t border-outline-variant bg-[#0b0f10]/30">
            <button 
              onClick={() => setCurrentTab('settings')}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-all text-left cursor-pointer ${currentTab === 'settings' ? 'text-primary font-bold bg-primary-container/10' : 'text-on-surface-variant hover:bg-surface-variant hover:text-white'}`}
            >
              <span className="material-symbols-outlined mr-3">settings</span>
              <span className="font-body-md text-sm">Settings</span>
            </button>
            <button 
              onClick={logout}
              className="w-full flex items-center px-4 py-3 text-error hover:bg-error-container/20 transition-all rounded-lg text-left mt-1 cursor-pointer"
            >
              <span className="material-symbols-outlined mr-3">logout</span>
              <span className="font-body-md text-sm font-bold">Logout</span>
            </button>
          </div>
        </aside>

        {/* Dynamic Top Navigation Bar */}
        <header className="fixed top-0 right-0 left-64 z-30 flex justify-between items-center px-6 h-16 bg-surface/80 backdrop-blur-md border-b border-outline-variant shadow-sm print:hidden">
          <div className="flex items-center flex-1 max-w-xl">
            <div className="relative w-full">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
              <input 
                className="w-full bg-surface-container-lowest border-outline-variant rounded-lg pl-10 pr-4 py-2 text-xs text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder-slate-600" 
                placeholder="Search analytics, products, orders..." 
                type="text"
              />
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="flex space-x-2">
              <button 
                onClick={() => setCurrentTab('settings')}
                title="JWT Security Keys"
                className="p-2 rounded-full hover:bg-surface-variant text-on-surface-variant transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">lock</span>
              </button>
              <button className="p-2 rounded-full hover:bg-surface-variant text-on-surface-variant relative transition-colors cursor-pointer">
                <span className="material-symbols-outlined text-sm">notifications</span>
                <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-error rounded-full animate-ping"></span>
              </button>
            </div>

            <button 
              onClick={() => { setIsProfileModalOpen(true); setIsEditingProfile(false); }}
              className="flex items-center space-x-3 border-l border-outline-variant pl-6 hover:opacity-85 transition-all text-left bg-transparent border-none cursor-pointer outline-none"
            >
              <div className="text-right hidden sm:block">
                <p className="font-label-md text-xs text-white font-bold leading-tight uppercase">
                  {user?.first_name || 'Alex'} {user?.last_name || 'Rivera'}
                </p>
                <p className="text-[9px] text-on-surface-variant uppercase tracking-wider font-extrabold mt-0.5">
                  {user?.role || 'Administrator'}
                </p>
              </div>
              {user?.profile_image ? (
                <img 
                  alt="User Profile Avatar" 
                  className="w-10 h-10 rounded-full border border-outline-variant object-cover shadow" 
                  src={user.profile_image} 
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-primary-container flex items-center justify-center font-bold text-on-primary shadow border border-outline-variant uppercase text-sm font-sans select-none">
                  {user?.first_name ? user.first_name.charAt(0) : 'A'}
                </div>
              )}
            </button>
          </div>
        </header>

        {/* Dynamic Main Workspace Router */}
        <main className="ml-64 pt-16 p-6 min-h-screen print:ml-0 print:pt-0 print:p-0">
          
          {currentTab === 'dashboard' && (
            /* ========================================================================= */
            /* 1. PRIMARY SYSTEM OVERVIEW TAB                                             */
            /* ========================================================================= */
            <>
              {/* Header & Quick Action Trigger Items */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 mt-2">
                <div>
                  <h2 className="font-headline-lg text-white text-3xl font-extrabold tracking-tight">System Overview</h2>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                    Welcome back. Here's what's happening across your enterprise today.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button 
                    onClick={() => setIsProductModalOpen(true)}
                    className="flex items-center gap-2 bg-surface-container-high border border-outline-variant px-4 py-2.5 rounded-lg text-xs font-semibold hover:bg-surface-variant hover:text-white transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">add_box</span>
                    Add Product
                  </button>
                  <button 
                    onClick={() => setIsOrderModalOpen(true)}
                    className="flex items-center gap-2 bg-surface-container-high border border-outline-variant px-4 py-2.5 rounded-lg text-xs font-semibold hover:bg-surface-variant hover:text-white transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">receipt_long</span>
                    Create Order
                  </button>
                  <button 
                    onClick={() => setIsExpenseModalOpen(true)}
                    className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">payments</span>
                    Add Expense
                  </button>
                </div>
              </div>

              {/* Bento Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
                {/* Total Revenue */}
                <div className="glass-card p-5 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
                      <span className="material-symbols-outlined text-primary text-md">trending_up</span>
                    </div>
                    <span className="text-secondary text-[10px] font-extrabold uppercase bg-secondary/10 px-1.5 py-0.5 rounded tracking-wider border border-secondary/15">+12.5%</span>
                  </div>
                  <div>
                    <p className="text-on-surface-variant font-semibold tracking-widest text-[9px] uppercase">Total Revenue</p>
                    <h3 className="text-white text-xl font-mono font-extrabold mt-1">
                      ${revenueTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </h3>
                  </div>
                  <div className="mt-4 h-8 w-full bg-primary/5 rounded relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent animate-pulse"></div>
                  </div>
                </div>

                {/* Total Expenses */}
                <div className="glass-card p-5 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-error/10 rounded-lg border border-error/20">
                      <span className="material-symbols-outlined text-error text-md">trending_down</span>
                    </div>
                    <span className="text-error text-[10px] font-extrabold uppercase bg-error/10 px-1.5 py-0.5 rounded tracking-wider border border-error/15">+4.2%</span>
                  </div>
                  <div>
                    <p className="text-on-surface-variant font-semibold tracking-widest text-[9px] uppercase">Total Expenses</p>
                    <h3 className="text-white text-xl font-mono font-extrabold mt-1">
                      ${totalExpenseSum.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </h3>
                  </div>
                  <div className="mt-4 h-8 w-full bg-error/5 rounded"></div>
                </div>

                {/* Net Profit */}
                <div className="glass-card p-5 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-secondary/10 rounded-lg border border-secondary/20">
                      <span className="material-symbols-outlined text-secondary text-md">payments</span>
                    </div>
                    <span className="text-secondary text-[10px] font-extrabold uppercase bg-secondary/10 px-1.5 py-0.5 rounded tracking-wider border border-secondary/15">+18.1%</span>
                  </div>
                  <div>
                    <p className="text-on-surface-variant font-semibold tracking-widest text-[9px] uppercase">Net Profit</p>
                    <h3 className="text-white text-xl font-mono font-extrabold mt-1">
                      ${netProfitTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </h3>
                  </div>
                  <div className="mt-4 h-8 w-full bg-secondary/5 rounded"></div>
                </div>

                {/* Total Orders */}
                <div className="glass-card p-5 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-tertiary/10 rounded-lg border border-tertiary/20">
                      <span className="material-symbols-outlined text-tertiary text-md">shopping_cart</span>
                    </div>
                    <span className="text-secondary text-[10px] font-extrabold uppercase bg-secondary/10 px-1.5 py-0.5 rounded tracking-wider border border-secondary/15">+8.4%</span>
                  </div>
                  <div>
                    <p className="text-on-surface-variant font-semibold tracking-widest text-[9px] uppercase">Total Orders</p>
                    <h3 className="text-white text-xl font-mono font-extrabold mt-1">
                      {orders.length}
                    </h3>
                  </div>
                  <div className="mt-4 h-8 w-full bg-tertiary/5 rounded"></div>
                </div>

                {/* Total Products */}
                <div className="glass-card p-5 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-outline-variant/10 rounded-lg border border-outline-variant/20">
                      <span className="material-symbols-outlined text-outline text-md">inventory_2</span>
                    </div>
                    <span className="text-on-surface-variant text-[10px] bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded uppercase font-semibold">Stable</span>
                  </div>
                  <div>
                    <p className="text-on-surface-variant font-semibold tracking-widest text-[9px] uppercase">Total Products</p>
                    <h3 className="text-white text-xl font-mono font-extrabold mt-1">
                      {products.length * 210}
                    </h3>
                  </div>
                  <div className="mt-4 h-8 w-full bg-outline-variant/5 rounded"></div>
                </div>

                {/* Pending Tasks */}
                <div className="glass-card p-5 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-primary-container/20 rounded-lg border border-primary-container/30">
                      <span className="material-symbols-outlined text-primary-container text-md">assignment_late</span>
                    </div>
                    <span className="text-error text-[10px] font-extrabold uppercase bg-error/15 px-1.5 py-0.5 rounded tracking-wider border border-error/20">{tasks.length} New</span>
                  </div>
                  <div>
                    <p className="text-on-surface-variant font-semibold tracking-widest text-[9px] uppercase">Pending Tasks</p>
                    <h3 className="text-white text-xl font-mono font-extrabold mt-1">
                      {tasks.length}
                    </h3>
                  </div>
                  <div className="mt-4 h-8 w-full bg-primary-container/5 rounded"></div>
                </div>
              </div>

              {/* Main Charts Dashboard Sections */}
              <div className="grid grid-cols-12 gap-6 mb-8">
                
                {/* Revenue vs Expenses Area Chart (SVG) */}
                <div className="col-span-12 lg:col-span-8 glass-card p-6 rounded-xl">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h4 className="font-headline-md text-lg text-white font-extrabold tracking-tight">Revenue vs Expenses</h4>
                      <p className="text-xs text-on-surface-variant mt-0.5">Annual cashflow comparison</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="text-[10px] font-bold bg-surface-container-highest px-3 py-1.5 rounded transition-all cursor-pointer hover:bg-slate-700">Weekly</button>
                      <button className="text-[10px] font-bold bg-primary text-on-primary px-3 py-1.5 rounded transition-all cursor-pointer shadow-md shadow-primary/10">Monthly</button>
                    </div>
                  </div>

                  <div className="h-80 w-full relative">
                    <div className="absolute bottom-0 left-0 w-full flex items-end justify-between h-full px-2">
                      <div className="w-full h-full border-b border-l border-outline-variant/20 flex flex-col justify-between">
                        <div className="border-t border-outline-variant/10 w-full"></div>
                        <div className="border-t border-outline-variant/10 w-full"></div>
                        <div className="border-t border-[#464554]/10 w-full"></div>
                        <div className="border-t border-outline-variant/10 w-full"></div>
                      </div>
                    </div>

                    <div className="absolute inset-0 flex items-end p-2 opacity-80">
                      <svg className="w-full h-64" preserveAspectRatio="none" viewBox="0 0 100 100">
                        <path d="M0,100 L0,40 C10,35 20,50 30,30 C40,15 50,45 60,20 C70,10 80,30 90,5 C100,0 100,100 Z" fill="url(#grad1)"></path>
                        <path d="M0,40 C10,35 20,50 30,30 C40,15 50,45 60,20 C70,10 80,30 90,5" fill="none" stroke="#c0c1ff" strokeWidth="2"></path>
                        <defs>
                          <linearGradient id="grad1" x1="0%" x2="0%" y1="0%" y2="100%">
                            <stop offset="0%" style={{ stopColor: '#c0c1ff', stopOpacity: 0.3 }}></stop>
                            <stop offset="100%" style={{ stopColor: '#c0c1ff', stopOpacity: 0 }}></stop>
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Expense Breakdown Donut Chart (SVG) */}
                <div className="col-span-12 lg:col-span-4 glass-card p-6 rounded-xl flex flex-col">
                  <h4 className="font-headline-md text-lg text-white font-extrabold tracking-tight mb-6">Expense Breakdown</h4>
                  
                  <div className="flex-1 flex flex-col justify-center items-center">
                    <div className="relative w-44 h-44 mb-8 select-none">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" fill="transparent" r="15.915" stroke="#1d2022" strokeWidth="4"></circle>
                        <circle cx="18" cy="18" fill="transparent" r="15.915" stroke="#c0c1ff" strokeDasharray={`${opPercent} ${100 - opPercent}`} strokeDashoffset="0" strokeWidth="4"></circle>
                        <circle cx="18" cy="18" fill="transparent" r="15.915" stroke="#4edea3" strokeDasharray={`${logPercent} ${100 - logPercent}`} strokeDashoffset={`-${opPercent}`} strokeWidth="4"></circle>
                        <circle cx="18" cy="18" fill="transparent" r="15.915" stroke="#ffb4ab" strokeDasharray={`${markPercent} ${100 - markPercent}`} strokeDashoffset={`-${opPercent + logPercent}`} strokeWidth="4"></circle>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-transparent">
                        <span className="text-xl font-extrabold text-white font-mono leading-none">
                          ${(totalExpenseSum / 1000).toFixed(0)}k
                        </span>
                        <span className="text-[9px] text-[#908fa0] uppercase tracking-widest font-semibold mt-1">Total Logs</span>
                      </div>
                    </div>

                    <div className="space-y-2.5 w-full">
                      <div className="flex justify-between items-center text-xs">
                        <span className="flex items-center gap-2 text-slate-300">
                          <div className="w-2.5 h-2.5 rounded-full bg-primary"></div> Operations
                        </span>
                        <span className="font-bold text-white">{opPercent}%</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="flex items-center gap-2 text-slate-300">
                          <div className="w-2.5 h-2.5 rounded-full bg-secondary"></div> Logistics
                        </span>
                        <span className="font-bold text-white">{logPercent}%</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="flex items-center gap-2 text-slate-300">
                          <div className="w-2.5 h-2.5 rounded-full bg-error"></div> Marketing
                        </span>
                        <span className="font-bold text-white">{markPercent}%</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Scrolling Horizontal Stock Alerts */}
              <div className="mb-8 select-none">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-headline-md text-lg text-white font-extrabold tracking-tight">Inventory Stock Alerts</h4>
                  <button 
                    onClick={() => setCurrentTab('products')}
                    className="text-primary text-xs hover:underline bg-transparent border-none cursor-pointer font-semibold"
                  >
                    View All Inventory
                  </button>
                </div>
                
                <div className="flex overflow-x-auto pb-3 gap-6 custom-scrollbar">
                  {products.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 font-semibold">No products registered in the inventory ledger.</p>
                  ) : (
                    products.map((item) => {
                      const alertInfo = getProductStockAlert(item);
                      return (
                        <div key={item.id} className={`flex-shrink-0 w-72 glass-card p-4 rounded-xl border-l-4 ${alertInfo.alertColor}`}>
                          <div className="flex gap-4 items-center">
                            <div className="w-16 h-16 rounded-lg bg-surface-container-highest flex items-center justify-center overflow-hidden border border-outline-variant/30">
                              {item.product_image ? (
                                <img alt={item.name} className="w-full h-full object-cover" src={item.product_image} />
                              ) : (
                                <span className="material-symbols-outlined text-[24px] text-slate-600">inventory_2</span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="text-xs font-bold text-white truncate">{item.name}</h5>
                              <p className="text-[9px] text-[#908fa0] font-mono mt-0.5">SKU: {item.sku || `ID: ${item.id}`}</p>
                              <div className="mt-2.5 flex items-center justify-between">
                                <span className={`${alertInfo.stockColor} text-[9px] px-2 py-0.5 rounded font-extrabold uppercase tracking-wide`}>
                                  Stock: {item.stock_quantity} units
                                </span>
                                <span className="text-[9px] text-[#908fa0] font-semibold">{alertInfo.status}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Recent Orders & assigned tasks split */}
              <div className="grid grid-cols-12 gap-6">
                
                {/* Recent Orders */}
                <div className="col-span-12 xl:col-span-8 glass-card rounded-xl overflow-hidden shadow-2xl">
                  <div className="p-6 border-b border-outline-variant flex justify-between items-center">
                    <h4 className="font-headline-md text-lg text-white font-extrabold tracking-tight">Recent Orders</h4>
                    <button className="text-xs text-primary font-bold hover:underline bg-transparent border-none cursor-pointer">
                      Download CSV
                    </button>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-surface-container-high/40">
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Order #</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Customer</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Amount</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Status</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/10">
                        {orders.map((item) => {
                          const isReal = !!item.order_number;
                          const orderNum = isReal ? item.order_number : item.id;
                          const customerName = isReal 
                            ? `${item.customer_first_name || ''} ${item.customer_last_name || ''}`.trim() || 'Walk-in Customer'
                            : item.customer;
                          const totalAmount = isReal ? item.total_amount : item.amount;
                          const displayAmount = isReal ? `₹${totalAmount.toLocaleString('en-IN')}` : `$${totalAmount.toFixed(2)}`;
                          const status = isReal ? item.payment_status : item.status;
                          const date = isReal 
                            ? new Date(item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                            : item.date;

                          // Color code indicators
                          let textColor = 'text-primary';
                          let bgColor = 'bg-primary/20';
                          if (status?.toLowerCase() === 'pending') {
                            textColor = 'text-secondary';
                            bgColor = 'bg-secondary/20';
                          } else if (status?.toLowerCase() === 'failed' || status?.toLowerCase() === 'overdue') {
                            textColor = 'text-error';
                            bgColor = 'bg-error/20';
                          } else if (status?.toLowerCase() === 'refunded' || status?.toLowerCase() === 'cancelled') {
                            textColor = 'text-outline';
                            bgColor = 'bg-outline/20';
                          }

                          const initials = isReal 
                            ? customerName.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2)
                            : item.initials;

                          return (
                            <tr key={item.id} className="hover:bg-surface-variant/20 transition-colors">
                              <td className="px-6 py-4 font-bold text-xs text-white font-mono">{orderNum}</td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className={`w-8 h-8 rounded-full ${bgColor} flex items-center justify-center text-[10px] font-extrabold ${textColor} border border-white/5`}>
                                    {initials || 'WC'}
                                  </div>
                                  <span className="text-xs font-bold text-slate-300">{customerName}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-xs font-extrabold font-mono text-white">{displayAmount}</td>
                              <td className="px-6 py-4">
                                <span className={`px-2 py-0.5 bg-slate-900 border border-outline-variant/30 text-[9px] font-extrabold rounded uppercase tracking-wider ${textColor}`}>
                                  {status}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-xs text-[#908fa0]">{date}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Assigned Tasks widget */}
                <div className="col-span-12 xl:col-span-4 glass-card rounded-xl p-6 shadow-2xl">
                  <div className="flex justify-between items-center mb-6">
                    <h4 className="font-headline-md text-lg text-white font-extrabold tracking-tight">Assigned Tasks</h4>
                    <button 
                      onClick={() => setIsTaskModalOpen(true)}
                      className="p-1.5 rounded-lg bg-surface-container-highest border border-outline-variant hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">filter_list</span>
                    </button>
                  </div>

                  <div className="space-y-6 select-none">
                    {tasks.map((task) => {
                      const priorityColors = {
                        high: 'bg-rose-500/20 text-rose-400 border border-rose-500/30',
                        medium: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
                        low: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      };
                      const priorityColor = priorityColors[task.priority] || priorityColors.medium;

                      const progressPercents = {
                        todo: 10,
                        in_progress: 50,
                        completed: 100
                      };
                      const progressPercent = progressPercents[task.status] || 0;

                      const progressColors = {
                        todo: 'bg-rose-500',
                        in_progress: 'bg-amber-500',
                        completed: 'bg-emerald-500'
                      };
                      const progressColor = progressColors[task.status] || 'bg-slate-500';

                      const initials = `${task.assignee_first_name?.[0] || ''}${task.assignee_last_name?.[0] || ''}`.toUpperCase() || '?';
                      const colorIndex = (task.assigned_to || 0) % 5;
                      const gradients = [
                        'from-[#e06666]/35 to-[#cc0000]/25 text-[#f4c2c2] border-[#cc0000]/15',
                        'from-[#93c47d]/35 to-[#38761d]/25 text-[#b6d7a8] border-[#38761d]/15',
                        'from-[#76a5af]/35 to-[#1155cc]/25 text-[#a4c2f4] border-[#1155cc]/15',
                        'from-[#ffd966]/35 to-[#f1c232]/25 text-[#ffe599] border-[#f1c232]/15',
                        'from-[#8e7cc3]/35 to-[#351c75]/25 text-[#b4a7d6] border-[#351c75]/15'
                      ];
                      const gradientClass = gradients[colorIndex];

                      return (
                        <div key={task.id} className="space-y-2.5">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className={`${priorityColor} text-[8px] px-2 py-0.5 rounded font-extrabold uppercase tracking-wide border`}>
                                {task.priority}
                              </span>
                              <h5 className="text-xs font-bold text-white mt-1.5">{task.title}</h5>
                            </div>
                            
                            {task.assigned_to && (
                              <div className={`w-5.5 h-5.5 rounded-full bg-gradient-to-br ${gradientClass} flex items-center justify-center font-bold text-[9px] border shadow`} title={`${task.assignee_first_name} ${task.assignee_last_name || ''}`}>
                                {initials}
                              </div>
                            )}
                          </div>
                          <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden border border-slate-800/40">
                            <div className={`h-full ${progressColor} rounded-full transition-all`} style={{ width: `${progressPercent}%` }}></div>
                          </div>
                          <div className="flex justify-between text-[9px] font-semibold text-on-surface-variant font-mono">
                            <span className="capitalize">{task.status?.replace('_', ' ')} ({progressPercent}%)</span>
                            <span>{task.due_date ? new Date(task.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'No deadline'}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button 
                    onClick={() => setIsTaskModalOpen(true)}
                    className="w-full mt-7 py-3 border border-dashed border-outline-variant hover:border-primary hover:text-primary rounded-xl text-xs font-bold text-on-surface-variant bg-transparent transition-all cursor-pointer"
                  >
                    + Add New Task
                  </button>
                </div>

              </div>
            </>
          )}

          {currentTab === 'settings' && (
            /* ========================================================================= */
            /* 2. PROFILE SETTINGS & ACCOUNT SECURITY (SETTINGS)                         */
            /* ========================================================================= */
            <div className="max-w-4xl mx-auto py-8 mt-2">
              <div className="flex items-center justify-between border-b border-[#2b3a4a]/40 pb-4 mb-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
                    Profile & Account Settings
                  </h2>
                  <p className="text-xs text-on-surface-variant mt-1">
                    Manage your personal information, security preferences, and session controls.
                  </p>
                </div>
                <button 
                  onClick={() => setCurrentTab('dashboard')}
                  className="flex items-center gap-1 text-xs text-primary font-bold hover:underline bg-transparent border-none cursor-pointer"
                >
                  Back to Dashboard
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Left Side: Profile Card */}
                <div className="md:col-span-1 space-y-6">
                  <div className="glass-card p-5 rounded-2xl">
                    <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider mb-4 flex items-center gap-1.5 border-b border-[#2b3a4a]/20 pb-3">
                      <span className="material-symbols-outlined text-primary text-md">badge</span>
                      Profile Identity
                    </h3>
                    {user?.profile_image && (
                      <div className="flex justify-center mb-5 mt-2">
                        <img 
                          alt="Profile Picture" 
                          className="w-16 h-16 rounded-full border-2 border-outline-variant object-cover shadow" 
                          src={user.profile_image} 
                        />
                      </div>
                    )}
                    <div className="space-y-3.5">
                      <div>
                        <span className="text-[9px] text-[#908fa0] uppercase font-semibold block">Full Name</span>
                        <span className="text-xs text-white font-bold block mt-0.5">{user?.first_name} {user?.last_name || ''}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-[#908fa0] uppercase font-semibold block">System Authority</span>
                        <span className="inline-block px-1.5 py-0.5 bg-[#4edea3]/10 border border-[#4edea3]/20 rounded text-[#4edea3] font-extrabold uppercase text-[9px] tracking-wider mt-1.5">
                          {user?.role || 'Administrator'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-[#908fa0] uppercase font-semibold block">Email Address</span>
                        <span className="text-xs text-white font-bold block mt-0.5 truncate">{user?.email}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-[#908fa0] uppercase font-semibold block">Account Status</span>
                        <span className="text-emerald-400 font-bold text-xs flex items-center gap-1.5 mt-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> Authorized (Active)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side: Settings Forms */}
                <div className="md:col-span-2 space-y-6">
                  
                  {/* Account Security Settings */}
                  <div className="glass-card p-6 rounded-2xl">
                    <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider mb-4 flex items-center gap-1.5 border-b border-[#2b3a4a]/20 pb-3">
                      <span className="material-symbols-outlined text-primary text-md">security</span>
                      Security Preferences
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <input type="checkbox" defaultChecked id="alert-logs" className="mt-0.5 w-4 h-4 rounded bg-[#101415] border-[#464554] text-primary focus:ring-primary cursor-pointer" />
                        <label htmlFor="alert-logs" className="text-xs text-slate-300 leading-tight cursor-pointer font-medium select-none">
                          Notify me via email regarding suspicious login activities
                        </label>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <input type="checkbox" id="mfa-login" className="mt-0.5 w-4 h-4 rounded bg-[#101415] border-[#464554] text-primary focus:ring-primary cursor-pointer" />
                        <label htmlFor="mfa-login" className="text-xs text-slate-300 leading-tight cursor-pointer font-medium select-none">
                          Enable multi-factor email confirmation prompts on new device authorization
                        </label>
                      </div>

                      <div className="flex items-start gap-3">
                        <input type="checkbox" defaultChecked id="session-timeout" className="mt-0.5 w-4 h-4 rounded bg-[#101415] border-[#464554] text-primary focus:ring-primary cursor-pointer" />
                        <label htmlFor="session-timeout" className="text-xs text-slate-300 leading-tight cursor-pointer font-medium select-none">
                          Automatically clean dynamic browser caching and memory states on console exit
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Password Modification Mock */}
                  <div className="glass-card p-6 rounded-2xl">
                    <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider mb-4 flex items-center gap-1.5 border-b border-[#2b3a4a]/20 pb-3">
                      <span className="material-symbols-outlined text-primary text-md">lock_reset</span>
                      Change Password
                    </h3>

                    <form onSubmit={(e) => { e.preventDefault(); alert('Password update request submitted successfully.'); }} className="space-y-3.5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] text-[#908fa0] uppercase font-bold">Current Password</label>
                          <input type="password" placeholder="••••••••" className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700" required />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] text-[#908fa0] uppercase font-bold">New Password</label>
                          <input type="password" placeholder="••••••••" className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700" required />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] text-[#908fa0] uppercase font-bold">Confirm Password</label>
                          <input type="password" placeholder="••••••••" className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700" required />
                        </div>
                      </div>
                      <div className="flex justify-end pt-2">
                        <button type="submit" className="bg-primary text-on-primary font-bold px-4 py-2 rounded-lg text-[10px] uppercase shadow-md shadow-primary/10 hover:opacity-90 active:scale-95 transition-all cursor-pointer">
                          Update Password
                        </button>
                      </div>
                    </form>
                  </div>

                </div>

              </div>
            </div>
          )}

          {currentTab === 'categories' && (
            /* ========================================================================= */
            /* 2. PRODUCT CATEGORY TAB VIEW                                              */
            /* ========================================================================= */
            <>
              {/* Header & Category Action Trigger Items */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 mt-2">
                <div>
                  <h2 className="font-headline-lg text-white text-3xl font-extrabold tracking-tight">Product Categories</h2>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                    Manage classifications and catalogs to structure inventory assets seamlessly.
                  </p>
                </div>
                <div>
                  <button 
                    onClick={() => {
                      setEditingCategory(null);
                      setCategoryForm({ name: '', description: '' });
                      setCategoryImagePreview(null);
                      setCategoryImageFile(null);
                      setCategoryError('');
                      setIsCategoryModalOpen(true);
                    }}
                    className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">category</span>
                    Add Category
                  </button>
                </div>
              </div>

              {/* Filtering Search Bar */}
              <div className="mb-6 max-w-md">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-slate-500">search</span>
                  <input 
                    className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-600" 
                    placeholder="Search categories by name or description..." 
                    type="text"
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Loader or Grid cards */}
              {categoriesLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="animate-spin text-primary w-10 h-10 mb-4" />
                  <p className="text-xs text-slate-400 font-semibold tracking-wide">Loading categories ledger...</p>
                </div>
              ) : categories.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center max-w-lg mx-auto">
                  <div className="inline-flex p-4 bg-primary/10 text-primary border border-primary/20 rounded-full mb-4">
                    <Info size={36} />
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">No product categories found</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6">
                    Start structuring your inventory catalog by registering your first product category right now.
                  </p>
                  <button 
                    onClick={() => {
                      setEditingCategory(null);
                      setCategoryForm({ name: '', description: '' });
                      setCategoryImagePreview(null);
                      setCategoryImageFile(null);
                      setCategoryError('');
                      setIsCategoryModalOpen(true);
                    }}
                    className="px-5 py-2.5 bg-primary text-on-primary text-xs font-bold rounded-lg shadow hover:opacity-90 transition-all"
                  >
                    Create Category
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {categories
                    .filter(cat => 
                      cat.name.toLowerCase().includes(categorySearch.toLowerCase()) || 
                      (cat.description && cat.description.toLowerCase().includes(categorySearch.toLowerCase()))
                    )
                    .map((cat) => (
                      <div key={cat.id} className="glass-card rounded-2xl flex flex-col justify-between hover:scale-[1.01] transition-transform duration-200 border-t-2 border-primary/45 overflow-hidden">
                        
                        {/* Category Image Header Panel */}
                        <div className="w-full h-32 relative bg-surface-container-highest overflow-hidden border-b border-[#2b3a4a]/20">
                          {cat.image_url ? (
                            <img 
                              alt={cat.name} 
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" 
                              src={cat.image_url} 
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-tr from-slate-900 via-primary/10 to-[#101415] flex flex-col items-center justify-center relative">
                              <span className="material-symbols-outlined text-[36px] text-primary/30">category</span>
                              <div className="absolute bottom-2 left-3">
                                <span className="text-[9px] text-slate-500 uppercase tracking-widest font-extrabold font-mono">No Image Asset</span>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="text-sm font-extrabold text-white leading-tight truncate pr-2" title={cat.name}>{cat.name}</h3>
                              <span className="text-[9px] font-extrabold uppercase bg-primary-container/20 text-primary px-1.5 py-0.5 rounded border border-primary-container/25 whitespace-nowrap">
                                ID: #{cat.id}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed mb-6 min-h-[40px] line-clamp-2">
                              {cat.description || 'No description provided.'}
                            </p>
                          </div>

                          <div>
                            {/* Badges and metadata */}
                            <div className="space-y-2 mb-4 pt-3 border-t border-[#2b3a4a]/10 text-[10px] text-slate-400">
                              <div className="flex justify-between items-center">
                                <span className="flex items-center gap-1">
                                  <span className="material-symbols-outlined text-[12px]">inventory_2</span> Products:
                                </span>
                                <span className="font-bold text-white bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">
                                  {cat.product_count || 0}
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="flex items-center gap-1">
                                  <span className="material-symbols-outlined text-[12px]">person</span> Creator:
                                </span>
                                <span className="font-semibold text-slate-300 truncate max-w-[120px]">
                                  {cat.creator_first_name ? `${cat.creator_first_name} ${cat.creator_last_name || ''}` : 'System'}
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="flex items-center gap-1">
                                  <span className="material-symbols-outlined text-[12px]">calendar_today</span> Created:
                                </span>
                                <span className="font-mono text-[9.5px]">
                                  {new Date(cat.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                </span>
                              </div>
                            </div>

                            {/* Quick Action Buttons */}
                            <div className="grid grid-cols-2 gap-2">
                              <button 
                                onClick={() => {
                                  setEditingCategory(cat);
                                  setCategoryForm({ name: cat.name, description: cat.description || '' });
                                  setCategoryImagePreview(cat.image_url || null);
                                  setCategoryImageFile(null);
                                  setCategoryError('');
                                  setIsCategoryModalOpen(true);
                                }}
                                className="py-1.5 bg-[#1f2833]/30 border border-[#2b3a4a]/30 hover:bg-[#1f2833]/55 text-slate-300 font-bold text-[10px] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
                              >
                                <span className="material-symbols-outlined text-[12px]">edit</span> Edit
                              </button>
                              <button 
                                onClick={() => {
                                  setCategoryToDelete(cat);
                                  setIsCategoryDeleteModalOpen(true);
                                }}
                                className="py-1.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 font-bold text-[10px] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
                              >
                                <span className="material-symbols-outlined text-[12px]">delete</span> Delete
                              </button>
                            </div>
                          </div>
                        </div>

                      </div>
                    ))}
                </div>
              )}
            </>
          )}

          {currentTab === 'products' && (
            /* ========================================================================= */
            /* 3. PRODUCT INVENTORY CATALOG TAB VIEW                                     */
            /* ========================================================================= */
            <>
              {/* Header & Product Action Trigger Items */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 mt-2">
                <div>
                  <h2 className="font-headline-lg text-white text-3xl font-extrabold tracking-tight">Product Catalog</h2>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                    Manage inventory assets, check SKU constraints, and monitor stock levels in real time.
                  </p>
                </div>
                <div>
                  <button 
                    onClick={() => {
                      setEditingProduct(null);
                      setProductForm({
                        name: '',
                        sku: '',
                        description: '',
                        costPrice: '',
                        sellingPrice: '',
                        stockQuantity: '',
                        minStockAlert: '',
                        barcode: '',
                        brand: '',
                        status: 'active',
                        categoryId: categories[0]?.id || ''
                      });
                      setProductImagePreview(null);
                      setProductImageFile(null);
                      setProductError('');
                      setIsProductModalOpen(true);
                    }}
                    className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">add_box</span>
                    Add Product
                  </button>
                </div>
              </div>

              {/* Filtering Search Bar */}
              <div className="mb-6 max-w-md">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-slate-500">search</span>
                  <input 
                    className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-600" 
                    placeholder="Search products by name, SKU, or brand..." 
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Loader or Grid cards */}
              {productsLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="animate-spin text-primary w-10 h-10 mb-4" />
                  <p className="text-xs text-slate-400 font-semibold tracking-wide">Loading product catalog...</p>
                </div>
              ) : products.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center max-w-lg mx-auto animate-fade-in">
                  <div className="inline-flex p-4 bg-primary/10 text-primary border border-primary/20 rounded-full mb-4">
                    <Info size={36} />
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">No products found in inventory</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6">
                    Start building your catalog by registering your first product stock record. Ensure categories are created beforehand to link records.
                  </p>
                  <button 
                    onClick={() => {
                      setEditingProduct(null);
                      setProductForm({
                        name: '',
                        sku: '',
                        description: '',
                        costPrice: '',
                        sellingPrice: '',
                        stockQuantity: '',
                        minStockAlert: '',
                        barcode: '',
                        brand: '',
                        status: 'active',
                        categoryId: categories[0]?.id || ''
                      });
                      setProductImagePreview(null);
                      setProductImageFile(null);
                      setProductError('');
                      setIsProductModalOpen(true);
                    }}
                    className="px-5 py-2.5 bg-primary text-on-primary text-xs font-bold rounded-lg shadow hover:opacity-90 transition-all cursor-pointer"
                  >
                    Add Product Asset
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {products
                    .filter(prod => 
                      prod.name.toLowerCase().includes(productSearch.toLowerCase()) || 
                      (prod.sku && prod.sku.toLowerCase().includes(productSearch.toLowerCase())) ||
                      (prod.brand && prod.brand.toLowerCase().includes(productSearch.toLowerCase()))
                    )
                    .map((prod) => {
                      const alertInfo = getProductStockAlert(prod);
                      return (
                        <div key={prod.id} className={`glass-card rounded-2xl flex flex-col justify-between hover:scale-[1.01] transition-transform duration-200 border-t-2 ${prod.stock_quantity <= prod.min_stock_alert ? 'border-error/60' : 'border-primary/45'} overflow-hidden shadow-lg`}>
                          
                          {/* Cover Image Banner */}
                          <div className="w-full h-40 relative bg-surface-container-highest overflow-hidden border-b border-[#2b3a4a]/20">
                            {prod.product_image ? (
                              <img 
                                alt={prod.name} 
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" 
                                src={prod.product_image} 
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-tr from-slate-900 via-primary/10 to-[#101415] flex flex-col items-center justify-center relative">
                                <span className="material-symbols-outlined text-[40px] text-primary/30">inventory_2</span>
                                <div className="absolute bottom-2 left-3">
                                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-extrabold font-mono">No Image Asset</span>
                                </div>
                              </div>
                            )}
                            
                            {/* Stock Banner Alert Badge overlay */}
                            <div className="absolute top-3 right-3">
                              <span className={`${alertInfo.stockColor} text-[9px] font-extrabold uppercase px-2 py-0.5 rounded border border-white/5 shadow-md`}>
                                {alertInfo.status}
                              </span>
                            </div>
                          </div>

                          <div className="p-5 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start mb-2">
                                <h3 className="text-sm font-extrabold text-white leading-tight truncate pr-2" title={prod.name}>
                                  {prod.name}
                                </h3>
                                <span className="text-[9px] font-mono font-extrabold uppercase bg-slate-900 border border-slate-800 text-slate-300 px-1.5 py-0.5 rounded whitespace-nowrap">
                                  {prod.sku || `ID: #${prod.id}`}
                                </span>
                              </div>
                              <p className="text-xs text-slate-400 leading-relaxed mb-4 min-h-[36px] line-clamp-2">
                                {prod.description || 'No description provided.'}
                              </p>
                            </div>

                            <div>
                              {/* Metadata list */}
                              <div className="space-y-2 mb-4 pt-3 border-t border-[#2b3a4a]/10 text-[10px] text-slate-400">
                                
                                {/* Stock Count */}
                                <div className="flex justify-between items-center">
                                  <span className="flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[12px]">inventory_2</span> Available Stock:
                                  </span>
                                  <span className={`font-bold font-mono text-white ${prod.stock_quantity <= prod.min_stock_alert ? 'text-error font-extrabold' : ''} bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded`}>
                                    {prod.stock_quantity} units
                                  </span>
                                </div>

                                {/* Cost vs Selling Price */}
                                <div className="flex justify-between items-center">
                                  <span className="flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[12px]">payments</span> Cost / Selling:
                                  </span>
                                  <span className="font-semibold font-mono text-slate-300">
                                    <span className="text-slate-500">₹{prod.cost_price?.toLocaleString('en-IN') || '0.00'}</span>
                                    <span className="text-slate-600 mx-1">/</span>
                                    <span className="text-emerald-400 font-bold">₹{prod.selling_price?.toLocaleString('en-IN')}</span>
                                  </span>
                                </div>

                                {/* Category */}
                                <div className="flex justify-between items-center">
                                  <span className="flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[12px]">category</span> Category:
                                  </span>
                                  <span className="font-semibold text-slate-300 bg-primary-container/10 px-1.5 py-0.5 rounded border border-primary-container/15">
                                    {prod.category_name || 'Unassigned'}
                                  </span>
                                </div>

                                {/* Brand & Barcode */}
                                <div className="flex justify-between items-center">
                                  <span className="flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[12px]">tag</span> Brand / Barcode:
                                  </span>
                                  <span className="font-semibold text-slate-300 truncate max-w-[140px]" title={`${prod.brand || 'No Brand'} - ${prod.barcode || 'No Barcode'}`}>
                                    {prod.brand || 'Generic'}
                                    {prod.barcode && <span className="text-slate-600 font-mono text-[9px] ml-1">({prod.barcode})</span>}
                                  </span>
                                </div>

                                {/* Status */}
                                <div className="flex justify-between items-center">
                                  <span className="flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[12px]">toggle_on</span> Status:
                                  </span>
                                  <span className={`font-bold uppercase text-[9px] ${prod.status === 'active' ? 'text-emerald-400' : 'text-slate-500'}`}>
                                    {prod.status}
                                  </span>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="grid grid-cols-2 gap-2">
                                <button 
                                  onClick={() => {
                                    setEditingProduct(prod);
                                    setProductForm({
                                      name: prod.name,
                                      sku: prod.sku || '',
                                      description: prod.description || '',
                                      costPrice: prod.cost_price ?? '',
                                      sellingPrice: prod.selling_price ?? '',
                                      stockQuantity: prod.stock_quantity ?? '',
                                      minStockAlert: prod.min_stock_alert ?? '',
                                      barcode: prod.barcode || '',
                                      brand: prod.brand || '',
                                      status: prod.status || 'active',
                                      categoryId: prod.category_id || ''
                                    });
                                    setProductImagePreview(prod.product_image || null);
                                    setProductImageFile(null);
                                    setProductError('');
                                    setIsProductModalOpen(true);
                                  }}
                                  className="py-1.5 bg-[#1f2833]/30 border border-[#2b3a4a]/30 hover:bg-[#1f2833]/55 text-slate-300 font-bold text-[10px] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
                                >
                                  <span className="material-symbols-outlined text-[12px]">edit</span> Edit
                                </button>
                                <button 
                                  onClick={() => {
                                    setProductToDelete(prod);
                                    setIsProductDeleteModalOpen(true);
                                  }}
                                  className="py-1.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 font-bold text-[10px] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
                                >
                                  <span className="material-symbols-outlined text-[12px]">delete</span> Delete
                                </button>
                              </div>
                            </div>
                          </div>

                        </div>
                      );
                    })}
                </div>
              )}
            </>
          )}

          {currentTab === 'customers' && (
            /* ========================================================================= */
            /* 4. CUSTOMER DIRECTORY CRM PANEL                                           */
            /* ========================================================================= */
            <>
              {/* Header & Customer Action Trigger Items */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 mt-2">
                <div>
                  <h2 className="font-headline-lg text-white text-3xl font-extrabold tracking-tight">Customer Directory</h2>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                    Manage client profiles, check transaction history, and manage CRM communication indices.
                  </p>
                </div>
                <div>
                  <button 
                    onClick={() => {
                      setEditingCustomer(null);
                      setCustomerForm({
                        firstName: '',
                        lastName: '',
                        email: '',
                        phone: '',
                        address: '',
                        city: '',
                        state: '',
                        country: '',
                        postalCode: ''
                      });
                      setCustomerError('');
                      setIsCustomerModalOpen(true);
                    }}
                    className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">person_add</span>
                    Add Customer
                  </button>
                </div>
              </div>

              {/* Filtering Search Bar */}
              <div className="mb-6 max-w-md">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-slate-500">search</span>
                  <input 
                    className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-600" 
                    placeholder="Search customers by name, email, or phone..." 
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Loader or Grid Cards */}
              {customersLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="animate-spin text-primary w-10 h-10 mb-4" />
                  <p className="text-xs text-slate-400 font-semibold tracking-wide">Loading customer registry...</p>
                </div>
              ) : customers.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center max-w-lg mx-auto">
                  <div className="inline-flex p-4 bg-primary/10 text-primary border border-primary/20 rounded-full mb-4">
                    <span className="material-symbols-outlined text-[36px]">group</span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">No customers registered</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6">
                    Start tracking sales and managing transactions by registering your first customer profile.
                  </p>
                  <button 
                    onClick={() => {
                      setEditingCustomer(null);
                      setCustomerForm({
                        firstName: '',
                        lastName: '',
                        email: '',
                        phone: '',
                        address: '',
                        city: '',
                        state: '',
                        country: '',
                        postalCode: ''
                      });
                      setCustomerError('');
                      setIsCustomerModalOpen(true);
                    }}
                    className="px-5 py-2.5 bg-primary text-on-primary text-xs font-bold rounded-lg shadow hover:opacity-90 transition-all cursor-pointer"
                  >
                    Create Customer
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {customers
                    .filter(c => {
                      const searchStr = `${c.first_name || ''} ${c.last_name || ''} ${c.email || ''} ${c.phone || ''}`.toLowerCase();
                      return searchStr.includes(customerSearch.toLowerCase());
                    })
                    .map((c) => {
                      const fullName = `${c.first_name || ''} ${c.last_name || ''}`.trim();
                      const initials = fullName.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2) || 'WC';
                      return (
                        <div key={c.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between hover:scale-[1.01] transition-transform duration-200 border-t-2 border-primary/45 overflow-hidden shadow-lg">
                          <div>
                            <div className="flex items-center gap-3.5 mb-4 border-b border-[#2b3a4a]/10 pb-3">
                              <div className="w-10 h-10 rounded-full bg-primary/20 text-primary border border-white/5 flex items-center justify-center font-bold text-xs uppercase">
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <h3 className="text-xs font-extrabold text-white truncate" title={fullName}>{fullName}</h3>
                                <span className="text-[9px] text-[#908fa0] font-mono mt-0.5 block">Customer ID: #{c.id}</span>
                              </div>
                            </div>

                            <div className="space-y-2 mb-6 text-[10px] text-slate-400 text-left font-sans">
                              <div className="flex items-start gap-1.5">
                                <span className="material-symbols-outlined text-[12px] mt-0.5 text-slate-500">mail</span>
                                <span className="truncate max-w-[190px]" title={c.email}>{c.email || 'No email provided'}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[12px] text-slate-500">phone</span>
                                <span>{c.phone || 'No phone provided'}</span>
                              </div>
                              <div className="flex items-start gap-1.5">
                                <span className="material-symbols-outlined text-[12px] mt-0.5 text-slate-500">location_on</span>
                                <span className="line-clamp-2 leading-tight">
                                  {c.address ? `${c.address}, ${c.city || ''} ${c.state || ''}` : 'No address provided'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div>
                            {/* Actions */}
                            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#2b3a4a]/10">
                              <button 
                                onClick={() => {
                                  setEditingCustomer(c);
                                  setCustomerForm({
                                    firstName: c.first_name || '',
                                    lastName: c.last_name || '',
                                    email: c.email || '',
                                    phone: c.phone || '',
                                    address: c.address || '',
                                    city: c.city || '',
                                    state: c.state || '',
                                    country: c.country || '',
                                    postalCode: c.postal_code || ''
                                  });
                                  setCustomerError('');
                                  setIsCustomerModalOpen(true);
                                }}
                                className="py-1.5 bg-[#1f2833]/30 border border-[#2b3a4a]/30 hover:bg-[#1f2833]/55 text-slate-300 font-bold text-[10px] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
                              >
                                <span className="material-symbols-outlined text-[12px]">edit</span> Edit
                              </button>
                              <button 
                                onClick={() => {
                                  setCustomerToDelete(c);
                                  setIsCustomerDeleteModalOpen(true);
                                }}
                                className="py-1.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 font-bold text-[10px] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
                              >
                                <span className="material-symbols-outlined text-[12px]">delete</span> Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </>
          )}

          {currentTab === 'orders' && (
            /* ========================================================================= */
            /* 5. SALES ORDER & INVOICE REGISTRY PANEL                                    */
            /* ========================================================================= */
            <>
              {/* Header & Order Action Trigger Items */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 mt-2">
                <div>
                  <h2 className="font-headline-lg text-white text-3xl font-extrabold tracking-tight">Sales Orders</h2>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                    Track customer invoices, payment logs, shipping status updates, and transaction histories.
                  </p>
                </div>
                <div>
                  <button 
                    onClick={() => {
                      setCheckoutForm({
                        customerId: '',
                        items: [{ product_id: '', quantity: 1, unit_price: 0 }],
                        paymentMethod: 'Cash',
                        notes: '',
                        discountAmount: 0,
                        shippingCharge: 0,
                        paymentStatus: 'pending',
                        orderStatus: 'pending'
                      });
                      setOrderError('');
                      setIsOrderModalOpen(true);
                    }}
                    className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">receipt_long</span>
                    Create Order
                  </button>
                </div>
              </div>

              {/* Filtering Search Bar */}
              <div className="mb-6 max-w-md">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-slate-500">search</span>
                  <input 
                    className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-600" 
                    placeholder="Search orders by number, customer..." 
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Table Ledger */}
              {ordersLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="animate-spin text-primary w-10 h-10 mb-4" />
                  <p className="text-xs text-slate-400 font-semibold tracking-wide">Loading sales orders ledger...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center max-w-lg mx-auto">
                  <div className="inline-flex p-4 bg-primary/10 text-primary border border-primary/20 rounded-full mb-4">
                    <span className="material-symbols-outlined text-[36px]">receipt_long</span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">No orders recorded</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6">
                    Launch a new customer checkout to generate orders, register payment invoices, and deduct stock.
                  </p>
                  <button 
                    onClick={() => {
                      setCheckoutForm({
                        customerId: '',
                        items: [{ product_id: '', quantity: 1, unit_price: 0 }],
                        paymentMethod: 'Cash',
                        notes: '',
                        discountAmount: 0,
                        shippingCharge: 0,
                        paymentStatus: 'pending',
                        orderStatus: 'pending'
                      });
                      setOrderError('');
                      setIsOrderModalOpen(true);
                    }}
                    className="px-5 py-2.5 bg-primary text-on-primary text-xs font-bold rounded-lg shadow hover:opacity-90 transition-all cursor-pointer"
                  >
                    Launch Checkout
                  </button>
                </div>
              ) : (
                <div className="glass-card rounded-xl overflow-hidden shadow-2xl">
                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-surface-container-high/40">
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Order #</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Customer</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Placed Date</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Payment Method</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Payments</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Ship Status</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Total Spent</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/10 text-slate-300">
                        {orders
                          .filter(item => {
                            const cName = `${item.customer_first_name || ''} ${item.customer_last_name || ''}`.toLowerCase();
                            const oNum = (item.order_number || item.id || '').toString().toLowerCase();
                            const query = orderSearch.toLowerCase();
                            return cName.includes(query) || oNum.includes(query);
                          })
                          .map((item) => {
                            const customerName = `${item.customer_first_name || ''} ${item.customer_last_name || ''}`.trim() || 'Walk-in Customer';
                            const date = new Date(item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
                            
                            let payTextColor = 'text-primary';
                            let payBgColor = 'bg-primary/20';
                            if (item.payment_status?.toLowerCase() === 'pending') {
                              payTextColor = 'text-secondary';
                              payBgColor = 'bg-secondary/20';
                            } else if (item.payment_status?.toLowerCase() === 'failed' || item.payment_status?.toLowerCase() === 'overdue') {
                              payTextColor = 'text-error';
                              payBgColor = 'bg-error/20';
                            } else if (item.payment_status?.toLowerCase() === 'refunded') {
                              payTextColor = 'text-outline';
                              payBgColor = 'bg-outline/20';
                            }

                            let shipTextColor = 'text-primary';
                            let shipBgColor = 'bg-primary/20';
                            if (item.order_status?.toLowerCase() === 'pending') {
                              shipTextColor = 'text-secondary';
                              shipBgColor = 'bg-secondary/20';
                            } else if (item.order_status?.toLowerCase() === 'cancelled') {
                              shipTextColor = 'text-error';
                              shipBgColor = 'bg-error/20';
                            } else if (item.order_status?.toLowerCase() === 'shipped') {
                              shipTextColor = 'text-tertiary';
                              shipBgColor = 'bg-tertiary/20';
                            }

                            return (
                              <tr key={item.id} className="hover:bg-surface-variant/20 transition-colors">
                                <td className="px-6 py-4 font-bold text-xs text-white font-mono">{item.order_number || item.id}</td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-extrabold text-primary border border-white/5 uppercase">
                                      {customerName.split(' ').map(n => n.charAt(0)).join('').slice(0, 2) || 'WC'}
                                    </div>
                                    <span className="text-xs font-bold text-slate-300">{customerName}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-xs text-[#908fa0]">{date}</td>
                                <td className="px-6 py-4 text-xs font-semibold text-slate-300">{item.payment_method}</td>
                                <td className="px-6 py-4">
                                  <span className={`px-2 py-0.5 bg-slate-900 border border-outline-variant/30 text-[9px] font-extrabold rounded uppercase tracking-wider ${payTextColor}`}>
                                    {item.payment_status}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`px-2 py-0.5 bg-slate-900 border border-outline-variant/30 text-[9px] font-extrabold rounded uppercase tracking-wider ${shipTextColor}`}>
                                    {item.order_status}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-xs font-extrabold font-mono text-white">₹{item.total_amount?.toLocaleString('en-IN')}</td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex justify-end gap-2">
                                    <button 
                                      onClick={() => fetchOrderById(item.id)}
                                      title="View/Print Invoice"
                                      className="p-1.5 bg-[#1f2833]/30 border border-[#2b3a4a]/30 hover:bg-[#1f2833]/55 text-slate-300 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                                    >
                                      <span className="material-symbols-outlined text-[16px]">receipt</span>
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setOrderToUpdateStatus(item);
                                        setStatusForm({ orderStatus: item.order_status, paymentStatus: item.payment_status });
                                        setIsOrderStatusModalOpen(true);
                                      }}
                                      title="Update Status"
                                      className="p-1.5 bg-[#1f2833]/30 border border-[#2b3a4a]/30 hover:bg-[#1f2833]/55 text-slate-300 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                                    >
                                      <span className="material-symbols-outlined text-[16px]">sync_alt</span>
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setOrderToDelete(item);
                                        setIsOrderDeleteModalOpen(true);
                                      }}
                                      title="Delete Order"
                                      className="p-1.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                                    >
                                      <span className="material-symbols-outlined text-[16px]">delete</span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {currentTab === 'expenses' && (
            /* ========================================================================= */
            /* 6. CORPORATE EXPENSES CRM PANEL                                            */
            /* ========================================================================= */
            <>
              {/* Header & Expense Action Trigger Items */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 mt-2">
                <div>
                  <h2 className="font-headline-lg text-white text-3xl font-extrabold tracking-tight">Corporate Expenses</h2>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                    Log operational expenditures, map categories, track vendor disbursements, and secure billing approvals.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => {
                      setEditingExpense(null);
                      setExpenseForm({
                        title: '',
                        expenseCategoryId: expenseCategories[0]?.id || '',
                        description: '',
                        amount: '',
                        expenseDate: new Date().toISOString().split('T')[0],
                        paymentMethod: 'Cash',
                        receiptImage: '',
                        vendorName: '',
                        status: 'approved'
                      });
                      setReceiptImageFile(null);
                      setReceiptImagePreview(null);
                      setExpenseError('');
                      setIsExpenseModalOpen(true);
                    }}
                    className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">payments</span>
                    Log Expense
                  </button>
                </div>
              </div>

              {/* Filtering Search Bar */}
              <div className="mb-6 max-w-md">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-slate-500">search</span>
                  <input 
                    className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-600" 
                    placeholder="Search expenses by title, category, vendor..." 
                    type="text"
                    value={expenseSearch}
                    onChange={(e) => setExpenseSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Loader or Table Ledger */}
              {expensesLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="animate-spin text-primary w-10 h-10 mb-4" />
                  <p className="text-xs text-slate-400 font-semibold tracking-wide">Loading operational expenses...</p>
                </div>
              ) : expenses.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center max-w-lg mx-auto">
                  <div className="inline-flex p-4 bg-primary/10 text-primary border border-primary/20 rounded-full mb-4">
                    <span className="material-symbols-outlined text-[36px]">payments</span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">No expenses logged</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6">
                    Start tracking operational cash outflows by logging your first corporate transaction.
                  </p>
                  <button 
                    onClick={() => {
                      setEditingExpense(null);
                      setExpenseForm({
                        title: '',
                        expenseCategoryId: expenseCategories[0]?.id || '',
                        description: '',
                        amount: '',
                        expenseDate: new Date().toISOString().split('T')[0],
                        paymentMethod: 'Cash',
                        receiptImage: '',
                        vendorName: '',
                        status: 'approved'
                      });
                      setReceiptImageFile(null);
                      setReceiptImagePreview(null);
                      setExpenseError('');
                      setIsExpenseModalOpen(true);
                    }}
                    className="px-5 py-2.5 bg-primary text-on-primary text-xs font-bold rounded-lg shadow hover:opacity-90 transition-all cursor-pointer"
                  >
                    Log Expense
                  </button>
                </div>
              ) : (
                <div className="glass-card rounded-xl overflow-hidden shadow-2xl">
                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-surface-container-high/40">
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Title / Description</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Category</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Amount</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Date</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Payment Channel</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Vendor</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant">Status</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/10 text-slate-300">
                        {expenses
                          .filter(item => {
                            const titleStr = (item.title || '').toLowerCase();
                            const catStr = (item.category_name || item.category || '').toLowerCase();
                            const vendStr = (item.vendor_name || '').toLowerCase();
                            const query = expenseSearch.toLowerCase();
                            return titleStr.includes(query) || catStr.includes(query) || vendStr.includes(query);
                          })
                          .map((item) => {
                            const displayAmount = `₹${item.amount?.toLocaleString('en-IN')}`;
                            const date = new Date(item.expense_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
                            
                            let statusColor = 'text-primary';
                            let statusBg = 'bg-primary/20';
                            if (item.status?.toLowerCase() === 'pending') {
                              statusColor = 'text-secondary';
                              statusBg = 'bg-secondary/20';
                            } else if (item.status?.toLowerCase() === 'rejected') {
                              statusColor = 'text-error';
                              statusBg = 'bg-error/20';
                            }

                            return (
                              <tr key={item.id} className="hover:bg-surface-variant/20 transition-colors">
                                <td className="px-6 py-4 text-left">
                                  <p className="text-xs font-bold text-white truncate max-w-[200px]" title={item.title}>{item.title}</p>
                                  {item.description && (
                                    <p className="text-[9px] text-[#908fa0] truncate max-w-[200px] mt-0.5" title={item.description}>{item.description}</p>
                                  )}
                                </td>
                                <td className="px-6 py-4 text-left">
                                  <span className="text-xs font-semibold text-slate-300 bg-primary-container/10 px-1.5 py-0.5 rounded border border-primary-container/15">
                                    {item.category_name || item.category || 'Operations'}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-xs font-extrabold font-mono text-white text-left">{displayAmount}</td>
                                <td className="px-6 py-4 text-xs text-[#908fa0] text-left">{date}</td>
                                <td className="px-6 py-4 text-xs font-semibold text-slate-300 text-left">{item.payment_method}</td>
                                <td className="px-6 py-4 text-xs text-slate-300 text-left">{item.vendor_name || 'Generic'}</td>
                                <td className="px-6 py-4 text-left">
                                  <span className={`px-2 py-0.5 bg-slate-900 border border-outline-variant/30 text-[9px] font-extrabold rounded uppercase tracking-wider ${statusColor}`}>
                                    {item.status}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                   <div className="flex justify-end gap-2">
                                     {item.receipt_image && (
                                       <a 
                                         href={item.receipt_image} 
                                         target="_blank" 
                                         rel="noopener noreferrer"
                                         title="View Receipt Image"
                                         className="p-1.5 bg-primary/10 border border-primary/20 hover:bg-primary/20 text-primary rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                                       >
                                         <span className="material-symbols-outlined text-[16px]">receipt_long</span>
                                       </a>
                                     )}
                                     <button 
                                       onClick={() => {
                                         setEditingExpense(item);
                                         setExpenseForm({
                                           title: item.title,
                                           expenseCategoryId: item.expense_category_id || '',
                                           description: item.description || '',
                                           amount: item.amount,
                                           expenseDate: item.expense_date.split('T')[0],
                                           paymentMethod: item.payment_method || 'Cash',
                                           receiptImage: item.receipt_image || '',
                                           vendorName: item.vendor_name || '',
                                           status: item.status || 'approved'
                                         });
                                         setReceiptImageFile(null);
                                         setReceiptImagePreview(item.receipt_image || null);
                                         setExpenseError('');
                                         setIsExpenseModalOpen(true);
                                       }}
                                       title="Edit Expense"
                                       className="p-1.5 bg-[#1f2833]/30 border border-[#2b3a4a]/30 hover:bg-[#1f2833]/55 text-slate-300 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                                     >
                                       <span className="material-symbols-outlined text-[16px]">edit</span>
                                     </button>
                                     <button 
                                       onClick={() => {
                                         setExpenseToDelete(item);
                                         setIsExpenseDeleteModalOpen(true);
                                       }}
                                       title="Delete Expense"
                                       className="p-1.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                                     >
                                       <span className="material-symbols-outlined text-[16px]">delete</span>
                                     </button>
                                   </div>
                                 </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {currentTab === 'income' && (
            /* ========================================================================= */
            /* 14. CORPORATE INCOME CRM PANEL                                            */
            /* ========================================================================= */
            <>
              {/* Header & Income Action Trigger Items */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 mt-2">
                <div>
                  <h2 className="font-headline-lg text-white text-3xl font-extrabold tracking-tight">Corporate Revenue / Income</h2>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                    Track corporate cash inflows, invoice settlements, consulting retainers, and e-commerce channel distributions.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => {
                      setEditingIncome(null);
                      setIncomeForm({
                        source: '',
                        amount: '',
                        incomeDate: new Date().toISOString().split('T')[0],
                        paymentMethod: 'Cash',
                        notes: '',
                        orderId: ''
                      });
                      setIncomeError('');
                      setIsIncomeModalOpen(true);
                    }}
                    className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">add_card</span>
                    Log Income
                  </button>
                </div>
              </div>

              {/* Filtering Search Bar */}
              <div className="mb-6 max-w-md">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-slate-500">search</span>
                  <input 
                    className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-600" 
                    placeholder="Search incomes by source, payment channel, notes..." 
                    type="text"
                    value={incomeSearch}
                    onChange={(e) => setIncomeSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Loader or Table Ledger */}
              {incomesLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="animate-spin text-primary w-10 h-10 mb-4" />
                  <p className="text-xs text-slate-400 font-semibold tracking-wide">Loading revenue transactions...</p>
                </div>
              ) : incomes.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center max-w-lg mx-auto">
                  <div className="inline-flex p-4 bg-primary/10 text-primary border border-primary/20 rounded-full mb-4">
                    <span className="material-symbols-outlined text-[36px]">add_card</span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">No income logged</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6">
                    Start tracking operational cash inflows by logging your first corporate revenue receipt.
                  </p>
                  <button 
                    onClick={() => {
                      setEditingIncome(null);
                      setIncomeForm({
                        source: '',
                        amount: '',
                        incomeDate: new Date().toISOString().split('T')[0],
                        paymentMethod: 'Cash',
                        notes: '',
                        orderId: ''
                      });
                      setIncomeError('');
                      setIsIncomeModalOpen(true);
                    }}
                    className="px-5 py-2.5 bg-primary text-on-primary text-xs font-bold rounded-lg shadow hover:opacity-90 transition-all cursor-pointer"
                  >
                    Log Income
                  </button>
                </div>
              ) : (
                <div className="glass-card rounded-xl overflow-hidden shadow-2xl">
                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-surface-container-high/40">
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant text-left">Source / notes</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant text-left">Amount</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant text-left">Date</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant text-left">Payment Channel</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant text-left">Linked Order</th>
                          <th className="px-6 py-4 font-semibold text-[9px] uppercase tracking-widest text-on-surface-variant text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/10 text-slate-300">
                        {incomes
                          .filter(item => {
                            const srcStr = (item.source || '').toLowerCase();
                            const payStr = (item.payment_method || '').toLowerCase();
                            const noteStr = (item.notes || '').toLowerCase();
                            const query = incomeSearch.toLowerCase();
                            return srcStr.includes(query) || payStr.includes(query) || noteStr.includes(query);
                          })
                          .map((item) => {
                            const displayAmount = `₹${item.amount?.toLocaleString('en-IN')}`;
                            const date = new Date(item.income_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
                            const customerName = `${item.customer_first_name || ''} ${item.customer_last_name || ''}`.trim();

                            return (
                              <tr key={item.id} className="hover:bg-surface-variant/20 transition-colors">
                                <td className="px-6 py-4 text-left font-bold text-white">
                                  <p className="text-xs font-bold text-white truncate max-w-[200px]" title={item.source}>{item.source}</p>
                                  {item.notes && (
                                    <p className="text-[9px] text-[#908fa0] truncate max-w-[200px] mt-0.5 font-normal" title={item.notes}>{item.notes}</p>
                                  )}
                                </td>
                                <td className="px-6 py-4 text-xs font-extrabold font-mono text-white text-left">{displayAmount}</td>
                                <td className="px-6 py-4 text-xs text-[#908fa0] text-left">{date}</td>
                                <td className="px-6 py-4 text-xs font-semibold text-slate-300 text-left">{item.payment_method}</td>
                                <td className="px-6 py-4 text-left">
                                  {item.order_id ? (
                                    <div className="flex flex-col">
                                      <span className="text-[11px] font-bold font-mono text-primary">#{item.order_number || item.order_id}</span>
                                      {customerName && <span className="text-[9px] text-[#908fa0] font-sans truncate max-w-[120px]">{customerName}</span>}
                                    </div>
                                  ) : (
                                    <span className="text-xs text-slate-500 italic">Generic</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex justify-end gap-2">
                                    <button 
                                      onClick={() => {
                                        setEditingIncome(item);
                                        setIncomeForm({
                                          source: item.source,
                                          amount: item.amount,
                                          incomeDate: item.income_date.split('T')[0],
                                          paymentMethod: item.payment_method || 'Cash',
                                          notes: item.notes || '',
                                          orderId: item.order_id || ''
                                        });
                                        setIncomeError('');
                                        setIsIncomeModalOpen(true);
                                      }}
                                      title="Edit Income"
                                      className="p-1.5 bg-[#1f2833]/30 border border-[#2b3a4a]/30 hover:bg-[#1f2833]/55 text-slate-300 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                                    >
                                      <span className="material-symbols-outlined text-[16px]">edit</span>
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setIncomeToDelete(item);
                                        setIsIncomeDeleteModalOpen(true);
                                      }}
                                      title="Delete Income"
                                      className="p-1.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                                    >
                                      <span className="material-symbols-outlined text-[16px]">delete</span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {currentTab === 'employees' && (
            /* ========================================================================= */
            /* 15. CORPORATE HR & EMPLOYEE CRM DIRECTORY                                 */
            /* ========================================================================= */
            <>
              {/* Header & HR Actions */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 mt-2">
                <div>
                  <h2 className="font-headline-lg text-white text-3xl font-extrabold tracking-tight">Corporate Staff Directory</h2>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                    Manage human resource department assignments, active system roles, and confidential payroll parameters.
                  </p>
                </div>
                {user?.role === 'admin' && (
                  <div className="flex gap-3">
                    <button 
                      onClick={() => {
                        setEditingEmployee(null);
                        setEmployeeForm({
                          firstName: '',
                          lastName: '',
                          email: '',
                          phone: '',
                          password: '',
                          role: 'employee',
                          department: 'Operations',
                          salary: '',
                          isActive: true,
                          hireDate: new Date().toISOString().split('T')[0],
                          profileImage: ''
                        });
                        setEmployeeError('');
                        setIsEmployeeModalOpen(true);
                      }}
                      className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                    >
                      <Plus size={16} />
                      Register Employee
                    </button>
                  </div>
                )}
              </div>

              {/* Filtering search bar */}
              <div className="mb-6 max-w-md">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-slate-500">search</span>
                  <input 
                    className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-600" 
                    placeholder="Search staff by name, department, role, or phone..." 
                    type="text"
                    value={employeeSearch}
                    onChange={(e) => setEmployeeSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Staff Directory Deck/Grid */}
              {employeesLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="animate-spin text-primary w-10 h-10 mb-4" />
                  <p className="text-xs text-slate-400 font-semibold tracking-wide">Loading staff directory...</p>
                </div>
              ) : employees.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center max-w-lg mx-auto">
                  <div className="inline-flex p-4 bg-primary/10 text-primary border border-primary/20 rounded-full mb-4">
                    <span className="material-symbols-outlined text-[36px]">group</span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">No employee registered</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6">
                    Start establishing your enterprise workforce profiles by registering your first employee account.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {employees
                    .filter(item => {
                      const nameStr = `${item.first_name || ''} ${item.last_name || ''}`.toLowerCase();
                      const deptStr = (item.department || '').toLowerCase();
                      const roleStr = (item.role || '').toLowerCase();
                      const phoneStr = (item.phone || '').toLowerCase();
                      const query = employeeSearch.toLowerCase();
                      return nameStr.includes(query) || deptStr.includes(query) || roleStr.includes(query) || phoneStr.includes(query);
                    })
                    .map((item) => {
                      const initials = `${item.first_name?.[0] || ''}${item.last_name?.[0] || ''}`.toUpperCase() || 'E';
                      
                      // Predefined Harmoni HSL Gradients for initial circle
                      const colorIndex = item.id % 5;
                      const gradients = [
                        'from-[#e06666]/35 to-[#cc0000]/25 text-[#f4c2c2] border-[#cc0000]/15',
                        'from-[#93c47d]/35 to-[#38761d]/25 text-[#b6d7a8] border-[#38761d]/15',
                        'from-[#76a5af]/35 to-[#1155cc]/25 text-[#a4c2f4] border-[#1155cc]/15',
                        'from-[#ffd966]/35 to-[#f1c232]/25 text-[#ffe599] border-[#f1c232]/15',
                        'from-[#8e7cc3]/35 to-[#351c75]/25 text-[#b4a7d6] border-[#351c75]/15'
                      ];
                      
                      const canManage = user?.role === 'admin';
                      const canViewSalary = ['admin', 'manager'].includes(user?.role);
                      const salaryDisplay = item.salary ? `₹${item.salary.toLocaleString('en-IN')}` : '₹0';
                      const hireDate = item.hire_date ? new Date(item.hire_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A';

                      return (
                        <div key={item.id} className={`glass-card rounded-2xl p-6 relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl border ${item.is_active ? 'border-outline-variant/15' : 'border-rose-500/20 bg-rose-500/5'}`}>
                          
                          {/* Inner Radial Glow */}
                          <div className="absolute inset-0 bg-radial-glow opacity-0 hover:opacity-10 transition-opacity pointer-events-none duration-500" />
                          
                          {/* Top Row: Initials Circle & Status Badges */}
                          <div className="flex justify-between items-start mb-5 relative z-10">
                            <div className={`w-12 h-12 rounded-full bg-gradient-to-tr ${gradients[colorIndex]} border flex items-center justify-center font-extrabold text-sm tracking-widest shadow-inner`}>
                              {initials}
                            </div>
                            <div className="flex flex-col items-end gap-1.5">
                              {/* Role Badge */}
                              <span className={`text-[9px] uppercase tracking-widest px-2.5 py-0.5 rounded-full font-bold border ${
                                item.role === 'admin' 
                                  ? 'bg-[#1155cc]/20 text-[#a4c2f4] border-[#1155cc]/20'
                                  : item.role === 'manager'
                                    ? 'bg-[#38761d]/20 text-[#b6d7a8] border-[#38761d]/20'
                                    : 'bg-[#5b5b5b]/20 text-slate-300 border-[#5b5b5b]/20'
                              }`}>
                                {item.role}
                              </span>
                              {/* Status Chip */}
                              <span className={`text-[8px] uppercase tracking-widest px-2 py-0.5 rounded-full font-extrabold ${
                                item.is_active 
                                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/10'
                                  : 'bg-rose-500/15 text-rose-400 border border-rose-500/10'
                              }`}>
                                {item.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          </div>

                          {/* Body Information */}
                          <div className="relative z-10 text-left mb-6">
                            <h4 className="text-base font-extrabold text-white truncate max-w-[200px]" title={`${item.first_name} ${item.last_name || ''}`}>
                              {item.first_name} {item.last_name || ''}
                            </h4>
                            <p className="text-[10px] text-primary font-bold font-mono tracking-wide mt-0.5 uppercase">{item.department || 'Operations'}</p>
                            
                            {/* Detailed List grids */}
                            <div className="mt-4 space-y-2 border-t border-outline-variant/10 pt-3 text-[11px]">
                              <div className="flex items-center justify-between text-slate-400">
                                <span>Email</span>
                                <span className="text-white font-medium truncate max-w-[140px] hover:text-primary transition-colors cursor-pointer" title={item.email} onClick={() => navigator.clipboard.writeText(item.email)}>
                                  {item.email}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-slate-400">
                                <span>Phone</span>
                                <span className="text-white font-medium">{item.phone || 'N/A'}</span>
                              </div>
                              <div className="flex items-center justify-between text-slate-400">
                                <span>Hired Date</span>
                                <span className="text-white font-medium">{hireDate}</span>
                              </div>
                              <div className="flex items-center justify-between text-slate-400">
                                <span>Confidential Payroll</span>
                                {canViewSalary ? (
                                  <span className="text-white font-extrabold font-mono text-xs">{salaryDisplay}</span>
                                ) : (
                                  <span className="text-[9px] text-slate-500 italic bg-[#1c2325]/40 border border-outline-variant/20 px-2 py-0.5 rounded flex items-center gap-1 font-sans">
                                    <Lock size={10} className="inline" /> Masked (Admin)
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Bottom Row Actions - Visible only to Admins! */}
                          {canManage && (
                            <div className="flex justify-end gap-2 border-t border-outline-variant/10 pt-3 relative z-10">
                              <button 
                                onClick={() => {
                                  setEditingEmployee(item);
                                  setEmployeeForm({
                                    firstName: item.first_name,
                                    lastName: item.last_name || '',
                                    email: item.email,
                                    phone: item.phone || '',
                                    password: '', // Kept empty on edit unless reset
                                    role: item.role || 'employee',
                                    department: item.department || 'Operations',
                                    salary: item.salary || '',
                                    isActive: item.is_active,
                                    hireDate: item.hire_date ? item.hire_date.split('T')[0] : new Date().toISOString().split('T')[0],
                                    profileImage: item.profile_image || ''
                                  });
                                  setEmployeeError('');
                                  setIsEmployeeModalOpen(true);
                                }}
                                title="Edit Profile"
                                className="p-2 bg-[#1f2833]/30 border border-[#2b3a4a]/30 hover:bg-[#1f2833]/55 text-slate-300 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                              >
                                <span className="material-symbols-outlined text-[16px]">edit</span>
                              </button>
                              <button 
                                onClick={() => {
                                  setEmployeeToDelete(item);
                                  setIsEmployeeDeleteModalOpen(true);
                                }}
                                title="Purge Profile"
                                className="p-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                              >
                                <span className="material-symbols-outlined text-[16px]">delete</span>
                              </button>
                            </div>
                          )}

                        </div>
                      );
                    })}
                </div>
              )}
            </>
          )}

          {currentTab === 'tasks' && (
            /* ========================================================================= */
            /* 16. COLLABORATIVE TASK BOARD MODULE                                      */
            /* ========================================================================= */
            <>
              {/* Header & Actions */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 mt-2">
                <div>
                  <h2 className="font-headline-lg text-white text-3xl font-extrabold tracking-tight">Collaborative Task Board</h2>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                    Delegate assignments, track progress states, specify priority tiers, and coordinate team operations in real-time.
                  </p>
                </div>
                {(user?.role === 'admin' || user?.role === 'manager') && (
                  <div className="flex gap-3">
                    <button 
                      onClick={() => {
                        setEditingTask(null);
                        setTaskForm({
                          title: '',
                          description: '',
                          status: 'todo',
                          priority: 'medium',
                          dueDate: new Date().toISOString().split('T')[0],
                          assignedTo: ''
                        });
                        setTaskError('');
                        setIsTaskModalOpen(true);
                      }}
                      className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                    >
                      <Plus size={16} />
                      Create New Task
                    </button>
                  </div>
                )}
              </div>

              {/* Filtering search bar */}
              <div className="mb-6 max-w-md">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-slate-500">search</span>
                  <input 
                    className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-600" 
                    placeholder="Search tasks by title, description, department, or assignee..." 
                    type="text"
                    value={taskSearch}
                    onChange={(e) => setTaskSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Kanban Lanes */}
              {tasksLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="animate-spin text-primary w-10 h-10 mb-4" />
                  <p className="text-xs text-slate-400 font-semibold tracking-wide">Loading tasks...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  
                  {/* Lane: To Do */}
                  <div className="glass-card rounded-2xl p-5 border border-outline-variant/10 bg-[#161f22]/30">
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2b3a4a]/10">
                      <h3 className="text-sm font-bold text-[#f4c2c2] flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#cc0000]"></span>
                        To Do
                      </h3>
                      <span className="px-2 py-0.5 bg-slate-800 text-[10px] font-bold text-slate-400 rounded-full">
                        {tasks.filter(t => t.status === 'todo').length}
                      </span>
                    </div>
                    
                    <div className="space-y-4">
                      {tasks
                        .filter(t => t.status === 'todo')
                        .filter(t => {
                          const query = taskSearch.toLowerCase();
                          const title = (t.title || '').toLowerCase();
                          const desc = (t.description || '').toLowerCase();
                          const dept = (t.assignee_department || '').toLowerCase();
                          const assigneeName = `${t.assignee_first_name || ''} ${t.assignee_last_name || ''}`.toLowerCase();
                          return title.includes(query) || desc.includes(query) || dept.includes(query) || assigneeName.includes(query);
                        })
                        .map(task => renderTaskCard(task))}
                      {tasks.filter(t => t.status === 'todo').length === 0 && (
                        <p className="text-[11px] text-center text-slate-500 py-6 italic">No tasks in To Do lane.</p>
                      )}
                    </div>
                  </div>

                  {/* Lane: In Progress */}
                  <div className="glass-card rounded-2xl p-5 border border-outline-variant/10 bg-[#161f22]/30">
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2b3a4a]/10">
                      <h3 className="text-sm font-bold text-[#ffe599] flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#f1c232]"></span>
                        In Progress
                      </h3>
                      <span className="px-2 py-0.5 bg-slate-800 text-[10px] font-bold text-slate-400 rounded-full">
                        {tasks.filter(t => t.status === 'in_progress').length}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {tasks
                        .filter(t => t.status === 'in_progress')
                        .filter(t => {
                          const query = taskSearch.toLowerCase();
                          const title = (t.title || '').toLowerCase();
                          const desc = (t.description || '').toLowerCase();
                          const dept = (t.assignee_department || '').toLowerCase();
                          const assigneeName = `${t.assignee_first_name || ''} ${t.assignee_last_name || ''}`.toLowerCase();
                          return title.includes(query) || desc.includes(query) || dept.includes(query) || assigneeName.includes(query);
                        })
                        .map(task => renderTaskCard(task))}
                      {tasks.filter(t => t.status === 'in_progress').length === 0 && (
                        <p className="text-[11px] text-center text-slate-500 py-6 italic">No tasks in Progress lane.</p>
                      )}
                    </div>
                  </div>

                  {/* Lane: Completed */}
                  <div className="glass-card rounded-2xl p-5 border border-outline-variant/10 bg-[#161f22]/30">
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2b3a4a]/10">
                      <h3 className="text-sm font-bold text-[#b6d7a8] flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#38761d]"></span>
                        Completed
                      </h3>
                      <span className="px-2 py-0.5 bg-slate-800 text-[10px] font-bold text-slate-400 rounded-full">
                        {tasks.filter(t => t.status === 'completed').length}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {tasks
                        .filter(t => t.status === 'completed')
                        .filter(t => {
                          const query = taskSearch.toLowerCase();
                          const title = (t.title || '').toLowerCase();
                          const desc = (t.description || '').toLowerCase();
                          const dept = (t.assignee_department || '').toLowerCase();
                          const assigneeName = `${t.assignee_first_name || ''} ${t.assignee_last_name || ''}`.toLowerCase();
                          return title.includes(query) || desc.includes(query) || dept.includes(query) || assigneeName.includes(query);
                        })
                        .map(task => renderTaskCard(task))}
                      {tasks.filter(t => t.status === 'completed').length === 0 && (
                        <p className="text-[11px] text-center text-slate-500 py-6 italic">No completed tasks.</p>
                      )}
                    </div>
                  </div>

                </div>
              )}
            </>
          )}

          {currentTab === 'reports' && (user?.role !== 'admin' && user?.role !== 'manager') && (
            <div className="max-w-4xl mx-auto py-16 text-center animate-fade-in print:hidden">
              <div className="inline-flex p-4 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full mb-4">
                <Lock size={36} />
              </div>
              <h3 className="text-xl font-extrabold text-white">Access Forbidden</h3>
              <p className="text-xs text-on-surface-variant max-w-md mx-auto mt-2 leading-relaxed">
                Executive business intelligence reports, profit margins, and corporate payroll statements are restricted to administrators and managers only.
              </p>
              <div className="mt-8">
                <button 
                  onClick={() => setCurrentTab('dashboard')}
                  className="px-5 py-2.5 bg-primary text-on-primary text-xs font-bold rounded-lg shadow cursor-pointer hover:opacity-90 active:scale-95 transition-all"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          )}

          {currentTab === 'reports' && (user?.role === 'admin' || user?.role === 'manager') && (
            /* ========================================================================= */
            /* 17. EXECUTIVE REPORTS & BUSINESS INTELLIGENCE ANALYTICS MODULE           */
            /* ========================================================================= */
            <>
              {/* Header & Print Actions */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 mt-2 print:hidden">
                <div>
                  <h2 className="font-headline-lg text-white text-3xl font-extrabold tracking-tight">Executive Analytics Command Center</h2>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                    Aggregate real-time financial inflow/outflow balance sheets, inventory levels, customer CRM rankings, and employee payroll audits.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => window.print()}
                    disabled={reportsLoading || !reportsData}
                    className="flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[16px]">print</span>
                    Print Summary Report
                  </button>
                </div>
              </div>

              {reportsLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="animate-spin text-primary w-10 h-10 mb-4" />
                  <p className="text-xs text-slate-400 font-semibold tracking-wide">Compiling business intelligence analytics...</p>
                </div>
              ) : reportsError ? (
                <div className="mb-4 p-4 bg-error/15 border border-error/20 text-error text-[11px] rounded-xl flex gap-2 items-center text-left max-w-lg mx-auto">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  <span>{reportsError}</span>
                </div>
              ) : !reportsData ? (
                <div className="text-center py-20 text-slate-500 italic">No reports data compiled.</div>
              ) : (
                <div className="space-y-8">
                  {/* Financial Overview Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    
                    {/* Revenue Card */}
                    <div className="glass-card rounded-2xl p-5 border border-outline-variant/15 relative overflow-hidden bg-gradient-to-br from-[#161f22]/30 to-[#101415]/10">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Revenue (Inflow)</p>
                          <h3 className="text-2xl font-extrabold text-emerald-400 mt-2 font-mono">
                            ₹{reportsData.financials.totalIncome?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </h3>
                        </div>
                        <div className="p-2.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
                          <TrendingUp size={20} />
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-4">
                        Aggregated cash sales, client retainers, and orders.
                      </div>
                    </div>

                    {/* Expense Card */}
                    <div className="glass-card rounded-2xl p-5 border border-outline-variant/15 relative overflow-hidden bg-gradient-to-br from-[#161f22]/30 to-[#101415]/10">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Expenses (Outflow)</p>
                          <h3 className="text-2xl font-extrabold text-rose-400 mt-2 font-mono">
                            ₹{reportsData.financials.totalExpense?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </h3>
                        </div>
                        <div className="p-2.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-xl">
                          <TrendingDown size={20} />
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-4">
                        Approved operational outlays, utilities, and vendor costs.
                      </div>
                    </div>

                    {/* Net Profit Card */}
                    <div className="glass-card rounded-2xl p-5 border border-outline-variant/15 relative overflow-hidden bg-gradient-to-br from-[#161f22]/30 to-[#101415]/10">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Net Profit Margin</p>
                          <h3 className={`text-2xl font-extrabold mt-2 font-mono ${reportsData.financials.netProfit >= 0 ? 'text-[#4edea3]' : 'text-rose-400'}`}>
                            ₹{reportsData.financials.netProfit?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </h3>
                        </div>
                        <div className={`p-2.5 border rounded-xl ${reportsData.financials.netProfit >= 0 ? 'bg-[#4edea3]/10 text-[#4edea3] border-[#4edea3]/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                          <DollarSign size={20} />
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-4">
                        Net capital changes after clearing approved expenses.
                      </div>
                    </div>

                    {/* HR Payroll Card */}
                    <div className="glass-card rounded-2xl p-5 border border-outline-variant/15 relative overflow-hidden bg-gradient-to-br from-[#161f22]/30 to-[#101415]/10">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Monthly Staff Payroll</p>
                          <h3 className="text-2xl font-extrabold text-[#76a5af] mt-2 font-mono">
                            ₹{(reportsData.hr?.reduce((sum, item) => sum + (item.total_payroll || 0), 0) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </h3>
                        </div>
                        <div className="p-2.5 bg-[#76a5af]/10 text-[#76a5af] border border-[#76a5af]/20 rounded-xl">
                          <span className="material-symbols-outlined text-[20px]">badge</span>
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-4">
                        Aggregate monthly staff salary liability commitments.
                      </div>
                    </div>

                  </div>

                  {/* Monthly Ledger Series & Expense Allocations */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Monthly Ledger Series Table */}
                    <div className="glass-card rounded-2xl p-6 border border-outline-variant/15 lg:col-span-2 space-y-4">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-primary text-lg">calendar_month</span>
                        Monthly Ledger Aggregations
                      </h4>
                      
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[11px]">
                          <thead>
                            <tr className="border-b border-[#2b3a4a]/20 text-slate-400 font-bold uppercase tracking-wider">
                              <th className="py-2.5">Billing Month</th>
                              <th className="py-2.5 text-right">Inflow (Revenue)</th>
                              <th className="py-2.5 text-right">Outflow (Expense)</th>
                              <th className="py-2.5 text-right">Filing Margin</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#2b3a4a]/10 font-medium">
                            {(() => {
                              const months = Array.from(new Set([
                                ...reportsData.financials.monthlyIncomeSeries.map(s => s.month),
                                ...reportsData.financials.monthlyExpenseSeries.map(s => s.month)
                              ])).sort();
                              
                              if (months.length === 0) {
                                return (
                                  <tr>
                                    <td colSpan="4" className="py-6 text-center text-slate-500 italic">No monthly ledger logs found.</td>
                                  </tr>
                                );
                              }

                              return months.map(m => {
                                const inflow = reportsData.financials.monthlyIncomeSeries.find(s => s.month === m)?.amount || 0;
                                const outflow = reportsData.financials.monthlyExpenseSeries.find(s => s.month === m)?.amount || 0;
                                const margin = inflow - outflow;

                                return (
                                  <tr key={m} className="hover:bg-slate-800/10">
                                    <td className="py-3 font-semibold text-slate-300">
                                      {new Date(m + '-02').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                                    </td>
                                    <td className="py-3 text-right text-emerald-400 font-mono">₹{inflow.toLocaleString('en-IN')}</td>
                                    <td className="py-3 text-right text-rose-400 font-mono">₹{outflow.toLocaleString('en-IN')}</td>
                                    <td className={`py-3 text-right font-mono font-bold ${margin >= 0 ? 'text-[#4edea3]' : 'text-rose-400'}`}>
                                      ₹{margin.toLocaleString('en-IN')}
                                    </td>
                                  </tr>
                                );
                              });
                            })()}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Expense Allocations */}
                    <div className="glass-card rounded-2xl p-6 border border-outline-variant/15 space-y-4">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-rose-400 text-lg">pie_chart</span>
                        Outflow Category Shares
                      </h4>
                      
                      <div className="space-y-5">
                        {reportsData.expensesByCategory?.length === 0 ? (
                          <p className="text-[11px] text-slate-500 italic text-center py-10">No approved expense categories registered.</p>
                        ) : (
                          reportsData.expensesByCategory?.map((cat) => {
                            const pct = reportsData.financials.totalExpense > 0 
                              ? Math.round((cat.amount / reportsData.financials.totalExpense) * 100) 
                              : 0;
                            return (
                              <div key={cat.category} className="space-y-1.5">
                                <div className="flex justify-between text-[11px] font-bold leading-none">
                                  <span className="text-slate-300">{cat.category}</span>
                                  <span className="text-white font-mono">₹{cat.amount?.toLocaleString('en-IN')} ({pct}%)</span>
                                </div>
                                <div className="w-full bg-[#101415]/80 rounded-full h-2 overflow-hidden border border-slate-800">
                                  <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${pct}%` }}></div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                  </div>

                  {/* Operational Metrics Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    
                    {/* HR Headcount Summary */}
                    <div className="glass-card rounded-2xl p-5 border border-outline-variant/15 space-y-3">
                      <h5 className="text-xs font-bold text-white uppercase tracking-wider pb-2 border-b border-[#2b3a4a]/10 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[#76a5af] text-md">groups</span>
                        Staffing Payroll
                      </h5>
                      <div className="space-y-2 text-[10px]">
                        {reportsData.hr?.length === 0 ? (
                          <p className="text-slate-500 italic text-center py-6">No active employees.</p>
                        ) : (
                          reportsData.hr?.map(item => (
                            <div key={item.department} className="flex justify-between items-center py-1 border-b border-slate-800/20">
                              <div>
                                <span className="font-bold text-slate-300 block">{item.department}</span>
                                <span className="text-slate-500 text-[9px]">{item.employee_count} staff member{item.employee_count > 1 ? 's' : ''}</span>
                              </div>
                              <span className="font-mono text-white font-semibold">₹{item.total_payroll?.toLocaleString('en-IN')}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Inventory Safety Alerts */}
                    <div className="glass-card rounded-2xl p-5 border border-outline-variant/15 space-y-3">
                      <h5 className="text-xs font-bold text-white uppercase tracking-wider pb-2 border-b border-[#2b3a4a]/10 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-amber-400 text-md">inventory_2</span>
                        Inventory Audit
                      </h5>
                      <div className="grid grid-cols-3 gap-2 text-center py-1">
                        <div className="bg-slate-800/10 p-2 border border-slate-800/40 rounded-lg">
                          <p className="text-slate-500 text-[8px] font-bold uppercase leading-none">Catalog</p>
                          <p className="text-xs font-extrabold text-white mt-1 font-mono">{reportsData.inventory.stats.total_products || 0}</p>
                        </div>
                        <div className={`p-2 border rounded-lg ${reportsData.inventory.stats.low_stock > 0 ? 'bg-amber-500/15 border-amber-500/20 text-amber-400' : 'bg-slate-800/10 border-slate-800/40 text-slate-500'}`}>
                          <p className="text-[8px] font-bold uppercase leading-none">Low Stock</p>
                          <p className="text-xs font-extrabold mt-1 font-mono">{reportsData.inventory.stats.low_stock || 0}</p>
                        </div>
                        <div className={`p-2 border rounded-lg ${reportsData.inventory.stats.out_of_stock > 0 ? 'bg-rose-500/15 border-rose-500/20 text-rose-400' : 'bg-slate-800/10 border-slate-800/40 text-slate-500'}`}>
                          <p className="text-[8px] font-bold uppercase leading-none">Out Stock</p>
                          <p className="text-xs font-extrabold mt-1 font-mono">{reportsData.inventory.stats.out_of_stock || 0}</p>
                        </div>
                      </div>

                      {/* Low Stock Items List snippet */}
                      <div className="pt-2">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Product Demand Rankings</p>
                        <div className="space-y-1 text-[9px]">
                          {reportsData.inventory.topProducts?.slice(0, 3).map((p, idx) => (
                            <div key={idx} className="flex justify-between items-center text-slate-300">
                              <span className="truncate max-w-[110px] font-semibold">{p.name}</span>
                              <span className="text-slate-500 font-mono">{p.units_sold} sold (₹{Math.round(p.revenue)})</span>
                            </div>
                          ))}
                          {reportsData.inventory.topProducts?.length === 0 && (
                            <p className="text-slate-500 italic py-2 text-center">No sales logged.</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Customer CRM Leaderboard */}
                    <div className="glass-card rounded-2xl p-5 border border-outline-variant/15 space-y-3">
                      <h5 className="text-xs font-bold text-white uppercase tracking-wider pb-2 border-b border-[#2b3a4a]/10 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[#ffd966] text-md">workspace_premium</span>
                        Top VIP Clients
                      </h5>
                      <div className="space-y-2 text-[10px]">
                        {reportsData.customers?.length === 0 ? (
                          <p className="text-slate-500 italic text-center py-6">No purchases logged.</p>
                        ) : (
                          reportsData.customers?.map(c => (
                            <div key={c.id} className="flex justify-between items-center py-0.5">
                              <div>
                                <span className="font-bold text-slate-300 block truncate max-w-[110px]">{c.first_name} {c.last_name || ''}</span>
                                <span className="text-slate-500 text-[8px] font-semibold">{c.order_count} purchase{c.order_count > 1 ? 's' : ''}</span>
                              </div>
                              <span className="font-mono text-emerald-400 font-bold">₹{Math.round(c.total_spend)?.toLocaleString('en-IN')}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Task Board Ratio */}
                    <div className="glass-card rounded-2xl p-5 border border-outline-variant/15 space-y-3">
                      <h5 className="text-xs font-bold text-white uppercase tracking-wider pb-2 border-b border-[#2b3a4a]/10 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[#4edea3] text-md">assignment_turned_in</span>
                        Task Board Ratios
                      </h5>
                      <div className="space-y-3 pt-1">
                        {(() => {
                          const todo = reportsData.tasks?.find(t => t.status === 'todo')?.count || 0;
                          const inProgress = reportsData.tasks?.find(t => t.status === 'in_progress')?.count || 0;
                          const completed = reportsData.tasks?.find(t => t.status === 'completed')?.count || 0;
                          const totalTasks = todo + inProgress + completed;

                          const todoPct = totalTasks > 0 ? Math.round((todo / totalTasks) * 100) : 0;
                          const inProgressPct = totalTasks > 0 ? Math.round((inProgress / totalTasks) * 100) : 0;
                          const completedPct = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;

                          return (
                            <>
                              <div className="space-y-1">
                                <div className="flex justify-between text-[9px] font-bold leading-none">
                                  <span className="text-[#f4c2c2] flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#cc0000]"></span> To Do ({todo})
                                  </span>
                                  <span className="text-white font-mono">{todoPct}%</span>
                                </div>
                                <div className="w-full bg-[#101415] rounded-full h-1 overflow-hidden">
                                  <div className="bg-[#cc0000] h-full" style={{ width: `${todoPct}%` }}></div>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="flex justify-between text-[9px] font-bold leading-none">
                                  <span className="text-[#ffe599] flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#f1c232]"></span> In Progress ({inProgress})
                                  </span>
                                  <span className="text-white font-mono">{inProgressPct}%</span>
                                </div>
                                <div className="w-full bg-[#101415] rounded-full h-1 overflow-hidden">
                                  <div className="bg-[#f1c232] h-full" style={{ width: `${inProgressPct}%` }}></div>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="flex justify-between text-[9px] font-bold leading-none">
                                  <span className="text-[#b6d7a8] flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#38761d]"></span> Completed ({completed})
                                  </span>
                                  <span className="text-white font-mono">{completedPct}%</span>
                                </div>
                                <div className="w-full bg-[#101415] rounded-full h-1 overflow-hidden">
                                  <div className="bg-[#38761d] h-full" style={{ width: `${completedPct}%` }}></div>
                                </div>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>

                  </div>
                </div>
              )}
            </>
          )}

        </main>

        {/* ========================================================================= */}
        {/* INTERACTIVE COMPONENT MODALS (GLASSMORPHIC DIALOGS)                        */}
        {/* ========================================================================= */}

        {/* 1. Modal: Add / Edit Expense */}
        {isExpenseModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
            <div className="w-full max-w-lg glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none animate-fade-in max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-[#464554]/30">
                <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-lg">payments</span>
                  {editingExpense ? 'Edit Corporate Expense' : 'Log Corporate Expense'}
                </h3>
                <button 
                  onClick={() => setIsExpenseModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {expenseError && (
                <div className="mb-4 p-3 bg-error/15 border border-error/20 text-error text-[11px] rounded-xl flex gap-2 items-center">
                  <AlertCircle size={14} className="flex-shrink-0" />
                  <span>{expenseError}</span>
                </div>
              )}

              <form onSubmit={handleExpenseSubmit} className="space-y-4 text-left">
                {/* Receipt Image Upload Selector */}
                <div className="flex flex-col items-center justify-center mb-2 pb-2 border-b border-[#2b3a4a]/10">
                  <div className="relative group w-full h-32 rounded-xl bg-[#0d0e12]/80 border border-[#2b3a4a]/45 flex items-center justify-center overflow-hidden hover:border-primary transition-all cursor-pointer shadow-inner">
                    {receiptImagePreview ? (
                      <>
                        <img src={receiptImagePreview} alt="Receipt Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity">
                          <span className="material-symbols-outlined text-[20px] text-white">edit_square</span>
                          <span className="text-[10px] font-bold text-white uppercase mt-1">Change Receipt Image</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-500 hover:text-slate-300">
                        <span className="material-symbols-outlined text-[28px]">add_photo_alternate</span>
                        <span className="text-[9px] font-bold uppercase mt-1.5">Add Receipt Image (Cloudinary)</span>
                      </div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleReceiptImageChange}
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                    />
                  </div>
                  {receiptImagePreview && receiptImagePreview !== (editingExpense?.receipt_image || null) && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setReceiptImageFile(null);
                        setReceiptImagePreview(editingExpense?.receipt_image || null);
                      }}
                      className="text-[9.5px] font-bold text-rose-400 hover:underline mt-2 bg-transparent border-none cursor-pointer"
                    >
                      Reset Image
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Expense Title / Purpose</label>
                  <input 
                    type="text" 
                    placeholder="e.g. AWS EC2 Production Instances, Office Supplies" 
                    value={expenseForm.title}
                    onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-600"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Description / Notes</label>
                  <textarea 
                    placeholder="Provide extra details or annotations about this expenditure (optional)..." 
                    value={expenseForm.description}
                    onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-600 h-16 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Financial Category</label>
                    {expenseCategories.length === 0 ? (
                      <div className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5">
                        No category found. Make one in Categories tab.
                      </div>
                    ) : (
                      <select 
                        value={expenseForm.expenseCategoryId}
                        onChange={(e) => setExpenseForm({ ...expenseForm, expenseCategoryId: e.target.value })}
                        className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                        required
                      >
                        <option value="" disabled>Select Category</option>
                        {expenseCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Amount (₹)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">₹</span>
                      <input 
                        type="number" 
                        step="0.01"
                        placeholder="e.g. 12450.00" 
                        value={expenseForm.amount}
                        onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                        className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg pl-7 pr-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-600 font-mono"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Transaction Date</label>
                    <input 
                      type="date" 
                      value={expenseForm.expenseDate}
                      onChange={(e) => setExpenseForm({ ...expenseForm, expenseDate: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer font-mono"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Payment Channel</label>
                    <select 
                      value={expenseForm.paymentMethod}
                      onChange={(e) => setExpenseForm({ ...expenseForm, paymentMethod: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                      required
                    >
                      <option value="Cash">Cash</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="UPI">UPI</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Vendor / Payee Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Amazon Web Services" 
                      value={expenseForm.vendorName}
                      onChange={(e) => setExpenseForm({ ...expenseForm, vendorName: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-600"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
                      Approval Status
                      {user?.role?.toLowerCase() === 'employee' && <Lock size={10} className="text-slate-500" />}
                    </label>
                    <select 
                      value={user?.role?.toLowerCase() === 'employee' ? 'pending' : expenseForm.status}
                      onChange={(e) => setExpenseForm({ ...expenseForm, status: e.target.value })}
                      disabled={user?.role?.toLowerCase() === 'employee'}
                      className="w-full bg-[#101415] disabled:opacity-60 disabled:cursor-not-allowed border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                      required
                    >
                      <option value="approved">Approved</option>
                      <option value="pending">Pending</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#464554]/20 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsExpenseModalOpen(false)}
                    className="flex-1 py-2.5 bg-[#1c2325]/50 border border-outline-variant/30 text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all cursor-pointer flex items-center justify-center"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={submittingExpense}
                    className="flex-1 py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submittingExpense ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Plus size={14} />
                        {editingExpense ? 'Update Expense' : 'Log Expense'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 2. Modal: Add / Edit Product Inventory */}
        {isProductModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in overflow-y-auto">
            <div className="w-full max-w-lg glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant my-8 select-none">
              
              {/* Header */}
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-md">inventory_2</span>
                  {editingProduct ? 'Edit Product Catalog Item' : 'Add Product Inventory Asset'}
                </h3>
                <button 
                  onClick={() => setIsProductModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Category verification warning */}
              {categories.length === 0 && (
                <div className="mb-4 flex gap-2.5 p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl text-[11px] leading-relaxed">
                  <Info size={16} className="flex-shrink-0 mt-0.5 text-amber-400" />
                  <span>
                    <strong>Important:</strong> No product categories exist yet. You should create at least one category under the <em>Categories</em> tab first before registering a product inventory asset.
                  </span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleProductSubmit} className="space-y-4 text-left">
                
                {/* Product Cover Image Upload Selector */}
                <div className="flex flex-col items-center justify-center mb-2 pb-2 border-b border-[#2b3a4a]/10">
                  <div className="relative group w-full h-36 rounded-xl bg-[#0d0e12]/80 border border-[#2b3a4a]/45 flex items-center justify-center overflow-hidden hover:border-primary transition-all cursor-pointer shadow-inner">
                    {productImagePreview ? (
                      <>
                        <img src={productImagePreview} alt="Product Cover Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity">
                          <span className="material-symbols-outlined text-[20px] text-white">edit_square</span>
                          <span className="text-[10px] font-bold text-white uppercase mt-1">Change Cover Image</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-500 hover:text-slate-300">
                        <span className="material-symbols-outlined text-[28px]">add_photo_alternate</span>
                        <span className="text-[9px] font-bold uppercase mt-1.5">Add Product Cover Photo</span>
                      </div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleProductImageChange}
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                    />
                  </div>
                  {productImagePreview && productImagePreview !== (editingProduct?.product_image || null) && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setProductImageFile(null);
                        setProductImagePreview(editingProduct?.product_image || null);
                      }}
                      className="text-[9.5px] font-bold text-rose-400 hover:underline mt-2 bg-transparent border-none cursor-pointer"
                    >
                      Reset Image
                    </button>
                  )}
                </div>

                {/* Grid layout for major fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Product Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Acoustic Pro Headset" 
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                      required
                    />
                  </div>

                  {/* SKU */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">SKU Code (Unique)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. PROD-AUDIO-100" 
                      value={productForm.sku}
                      onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700 font-mono"
                    />
                  </div>

                  {/* Category Dropdown */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Product Category</label>
                    <select 
                      value={productForm.categoryId}
                      onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                    >
                      <option value="">Unassigned</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Brand */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Brand Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Razer / Logitech" 
                      value={productForm.brand}
                      onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                    />
                  </div>

                  {/* Cost Price */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Cost Price (INR)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      placeholder="0.00" 
                      value={productForm.costPrice}
                      onChange={(e) => setProductForm({ ...productForm, costPrice: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700 font-mono"
                    />
                  </div>

                  {/* Selling Price */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Selling Price (INR)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      placeholder="0.00" 
                      value={productForm.sellingPrice}
                      onChange={(e) => setProductForm({ ...productForm, sellingPrice: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700 font-mono"
                      required
                    />
                  </div>

                  {/* Stock Quantity */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Stock Quantity</label>
                    <input 
                      type="number" 
                      placeholder="0" 
                      value={productForm.stockQuantity}
                      onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700 font-mono"
                    />
                  </div>

                  {/* Min Stock Alert */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Min Stock Alert Level</label>
                    <input 
                      type="number" 
                      placeholder="5" 
                      value={productForm.minStockAlert}
                      onChange={(e) => setProductForm({ ...productForm, minStockAlert: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700 font-mono"
                    />
                  </div>

                  {/* Barcode */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Barcode / EAN</label>
                    <input 
                      type="text" 
                      placeholder="e.g. 745301825102" 
                      value={productForm.barcode}
                      onChange={(e) => setProductForm({ ...productForm, barcode: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700 font-mono"
                    />
                  </div>

                  {/* Status Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Status</label>
                    <select 
                      value={productForm.status}
                      onChange={(e) => setProductForm({ ...productForm, status: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>

                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Product Description</label>
                  <textarea 
                    rows="2"
                    placeholder="Provide dynamic inventory item specs, highlights, or packaging instructions." 
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700 resize-none"
                  />
                </div>

                {/* Error feedback alert container */}
                {productError && (
                  <div className="flex gap-2 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[11px] leading-relaxed">
                    <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                    <span>{productError}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    disabled={submittingProduct}
                    onClick={() => setIsProductModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={submittingProduct}
                    className="w-full py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {submittingProduct ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Saving...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">save</span>
                        Save Asset
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 3. Modal: Create Order */}
        {isOrderModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in overflow-y-auto">
            <div className="w-full max-w-2xl glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant my-8 select-none">
              
              {/* Header */}
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-md">shopping_cart</span>
                  Sales Order Checkout
                </h3>
                <button 
                  onClick={() => setIsOrderModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleOrderSubmit} className="space-y-4 text-left">
                
                {/* Select Customer */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Customer</label>
                  {customers.length === 0 ? (
                    <div className="text-xs text-amber-400 p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                      No customers registered. Please create a customer under the Customers tab first.
                    </div>
                  ) : (
                    <select 
                      value={checkoutForm.customerId}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, customerId: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2.5 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                      required
                    >
                      <option value="">-- Select Billed Customer --</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.first_name} {c.last_name || ''} ({c.phone || c.email || `ID: ${c.id}`})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Line Items List */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center pb-1 border-b border-[#2b3a4a]/10">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Line Items</span>
                    <button 
                      type="button"
                      onClick={() => setCheckoutForm({
                        ...checkoutForm,
                        items: [...checkoutForm.items, { product_id: '', quantity: 1, unit_price: 0 }]
                      })}
                      className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1 bg-transparent border-none cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">add</span> Add Item Row
                    </button>
                  </div>

                  <div className="space-y-3.5 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                    {checkoutForm.items.map((item, idx) => {
                      const selectedProd = products.find(p => p.id === parseInt(item.product_id));
                      const stockQty = selectedProd ? selectedProd.stock_quantity : 0;
                      
                      return (
                        <div key={idx} className="grid grid-cols-12 gap-3 items-end bg-[#0d0e12]/40 p-3 rounded-xl border border-[#2b3a4a]/10 relative group">
                          
                          {/* Product selector */}
                          <div className="col-span-6 space-y-1">
                            <label className="text-[9px] font-semibold text-slate-400 uppercase block">Product</label>
                            <select 
                              value={item.product_id}
                              onChange={(e) => {
                                const pId = e.target.value;
                                const prod = products.find(p => p.id === parseInt(pId));
                                const price = prod ? prod.selling_price : 0;
                                const updatedItems = [...checkoutForm.items];
                                updatedItems[idx] = { ...updatedItems[idx], product_id: pId, unit_price: price };
                                setCheckoutForm({ ...checkoutForm, items: updatedItems });
                              }}
                              className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                              required
                            >
                              <option value="">-- Select Product --</option>
                              {products.map((p) => (
                                <option key={p.id} value={p.id} disabled={p.stock_quantity <= 0}>
                                  {p.name} {p.stock_quantity <= 0 ? '(Out of Stock)' : `(Stock: ${p.stock_quantity})`}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Unit price display */}
                          <div className="col-span-2 space-y-1">
                            <label className="text-[9px] font-semibold text-slate-400 uppercase block">Unit Price</label>
                            <div className="bg-[#101415] border border-[#464554]/20 rounded-lg px-2.5 py-1.5 text-xs text-slate-400 font-mono">
                              ₹{item.unit_price?.toLocaleString('en-IN') || 0}
                            </div>
                          </div>

                          {/* Quantity Selector */}
                          <div className="col-span-3 space-y-1">
                            <div className="flex justify-between items-center">
                              <label className="text-[9px] font-semibold text-slate-400 uppercase block">Qty</label>
                              {selectedProd && (
                                <span className={`text-[8.5px] font-semibold font-mono ${stockQty <= 5 ? 'text-rose-400 font-extrabold animate-pulse' : 'text-slate-500'}`}>
                                  Limit: {stockQty}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center bg-[#101415] border border-[#464554]/45 rounded-lg overflow-hidden">
                              <button 
                                type="button"
                                disabled={item.quantity <= 1}
                                onClick={() => {
                                  const updatedItems = [...checkoutForm.items];
                                  updatedItems[idx].quantity = Math.max(1, parseInt(updatedItems[idx].quantity) - 1);
                                  setCheckoutForm({ ...checkoutForm, items: updatedItems });
                                }}
                                className="px-2 py-1 text-slate-400 hover:bg-slate-800 disabled:opacity-40 cursor-pointer text-xs"
                              >
                                -
                              </button>
                              <input 
                                type="number" 
                                min="1"
                                max={stockQty}
                                value={item.quantity}
                                onChange={(e) => {
                                  let val = parseInt(e.target.value) || 1;
                                  if (selectedProd && val > stockQty) val = stockQty;
                                  const updatedItems = [...checkoutForm.items];
                                  updatedItems[idx].quantity = Math.max(1, val);
                                  setCheckoutForm({ ...checkoutForm, items: updatedItems });
                                }}
                                className="w-full text-center bg-transparent border-none text-xs text-white focus:outline-none font-mono py-1"
                              />
                              <button 
                                type="button"
                                disabled={selectedProd && item.quantity >= stockQty}
                                onClick={() => {
                                  const updatedItems = [...checkoutForm.items];
                                  updatedItems[idx].quantity = parseInt(updatedItems[idx].quantity) + 1;
                                  setCheckoutForm({ ...checkoutForm, items: updatedItems });
                                }}
                                className="px-2 py-1 text-slate-400 hover:bg-slate-800 disabled:opacity-40 cursor-pointer text-xs"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* Delete item row button */}
                          <div className="col-span-1 flex justify-center mb-1">
                            <button 
                              type="button"
                              disabled={checkoutForm.items.length <= 1}
                              onClick={() => {
                                const updatedItems = checkoutForm.items.filter((_, i) => i !== idx);
                                setCheckoutForm({ ...checkoutForm, items: updatedItems });
                              }}
                              className="p-1 text-slate-500 hover:text-rose-400 rounded-md hover:bg-slate-800 disabled:opacity-30 cursor-pointer transition-colors"
                              title="Delete Item"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Subtotals, GST, Discounts, Shipping */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#2b3a4a]/10 pt-3">
                  <div className="space-y-3.5">
                    
                    {/* Payment Method */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Payment Method</label>
                      <select 
                        value={checkoutForm.paymentMethod}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, paymentMethod: e.target.value })}
                        className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                      >
                        <option value="Cash">Cash</option>
                        <option value="Card">Credit/Debit Card</option>
                        <option value="UPI">UPI / GPay / PhonePe</option>
                        <option value="NetBanking">Net Banking</option>
                        <option value="BankTransfer">Direct Bank Transfer</option>
                      </select>
                    </div>

                    {/* Status Selectors */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Pay Status</label>
                        <select 
                          value={checkoutForm.paymentStatus}
                          onChange={(e) => setCheckoutForm({ ...checkoutForm, paymentStatus: e.target.value })}
                          className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Ship Status</label>
                        <select 
                          value={checkoutForm.orderStatus}
                          onChange={(e) => setCheckoutForm({ ...checkoutForm, orderStatus: e.target.value })}
                          className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Checkout Notes</label>
                      <textarea 
                        rows="2"
                        placeholder="Additional billing/delivery comments..."
                        value={checkoutForm.notes}
                        onChange={(e) => setCheckoutForm({ ...checkoutForm, notes: e.target.value })}
                        className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all resize-none"
                      />
                    </div>

                  </div>

                  {/* Pricing Breakdown Sheet */}
                  <div className="bg-[#0b0f10]/30 rounded-xl p-4 border border-[#2b3a4a]/10 flex flex-col justify-between space-y-3">
                    <h4 className="text-[9px] font-extrabold uppercase text-[#908fa0] tracking-wider pb-1 border-b border-[#2b3a4a]/10">Pricing Sheet</h4>
                    
                    <div className="space-y-2 text-xs font-mono">
                      
                      {/* Subtotal */}
                      {(() => {
                        let subtotal = 0;
                        checkoutForm.items.forEach(item => {
                          subtotal += (parseInt(item.quantity) || 0) * (parseFloat(item.unit_price) || 0);
                        });
                        const gst = subtotal * 0.18;
                        const disc = parseFloat(checkoutForm.discountAmount) || 0;
                        const ship = parseFloat(checkoutForm.shippingCharge) || 0;
                        const total = subtotal + gst + ship - disc;

                        return (
                          <>
                            <div className="flex justify-between text-slate-400">
                              <span>Subtotal:</span>
                              <span>₹{subtotal.toLocaleString('en-IN')}</span>
                            </div>
                            
                            {/* GST (18%) */}
                            <div className="flex justify-between text-slate-400">
                              <span>GST (18%):</span>
                              <span>₹{gst.toLocaleString('en-IN')}</span>
                            </div>

                            {/* Discount Input */}
                            <div className="flex justify-between items-center text-slate-400">
                              <span>Discount (₹):</span>
                              <input 
                                type="number"
                                placeholder="0"
                                value={checkoutForm.discountAmount || ''}
                                onChange={(e) => setCheckoutForm({ ...checkoutForm, discountAmount: Math.max(0, parseFloat(e.target.value) || 0) })}
                                className="w-24 bg-[#101415] border border-[#464554]/30 rounded px-1.5 py-0.5 text-xs text-white text-right focus:border-primary outline-none font-mono"
                              />
                            </div>

                            {/* Shipping Input */}
                            <div className="flex justify-between items-center text-slate-400">
                              <span>Shipping (₹):</span>
                              <input 
                                type="number"
                                placeholder="0"
                                value={checkoutForm.shippingCharge || ''}
                                onChange={(e) => setCheckoutForm({ ...checkoutForm, shippingCharge: Math.max(0, parseFloat(e.target.value) || 0) })}
                                className="w-24 bg-[#101415] border border-[#464554]/30 rounded px-1.5 py-0.5 text-xs text-white text-right focus:border-primary outline-none font-mono"
                              />
                            </div>

                            <hr className="border-outline-variant/30" />

                            {/* Final Total */}
                            <div className="flex justify-between text-sm font-extrabold text-white">
                              <span>Total Amount:</span>
                              <span className="text-primary font-bold">₹{Math.max(0, total).toLocaleString('en-IN')}</span>
                            </div>
                          </>
                        );
                      })()}

                    </div>
                  </div>

                </div>

                {orderError && (
                  <div className="flex gap-2 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[11px] leading-relaxed">
                    <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                    <span>{orderError}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    disabled={submittingOrder}
                    onClick={() => setIsOrderModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={submittingOrder || customers.length === 0}
                    className="w-full py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {submittingOrder ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Checking out...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
                        Place Sales Order
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 4. Modal: Add / Edit Task */}
        {isTaskModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
            <div className="w-full max-w-lg glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none animate-fade-in max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-[#464554]/30">
                <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#4edea3] text-lg">assignment</span>
                  {editingTask ? 'Edit Task Assignment' : 'Create Task Assignment'}
                </h3>
                <button 
                  onClick={() => setIsTaskModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {taskError && (
                <div className="mb-4 p-3 bg-error/15 border border-error/20 text-error text-[11px] rounded-xl flex gap-2 items-center text-left">
                  <AlertCircle size={14} className="flex-shrink-0" />
                  <span>{taskError}</span>
                </div>
              )}

              <form onSubmit={handleTaskSubmit} className="space-y-4 text-left">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Task Title</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Complete Q3 Tax Reporting" 
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all placeholder:text-slate-600"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Description</label>
                  <textarea 
                    placeholder="Provide details about task objectives..." 
                    value={taskForm.description || ''}
                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all placeholder:text-slate-600 h-20 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Priority Level</label>
                    <select 
                      value={taskForm.priority}
                      onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all cursor-pointer"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Status</label>
                    <select 
                      value={taskForm.status}
                      onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all cursor-pointer"
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Due Date</label>
                    <input 
                      type="date"
                      value={taskForm.dueDate}
                      onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Assign To Staff</label>
                    <select 
                      value={taskForm.assignedTo}
                      onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all cursor-pointer"
                    >
                      <option value="">Unassigned</option>
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.first_name} {emp.last_name || ''} ({emp.department || 'Operations'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    type="submit"
                    disabled={submittingTask}
                    className="w-full py-3 bg-[#4edea3] text-[#002113] font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-[#4edea3]/20 flex items-center justify-center gap-1 cursor-pointer uppercase tracking-wider font-sans"
                  >
                    {submittingTask ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Saving Task...
                      </>
                    ) : (
                      <>
                        <Plus size={14} /> {editingTask ? 'Save Task Updates' : 'Add Task Record'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Delete Task Confirmation */}
        {isTaskDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <div className="w-full max-w-sm glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none text-center animate-fade-in">
              <div className="inline-flex p-3 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full mb-4">
                <span className="material-symbols-outlined text-[28px]">delete_forever</span>
              </div>
              <h4 className="text-sm font-bold text-white mb-2">Delete Task Assignment?</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed mb-6">
                Are you sure you want to permanently delete task <strong className="text-white">"{taskToDelete?.title}"</strong>? This operation is irreversible.
              </p>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => setIsTaskDeleteModalOpen(false)}
                  disabled={deletingTask}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleTaskDelete}
                  disabled={deletingTask}
                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white rounded-lg shadow-lg shadow-rose-600/20 transition-colors cursor-pointer flex items-center justify-center gap-1"
                >
                  {deletingTask ? (
                    <>
                      <Loader2 className="animate-spin" size={12} />
                      Deleting...
                    </>
                  ) : (
                    'Delete Task'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 5. Modal: User Profile & Edit Details */}
        {isProfileModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-md glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none">
              
              {/* Modal Header */}
              <div className="flex justify-between items-center mb-6 pb-3 border-b border-[#2b3a4a]/20">
                <h3 className="text-sm font-extrabold uppercase text-slate-300 tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-md">account_circle</span>
                  {isEditingProfile ? 'Edit Profile Details' : 'Security Profile'}
                </h3>
                <button 
                  onClick={() => { setIsProfileModalOpen(false); setIsEditingProfile(false); }} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {!isEditingProfile ? (
                /* Profile Detail View */
                <div className="space-y-6">
                  {/* Top Header Card */}
                  <div className="flex flex-col items-center justify-center text-center pb-4 border-b border-[#2b3a4a]/10">
                    <div className="relative w-20 h-20 rounded-full border border-outline-variant/60 overflow-hidden shadow-lg mb-3">
                      {user?.profile_image ? (
                        <img 
                          alt="User Profile" 
                          className="w-full h-full object-cover" 
                          src={user.profile_image} 
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-tr from-primary to-primary-container flex items-center justify-center font-bold text-on-primary text-2xl uppercase font-sans">
                          {user?.first_name ? user.first_name.charAt(0) : 'A'}
                        </div>
                      )}
                    </div>
                    <h4 className="text-base font-extrabold text-white">
                      {user?.first_name} {user?.last_name || ''}
                    </h4>
                    <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-extrabold mt-0.5 bg-primary/10 text-primary border border-primary/15 px-2 py-0.5 rounded-full inline-block">
                      {user?.role || 'User'}
                    </p>
                  </div>

                  {/* Grid details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#908fa0] uppercase font-bold tracking-wider block">First Name</span>
                      <span className="text-xs text-white font-semibold">{user?.first_name || 'N/A'}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#908fa0] uppercase font-bold tracking-wider block">Last Name</span>
                      <span className="text-xs text-white font-semibold">{user?.last_name || 'Not Provided'}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#908fa0] uppercase font-bold tracking-wider block">Email Address</span>
                      <span className="text-xs text-white font-semibold break-all">{user?.email || 'N/A'}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#908fa0] uppercase font-bold tracking-wider block">Contact Phone</span>
                      <span className="text-xs text-white font-semibold">{user?.phone || 'Not Specified'}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#908fa0] uppercase font-bold tracking-wider block">Account Status</span>
                      <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> Authorized (Active)
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-[#908fa0] uppercase font-bold tracking-wider block">Date Registered</span>
                      <span className="text-xs text-white font-mono">
                        {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2">
                    <button 
                      onClick={() => setIsEditingProfile(true)}
                      className="w-full py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                    >
                      <span className="material-symbols-outlined text-[16px]">edit</span>
                      Edit details
                    </button>
                  </div>
                </div>
              ) : (
                /* Profile Edit View */
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  {/* Photo Edit Picker */}
                  <div className="flex flex-col items-center justify-center mb-4 pb-2 border-b border-[#2b3a4a]/10">
                    <div className="relative group w-20 h-20 rounded-full bg-[#0d0e12]/80 border border-[#2b3a4a]/45 flex items-center justify-center overflow-hidden hover:border-primary transition-all cursor-pointer shadow-inner">
                      {profileImagePreview ? (
                        <>
                          <img src={profileImagePreview} alt="Avatar Preview" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity">
                            <span className="material-symbols-outlined text-[16px] text-white">edit_square</span>
                            <span className="text-[8px] font-bold text-white uppercase mt-0.5">Change</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-slate-500 hover:text-slate-300">
                          <span className="material-symbols-outlined text-[20px]">add_a_photo</span>
                          <span className="text-[8px] font-bold uppercase mt-1">Photo</span>
                        </div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleProfileImageChange}
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                      />
                    </div>
                    {profileImagePreview !== user?.profile_image && profileImagePreview ? (
                      <button 
                        type="button" 
                        onClick={() => {
                          setProfileImageFile(null);
                          setProfileImagePreview(user?.profile_image || null);
                        }}
                        className="text-[9px] font-bold text-rose-400 hover:underline mt-2 bg-transparent border-none cursor-pointer"
                      >
                        Reset Image
                      </button>
                    ) : (
                      <span className="text-[9px] text-slate-500 font-semibold mt-2">Change Profile Picture (Optional)</span>
                    )}
                  </div>

                  {/* Form inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">First Name</label>
                      <input 
                        type="text" 
                        placeholder="John" 
                        value={profileForm.firstName}
                        onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                        className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Last Name</label>
                      <input 
                        type="text" 
                        placeholder="Doe" 
                        value={profileForm.lastName}
                        onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                        className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Phone Number</label>
                    <input 
                      type="tel" 
                      placeholder="+1 (555) 000-0000" 
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                    />
                  </div>

                  {/* Feedback Error Container */}
                  {profileError && (
                    <div className="flex gap-2 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[11px] leading-relaxed">
                      <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                      <span>{profileError}</span>
                    </div>
                  )}

                  {/* Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button 
                      type="button"
                      disabled={updatingProfile}
                      onClick={() => {
                        setIsEditingProfile(false);
                        setProfileError('');
                        setProfileImageFile(null);
                        setProfileImagePreview(user?.profile_image || null);
                        setProfileForm({
                          firstName: user?.first_name || '',
                          lastName: user?.last_name || '',
                          phone: user?.phone || ''
                        });
                      }}
                      className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer uppercase tracking-wider"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={updatingProfile}
                      className="w-full py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                    >
                      {updatingProfile ? (
                        <>
                          <Loader2 className="animate-spin" size={14} />
                          Saving...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[16px]">save</span>
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

            </div>
          </div>
        )}

        {/* 6. Modal: Add / Edit Product Category */}
        {isCategoryModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-md glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none">
              
              {/* Header */}
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-md">category</span>
                  {editingCategory ? 'Edit Product Category' : 'Add Product Category'}
                </h3>
                <button 
                  onClick={() => setIsCategoryModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleCategorySubmit} className="space-y-4 text-left">
                
                {/* Category Cover Image Picker */}
                <div className="flex flex-col items-center justify-center mb-4 pb-2 border-b border-[#2b3a4a]/10">
                  <div className="relative group w-full h-32 rounded-xl bg-[#0d0e12]/80 border border-[#2b3a4a]/45 flex items-center justify-center overflow-hidden hover:border-primary transition-all cursor-pointer shadow-inner">
                    {categoryImagePreview ? (
                      <>
                        <img src={categoryImagePreview} alt="Category Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity">
                          <span className="material-symbols-outlined text-[20px] text-white">edit_square</span>
                          <span className="text-[10px] font-bold text-white uppercase mt-1">Change Category Image</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-500 hover:text-slate-300">
                        <span className="material-symbols-outlined text-[28px]">add_photo_alternate</span>
                        <span className="text-[9px] font-bold uppercase mt-1.5">Add Category Cover Image</span>
                      </div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleCategoryImageChange}
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                    />
                  </div>
                  {categoryImagePreview && categoryImagePreview !== (editingCategory?.image_url || null) && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setCategoryImageFile(null);
                        setCategoryImagePreview(editingCategory?.image_url || null);
                      }}
                      className="text-[9.5px] font-bold text-rose-400 hover:underline mt-2 bg-transparent border-none cursor-pointer"
                    >
                      Reset Image
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Category Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Smartwatches" 
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Description</label>
                  <textarea 
                    rows="3"
                    placeholder="e.g. Wearable consumer fitness devices with dynamic biosensors." 
                    value={categoryForm.description}
                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700 resize-none"
                  />
                </div>

                {/* Error container */}
                {categoryError && (
                  <div className="flex gap-2 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[11px] leading-relaxed">
                    <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                    <span>{categoryError}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    disabled={submittingCategory}
                    onClick={() => setIsCategoryModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={submittingCategory}
                    className="w-full py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {submittingCategory ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Saving...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">save</span>
                        Save Category
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 7. Modal: Delete Product Category Confirmation */}
        {isCategoryDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-sm glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none">
              
              {/* Header */}
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-md">warning</span>
                  Delete Category?
                </h3>
                <button 
                  onClick={() => setIsCategoryDeleteModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Body */}
              <div className="space-y-4 text-left">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Are you absolutely sure you want to delete the category <span className="font-extrabold text-white">"{categoryToDelete?.name}"</span>?
                </p>

                {/* Association warning block */}
                <div className="flex gap-2.5 p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl text-[11px] leading-relaxed">
                  <Info size={16} className="flex-shrink-0 mt-0.5 text-amber-400" />
                  <span>
                    <strong>Caution:</strong> Deleting this category will safety-disassociate all <strong>{categoryToDelete?.product_count || 0}</strong> products assigned to it, setting their category reference to <em>unassigned</em>.
                  </span>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    disabled={deletingCategory}
                    onClick={() => setIsCategoryDeleteModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleCategoryDelete}
                    disabled={deletingCategory}
                    className="w-full py-2.5 bg-rose-500 text-white font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-rose-500/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {deletingCategory ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                        Confirm Delete
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 8. Modal: Add / Edit Customer */}
        {isCustomerModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in overflow-y-auto">
            <div className="w-full max-w-lg glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant my-8 select-none">
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-md">person</span>
                  {editingCustomer ? 'Edit Customer Details' : 'Add New Customer'}
                </h3>
                <button 
                  onClick={() => setIsCustomerModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCustomerSubmit} className="space-y-4 text-left">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">First Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. John" 
                      value={customerForm.firstName}
                      onChange={(e) => setCustomerForm({ ...customerForm, firstName: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Last Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Doe" 
                      value={customerForm.lastName}
                      onChange={(e) => setCustomerForm({ ...customerForm, lastName: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Email Address</label>
                    <input 
                      type="email" 
                      placeholder="e.g. john@example.com" 
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Phone Number</label>
                    <input 
                      type="tel" 
                      placeholder="e.g. +91 98765 43210" 
                      value={customerForm.phone}
                      onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Street Address</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 123 Main Street" 
                    value={customerForm.address}
                    onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="space-y-1.5 col-span-1">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">City</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Mumbai" 
                      value={customerForm.city}
                      onChange={(e) => setCustomerForm({ ...customerForm, city: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5 col-span-1">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">State</label>
                    <input 
                      type="text" 
                      placeholder="e.g. MH" 
                      value={customerForm.state}
                      onChange={(e) => setCustomerForm({ ...customerForm, state: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5 col-span-1">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Country</label>
                    <input 
                      type="text" 
                      placeholder="e.g. India" 
                      value={customerForm.country}
                      onChange={(e) => setCustomerForm({ ...customerForm, country: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                    />
                  </div>
                  <div className="space-y-1.5 col-span-1">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Postal Code</label>
                    <input 
                      type="text" 
                      placeholder="400001" 
                      value={customerForm.postalCode}
                      onChange={(e) => setCustomerForm({ ...customerForm, postalCode: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
                    />
                  </div>
                </div>

                {customerError && (
                  <div className="flex gap-2 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[11px] leading-relaxed">
                    <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                    <span>{customerError}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    disabled={submittingCustomer}
                    onClick={() => setIsCustomerModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={submittingCustomer}
                    className="w-full py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {submittingCustomer ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Saving...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">save</span>
                        Save Customer
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 9b. Modal: Add / Edit Employee */}
        {isEmployeeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in overflow-y-auto">
            <div className="w-full max-w-lg glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant my-8 select-none">
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-md">badge</span>
                  {editingEmployee ? 'Edit Employee Details' : 'Register New Employee'}
                </h3>
                <button 
                  onClick={() => setIsEmployeeModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleEmployeeSubmit} className="space-y-4 text-left">
                {employeeError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-center gap-2">
                    <span className="material-symbols-outlined text-rose-400 text-sm">error</span>
                    {employeeError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">First Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Rahul" 
                      value={employeeForm.firstName}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, firstName: e.target.value })}
                      className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-xl px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-650"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Last Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Verma" 
                      value={employeeForm.lastName}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, lastName: e.target.value })}
                      className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-xl px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-650"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Email Address</label>
                    <input 
                      type="email" 
                      placeholder="e.g. rahul@norvan.com" 
                      disabled={!!editingEmployee}
                      value={employeeForm.email}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
                      className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-xl px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-650 disabled:opacity-50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Phone Number</label>
                    <input 
                      type="text" 
                      placeholder="e.g. 9876543202" 
                      value={employeeForm.phone}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })}
                      className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-xl px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-650"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                      {editingEmployee ? 'Password (Leave blank to keep same)' : 'Secure Password'}
                    </label>
                    <input 
                      type="password" 
                      placeholder={editingEmployee ? 'Unchanged' : 'At least 6 characters'}
                      value={employeeForm.password}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, password: e.target.value })}
                      className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-xl px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-650"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">System Access Role</label>
                    <select 
                      value={employeeForm.role}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })}
                      className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-xl px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all"
                    >
                      <option value="employee" className="bg-slate-900">Standard Employee (Masked Payroll)</option>
                      <option value="manager" className="bg-slate-900">Manager (Read-only HR)</option>
                      <option value="admin" className="bg-slate-900">System Administrator (Full access)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Department</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Engineering, Sales, HR" 
                      value={employeeForm.department}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, department: e.target.value })}
                      className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-xl px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-650"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Salary Outlay (₹ / Month)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">₹</span>
                      <input 
                        type="number" 
                        placeholder="e.g. 65000" 
                        value={employeeForm.salary}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, salary: e.target.value })}
                        className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-xl pl-8 pr-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder-slate-650"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Official Hire Date</label>
                    <input 
                      type="date" 
                      value={employeeForm.hireDate}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, hireDate: e.target.value })}
                      className="w-full bg-[#1c2325]/50 border border-outline-variant/30 rounded-xl px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1.5 flex flex-col justify-end pb-1 text-left">
                    <div className="flex items-center gap-3">
                      <input 
                        type="checkbox" 
                        id="isActive"
                        checked={employeeForm.isActive}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, isActive: e.target.checked })}
                        className="w-4 h-4 rounded border-outline-variant/30 bg-[#1c2325]/50 text-primary focus:ring-primary cursor-pointer"
                      />
                      <label htmlFor="isActive" className="text-xs text-white font-bold select-none cursor-pointer">
                        Account Active Status
                      </label>
                    </div>
                    <p className="text-[9px] text-slate-500 mt-1">Inactive employees are blocked from logging into the console.</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4">
                  <button 
                    type="button"
                    disabled={submittingEmployee}
                    onClick={() => setIsEmployeeModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant/30 text-slate-350 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer uppercase tracking-wider"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={submittingEmployee}
                    className="w-full py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {submittingEmployee ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Saving...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">save</span>
                        Save Profile
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 9c. Modal: Delete Employee Confirmation */}
        {isEmployeeDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-sm glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-md">warning</span>
                  Delete Employee Profile?
                </h3>
                <button 
                  onClick={() => setIsEmployeeDeleteModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-4 text-left">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Are you absolutely sure you want to purge employee <span className="font-extrabold text-white">"{employeeToDelete?.first_name} {employeeToDelete?.last_name || ''}"</span>?
                </p>

                <div className="flex gap-2.5 p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl text-[11px] leading-relaxed">
                  <Info size={16} className="flex-shrink-0 mt-0.5 text-amber-400" />
                  <span>
                    <strong>Caution:</strong> This will delete their staff account. Historical products or sales invoices they created remain intact with the creator fields gracefully reverting to a safe system placeholder.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    disabled={deletingEmployee}
                    onClick={() => setIsEmployeeDeleteModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleEmployeeDelete}
                    disabled={deletingEmployee}
                    className="w-full py-2.5 bg-rose-500 text-white font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-rose-500/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {deletingEmployee ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                        Confirm Purge
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* 9. Modal: Delete Customer Confirmation */}
        {isCustomerDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-sm glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-md">warning</span>
                  Delete Customer?
                </h3>
                <button 
                  onClick={() => setIsCustomerDeleteModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-4 text-left">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Are you absolutely sure you want to purge customer <span className="font-extrabold text-white">"{customerToDelete?.first_name} {customerToDelete?.last_name || ''}"</span>?
                </p>

                <div className="flex gap-2.5 p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl text-[11px] leading-relaxed">
                  <Info size={16} className="flex-shrink-0 mt-0.5 text-amber-400" />
                  <span>
                    <strong>Caution:</strong> This will delete their ledger references. All associated sales orders will cascade-detach or remain archived with null links.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    disabled={deletingCustomer}
                    onClick={() => setIsCustomerDeleteModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleCustomerDelete}
                    disabled={deletingCustomer}
                    className="w-full py-2.5 bg-rose-500 text-white font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-rose-500/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {deletingCustomer ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                        Purge Customer
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 10. Modal: Update Order Status */}
        {isOrderStatusModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-sm glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-md">sync_alt</span>
                  Update Order Tracking
                </h3>
                <button 
                  onClick={() => setIsOrderStatusModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleStatusUpdateSubmit} className="space-y-4 text-left">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Order Status</label>
                  <select 
                    value={statusForm.orderStatus}
                    onChange={(e) => setStatusForm({ ...statusForm, orderStatus: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled (Restore Stock)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Payment Status</label>
                  <select 
                    value={statusForm.paymentStatus}
                    onChange={(e) => setStatusForm({ ...statusForm, paymentStatus: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-3 py-2 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setIsOrderStatusModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={submittingOrder}
                    className="w-full py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {submittingOrder ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Syncing...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">done</span>
                        Update Status
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 11. Modal: Delete Order Confirmation */}
        {isOrderDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-sm glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-md">warning</span>
                  Delete Order?
                </h3>
                <button 
                  onClick={() => setIsOrderDeleteModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-4 text-left">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Are you sure you want to purge order number <span className="font-extrabold text-white">"{orderToDelete?.order_number || orderToDelete?.id}"</span> from the database?
                </p>

                <div className="flex gap-2.5 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[11px] leading-relaxed">
                  <span className="material-symbols-outlined text-[16px] text-rose-400 flex-shrink-0 mt-0.5">warning</span>
                  <span>
                    <strong>Warning:</strong> Deleting an order is a permanent administrative overwrite. Stock counts will NOT be auto-restored unless you cancel the order first.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    disabled={deletingOrder}
                    onClick={() => setIsOrderDeleteModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleOrderDeleteConfirm}
                    disabled={deletingOrder}
                    className="w-full py-2.5 bg-rose-500 text-white font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-rose-500/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {deletingOrder ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                        Confirm Delete
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 12. Modal: Stunning Glassmorphic Printable Invoice Viewer */}
        {isInvoiceModalOpen && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white print:backdrop-blur-none print:static print:z-0">
            <div className="w-full max-w-3xl glass-card p-8 rounded-2xl shadow-2xl border border-outline-variant select-none my-8 print:my-0 print:border-none print:shadow-none print:bg-white print:text-black print:w-full print:max-w-none">
              
              {/* Actions Header Bar */}
              <div className="flex justify-between items-center mb-6 pb-3 border-b border-[#2b3a4a]/20 print:hidden">
                <span className="text-sm font-extrabold uppercase text-primary tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined">receipt</span>
                  Sales Invoice Viewer
                </span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 bg-primary text-on-primary px-4 py-2 rounded-lg text-xs font-bold hover:opacity-90 transition-all cursor-pointer uppercase tracking-wider"
                  >
                    <span className="material-symbols-outlined text-[16px]">print</span> Print Invoice
                  </button>
                  <button 
                    onClick={() => setIsInvoiceModalOpen(false)}
                    className="p-2 bg-slate-900 border border-outline-variant hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-colors cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Printable Area starts */}
              <div className="space-y-6 text-left print:text-black print:bg-white font-sans">
                {/* Brand & Meta Info block */}
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h2 className="text-2xl font-black text-white tracking-tight print:text-black">NORVAN ERP</h2>
                    <p className="text-[10px] text-primary font-bold uppercase tracking-wider mt-0.5 print:text-black print:opacity-85">Enterprise Invoice Console</p>
                    <p className="text-xs text-slate-400 mt-2 print:text-black">
                      Sector 63, Noida<br />
                      Uttar Pradesh, India<br />
                      Contact: invoice@norvan.com
                    </p>
                  </div>
                  <div className="text-right">
                    <h3 className="text-sm font-extrabold text-white uppercase print:text-black">INVOICE</h3>
                    <p className="text-xs font-mono font-bold text-primary mt-1 print:text-black">#{selectedOrder.order_number}</p>
                    <p className="text-[10px] text-slate-400 mt-3 print:text-black">
                      Date: {new Date(selectedOrder.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}<br />
                      Status: <span className="uppercase font-bold">{selectedOrder.payment_status}</span>
                    </p>
                  </div>
                </div>

                <hr className="border-outline-variant/20 print:border-black/20" />

                {/* Billing Addresses */}
                <div className="grid grid-cols-2 gap-6 text-xs">
                  <div>
                    <h4 className="font-extrabold text-white uppercase tracking-wider mb-2 text-[10px] text-slate-400 print:text-black">Billed To:</h4>
                    <p className="font-bold text-white text-sm print:text-black">
                      {selectedOrder.customer_first_name} {selectedOrder.customer_last_name || ''}
                    </p>
                    <p className="text-slate-300 mt-1.5 leading-relaxed print:text-black">
                      {selectedOrder.customer_address || 'No address registered'}<br />
                      {selectedOrder.customer_city || ''} {selectedOrder.customer_state || ''} {selectedOrder.customer_postal_code || ''}<br />
                      Phone: {selectedOrder.customer_phone || 'N/A'}<br />
                      Email: {selectedOrder.customer_email || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-white uppercase tracking-wider mb-2 text-[10px] text-slate-400 print:text-black">Payment Details:</h4>
                    <p className="text-slate-300 leading-relaxed print:text-black">
                      Payment Method: <span className="font-semibold text-white print:text-black">{selectedOrder.payment_method}</span><br />
                      Shipment Status: <span className="font-semibold text-white print:text-black uppercase">{selectedOrder.order_status}</span><br />
                      GST Identification: GSTIN-12AAAAB0000C1Z5
                    </p>
                  </div>
                </div>

                {/* Line Items Table */}
                <div className="overflow-x-auto pt-2">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-surface-container-high/40 border-b border-outline-variant/30 print:bg-slate-100 print:border-black/30">
                        <th className="px-4 py-3 font-extrabold uppercase text-[9px] text-on-surface-variant print:text-black">Product Details</th>
                        <th className="px-4 py-3 font-extrabold uppercase text-[9px] text-on-surface-variant text-right print:text-black">Unit Price</th>
                        <th className="px-4 py-3 font-extrabold uppercase text-[9px] text-on-surface-variant text-center print:text-black">Qty</th>
                        <th className="px-4 py-3 font-extrabold uppercase text-[9px] text-on-surface-variant text-right print:text-black">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10 print:divide-black/10">
                      {selectedOrder.items?.map((item, index) => (
                        <tr key={item.id || index} className="print:text-black">
                          <td className="px-4 py-3">
                            <p className="font-bold text-white print:text-black">{item.product_name || `Product ID: ${item.product_id}`}</p>
                            <span className="text-[9px] text-slate-400 font-mono print:text-black">SKU: {item.product_sku || 'Generic'}</span>
                          </td>
                          <td className="px-4 py-3 text-right font-mono">₹{item.unit_price?.toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3 text-center font-bold font-mono">{item.quantity}</td>
                          <td className="px-4 py-3 text-right font-mono font-extrabold">₹{(item.unit_price * item.quantity)?.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Total breakdowns */}
                <div className="flex justify-end pt-4">
                  <div className="w-64 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-400 print:text-black">
                      <span>Subtotal:</span>
                      <span className="font-mono">₹{selectedOrder.subtotal?.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-slate-400 print:text-black">
                      <span>GST (18%):</span>
                      <span className="font-mono">₹{selectedOrder.tax_amount?.toLocaleString('en-IN')}</span>
                    </div>
                    {selectedOrder.shipping_charge > 0 && (
                      <div className="flex justify-between text-slate-400 print:text-black">
                        <span>Shipping Charge:</span>
                        <span className="font-mono">₹{selectedOrder.shipping_charge?.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    {selectedOrder.discount_amount > 0 && (
                      <div className="flex justify-between text-[#ffb4ab] print:text-black">
                        <span>Discount:</span>
                        <span className="font-mono">-₹{selectedOrder.discount_amount?.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <hr className="border-outline-variant/30 print:border-black/30" />
                    <div className="flex justify-between text-sm font-extrabold text-white print:text-black">
                      <span>Total Amount:</span>
                      <span className="font-mono text-primary print:text-black">₹{selectedOrder.total_amount?.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                {/* Notes Banner */}
                {selectedOrder.notes && (
                  <div className="p-4 bg-surface-container-highest/30 border border-outline-variant/20 rounded-xl mt-4 print:bg-slate-50 print:border-black/10">
                    <h5 className="font-extrabold uppercase text-[9px] text-[#908fa0] tracking-wider mb-1 print:text-black">Invoice Notes:</h5>
                    <p className="text-xs text-slate-300 leading-relaxed print:text-black">{selectedOrder.notes}</p>
                  </div>
                )}

                {/* Terms and Signatures */}
                <div className="pt-6 text-center text-[10px] text-slate-500 print:text-black print:opacity-85">
                  <p className="font-bold">Thank you for your business!</p>
                  <p className="mt-1">This is a system generated tax invoice and does not require an active physical signature.</p>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* 13. Modal: Delete Expense Confirmation */}
        {isExpenseDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-sm glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-md">warning</span>
                  Delete Expense?
                </h3>
                <button 
                  onClick={() => setIsExpenseDeleteModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-4 text-left">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Are you absolutely sure you want to purge corporate expense transaction <span className="font-extrabold text-white">"{expenseToDelete?.title}"</span> of amount <span className="font-extrabold text-white">₹{expenseToDelete?.amount?.toLocaleString('en-IN')}</span>?
                </p>

                <div className="flex gap-2.5 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[11px] leading-relaxed">
                  <span className="material-symbols-outlined text-[16px] text-rose-400 flex-shrink-0 mt-0.5">warning</span>
                  <span>
                    <strong>Warning:</strong> Deleting an expense transaction is a permanent administrative purge. Cash flow balances and ledger summaries will update immediately.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    disabled={deletingExpense}
                    onClick={() => setIsExpenseDeleteModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleExpenseDelete}
                    disabled={deletingExpense}
                    className="w-full py-2.5 bg-rose-500 text-white font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-rose-500/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {deletingExpense ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Purging...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                        Confirm Purge
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 14. Modal: Add / Edit Income */}
        {isIncomeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
            <div className="w-full max-w-lg glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none animate-fade-in max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-[#464554]/30">
                <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-lg">add_card</span>
                  {editingIncome ? 'Edit Income Transaction' : 'Log Corporate Income'}
                </h3>
                <button 
                  onClick={() => setIsIncomeModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {incomeError && (
                <div className="mb-4 p-3 bg-error/15 border border-error/20 text-error text-[11px] rounded-xl flex gap-2 items-center">
                  <AlertCircle size={14} className="flex-shrink-0" />
                  <span>{incomeError}</span>
                </div>
              )}

              <form onSubmit={handleIncomeSubmit} className="space-y-4 text-left">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Income Source / Title</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Strategy Consulting Retainer Fee, Shop Sales Settlement" 
                    value={incomeForm.source}
                    onChange={(e) => setIncomeForm({ ...incomeForm, source: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-600"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Additional Details / Notes</label>
                  <textarea 
                    placeholder="Provide audit descriptions or transaction terms (optional)..." 
                    value={incomeForm.notes}
                    onChange={(e) => setIncomeForm({ ...incomeForm, notes: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-600 h-16 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Linked Sales Order (Optional)</label>
                    <select 
                      value={incomeForm.orderId}
                      onChange={(e) => setIncomeForm({ ...incomeForm, orderId: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                    >
                      <option value="">None / Generic Inflow</option>
                      {orders.map((ord) => {
                        const nameStr = `${ord.customer_first_name || ''} ${ord.customer_last_name || ''}`.trim() || 'Walk-in';
                        return (
                          <option key={ord.id} value={ord.id}>
                            Order #{ord.order_number || ord.id} ({nameStr} - ₹{ord.total_amount?.toLocaleString()})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Amount (₹)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">₹</span>
                      <input 
                        type="number" 
                        step="0.01"
                        placeholder="e.g. 25000.00" 
                        value={incomeForm.amount}
                        onChange={(e) => setIncomeForm({ ...incomeForm, amount: e.target.value })}
                        className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg pl-7 pr-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all placeholder:text-slate-600 font-mono"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Transaction Date</label>
                    <input 
                      type="date" 
                      value={incomeForm.incomeDate}
                      onChange={(e) => setIncomeForm({ ...incomeForm, incomeDate: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer font-mono"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Payment Channel</label>
                    <select 
                      value={incomeForm.paymentMethod}
                      onChange={(e) => setIncomeForm({ ...incomeForm, paymentMethod: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-primary outline-none transition-all cursor-pointer"
                      required
                    >
                      <option value="Cash">Cash</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="UPI">UPI</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#464554]/20 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsIncomeModalOpen(false)}
                    className="flex-1 py-2.5 bg-[#1c2325]/50 border border-outline-variant/30 text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all cursor-pointer flex items-center justify-center"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={submittingIncome}
                    className="flex-1 py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submittingIncome ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Plus size={14} />
                        {editingIncome ? 'Update Income' : 'Log Income'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 15. Modal: Delete Income Confirmation */}
        {isIncomeDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
            <div className="w-full max-w-sm glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#2b3a4a]/20">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-md">warning</span>
                  Delete Income?
                </h3>
                <button 
                  onClick={() => setIsIncomeDeleteModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-4 text-left">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Are you absolutely sure you want to purge corporate income transaction <span className="font-extrabold text-white">"{incomeToDelete?.source}"</span> of amount <span className="font-extrabold text-white">₹{incomeToDelete?.amount?.toLocaleString('en-IN')}</span>?
                </p>

                <div className="flex gap-2.5 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[11px] leading-relaxed">
                  <span className="material-symbols-outlined text-[16px] text-rose-400 flex-shrink-0 mt-0.5">warning</span>
                  <span>
                    <strong>Warning:</strong> Deleting an income transaction is a permanent administrative purge. Total revenue figures and profit summaries will update immediately.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button 
                    type="button"
                    disabled={deletingIncome}
                    onClick={() => setIsIncomeDeleteModalOpen(false)}
                    className="w-full py-2.5 bg-slate-900 border border-outline-variant text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleIncomeDelete}
                    disabled={deletingIncome}
                    className="w-full py-2.5 bg-rose-500 text-white font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-rose-500/20 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    {deletingIncome ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        Purging...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                        Confirm Purge
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </ProtectedRoute>
  );
}
