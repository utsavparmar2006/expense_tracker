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
  const [expenses, setExpenses] = useState([
    { id: 1, title: 'Operations - Q3 Audit Consultation', category: 'Operations', amount: 45000.00, date: '2026-05-28' },
    { id: 2, title: 'Logistics - Freight Carrier Contract', category: 'Logistics', amount: 31125.00, date: '2026-05-26' },
    { id: 3, title: 'Marketing - Q2 Banner Campaigns', category: 'Marketing', amount: 37350.00, date: '2026-05-25' },
    { id: 4, title: 'Operations - Office Refurbishing', category: 'Operations', amount: 11025.00, date: '2026-05-22' }
  ]);

  const [orders, setOrders] = useState([
    { id: 'ORD-8821', initials: 'JD', customer: 'Johnathan Doe', amount: 1299.00, status: 'PAID', date: 'Oct 24, 2023', bgColor: 'bg-primary/20', textColor: 'text-primary' },
    { id: 'ORD-8820', initials: 'MS', customer: 'Maria Santos', amount: 450.50, status: 'PENDING', date: 'Oct 24, 2023', bgColor: 'bg-secondary/20', textColor: 'text-secondary' },
    { id: 'ORD-8819', initials: 'RK', customer: 'Robert Kim', amount: 2800.00, status: 'OVERDUE', date: 'Oct 23, 2023', bgColor: 'bg-outline/20', textColor: 'text-outline' },
    { id: 'ORD-8818', initials: 'AL', customer: 'Alice Lawson', amount: 89.00, status: 'PAID', date: 'Oct 23, 2023', bgColor: 'bg-primary/20', textColor: 'text-primary' }
  ]);

  const [tasks, setTasks] = useState([
    { id: 1, priority: 'High Priority', priorityColor: 'bg-error/20 text-error border-error/15', title: 'Audit Q3 Financials', percent: 75, due: 'Due in 2 days', progressColor: 'bg-primary', members: ['https://lh3.googleusercontent.com/aida-public/AB6AXuB4ZVanfhexxOmDF-Gb_lqtSnVn_7FDI5eulalRNYVhnOVTRNKKhUWmWbdrCe5371DwhIBgR0XfZO7vr2F-3KQqRDK7rNwiMcdDR5hknNA1zMR32TAhDJAUAfhxUSFO6FS0yKTeTB_ItwV0TXIj4UtiZC7Ufhu4wUPuWelARmxgV-PLzRro1_HKpJfXJRUQvsrdw78FldshbctDVGR1u7pbNmw0Q8S8-9ytdm0ldPEnJ4nZyN6glUxObwVGvsYYFnqs1aQI_EyvbqY', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCIndAZGDcHjqHMWDGrQkkE8UxF14MRdm8BSQMaUij2FMUTxl9gWMAF9LRwoV9iU6-hDjbBQvFWgYLI19Z58kqej_O2OLTnU-03mOHSk-qt3XQjfnmkNb1Njtnt_odfbDSZqtVdls5aPWfLTj6h7VJLOPlxMWXKm_Ub3Xv7rv5mCytN8RMKjXe7IfE6aKjaCXc7EjpXnylU3M5uuWeD3z5weND0haBDq7ym9iTD9w-uYrKzy1-PfQvGS92L8eK1AtBj2lzfAwFZltY'] },
    { id: 2, priority: 'Medium', priorityColor: 'bg-tertiary/20 text-tertiary border-tertiary/15', title: 'Onboard New Supplier', percent: 30, due: 'Due in 5 days', progressColor: 'bg-tertiary', members: ['https://lh3.googleusercontent.com/aida-public/AB6AXuAwKpbIQRvHvxBnqE-Gvvo1SsFHAJvDr2h3Z_dmg_brsRl7tDKn9Hp-GaBIuzIlhLqYBTsN9vL6X1Lw8t7D06e_nwcA5F0PzIeJ5YNG9PgiXGcRe9WFmIr3Ja_LP89BW7aJtO0SGD5u8fH282v7LRQpmoqdYIeEGknie05FwXPHtERYnnBieJLpcjV_4GRxmeZZMlBR5wiW4LB3FKHfuzd65np0qWeJwIwMLOomBkkQR_W8wFPqkxDkHT-9AusqEpRSeLEkjttSNNc'] },
    { id: 3, priority: 'Low', priorityColor: 'bg-secondary/20 text-secondary border-secondary/15', title: 'Update Employee Handbook', percent: 95, due: 'Due Tomorrow', progressColor: 'bg-secondary', members: [] }
  ]);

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

  // Modal Open/Close States
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  // Form Fields States
  const [expenseForm, setExpenseForm] = useState({ title: '', category: 'Operations', amount: '' });
  const [orderForm, setOrderForm] = useState({ customer: '', amount: '', status: 'PAID' });
  const [taskForm, setTaskForm] = useState({ title: '', priority: 'High Priority', percent: '' });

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

  useEffect(() => {
    if (accessToken) {
      fetchCategories();
      fetchProducts();
    }
  }, [accessToken]);

  useEffect(() => {
    if (currentTab === 'categories') {
      fetchCategories();
    } else if (currentTab === 'products') {
      fetchProducts();
      fetchCategories();
    } else if (currentTab === 'dashboard') {
      fetchProducts();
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
  const revenueTotal = 458290.00;
  const netProfitTotal = revenueTotal - totalExpenseSum;

  // Percentages for Expense breakdown donut chart
  const categorySums = expenses.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.amount;
    return acc;
  }, { Operations: 0, Logistics: 0, Marketing: 0 });

  const opPercent = totalExpenseSum > 0 ? Math.round((categorySums.Operations / totalExpenseSum) * 100) : 0;
  const logPercent = totalExpenseSum > 0 ? Math.round((categorySums.Logistics / totalExpenseSum) * 100) : 0;
  const markPercent = totalExpenseSum > 0 ? Math.round((categorySums.Marketing / totalExpenseSum) * 100) : 0;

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
  const handleExpenseSubmit = (e) => {
    e.preventDefault();
    if (!expenseForm.title || !expenseForm.amount) return;
    const newExp = {
      id: Date.now(),
      title: expenseForm.title,
      category: expenseForm.category,
      amount: parseFloat(expenseForm.amount),
      date: new Date().toISOString().split('T')[0]
    };
    setExpenses([newExp, ...expenses]);
    setExpenseForm({ title: '', category: 'Operations', amount: '' });
    setIsExpenseModalOpen(false);
  };

  const handleProductImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProductImageFile(file);
      setProductImagePreview(URL.createObjectURL(file));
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

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    if (!orderForm.customer || !orderForm.amount) return;
    const names = orderForm.customer.split(' ');
    const initials = names.map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2);
    
    let bgColor = 'bg-primary/20';
    let textColor = 'text-primary';
    if (orderForm.status === 'PENDING') {
      bgColor = 'bg-secondary/20';
      textColor = 'text-secondary';
    } else if (orderForm.status === 'OVERDUE') {
      bgColor = 'bg-error/20';
      textColor = 'text-error';
    }

    const newOrder = {
      id: `ORD-${Math.floor(8800 + Math.random() * 100)}`,
      initials: initials || 'XX',
      customer: orderForm.customer,
      amount: parseFloat(orderForm.amount),
      status: orderForm.status,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      bgColor,
      textColor
    };
    setOrders([newOrder, ...orders]);
    setOrderForm({ customer: '', amount: '', status: 'PAID' });
    setIsOrderModalOpen(false);
  };

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    if (!taskForm.title || !taskForm.percent) return;
    
    let priorityColor = 'bg-secondary/20 text-secondary border-secondary/15';
    let progressColor = 'bg-secondary';
    if (taskForm.priority === 'High Priority') {
      priorityColor = 'bg-error/20 text-error border-error/15';
      progressColor = 'bg-primary';
    } else if (taskForm.priority === 'Medium') {
      priorityColor = 'bg-tertiary/20 text-tertiary border-tertiary/15';
      progressColor = 'bg-tertiary';
    }

    const newTask = {
      id: Date.now(),
      priority: taskForm.priority,
      priorityColor,
      title: taskForm.title,
      percent: parseInt(taskForm.percent),
      due: 'Due in 4 days',
      progressColor,
      members: []
    };
    setTasks([newTask, ...tasks]);
    setTaskForm({ title: '', priority: 'High Priority', percent: '' });
    setIsTaskModalOpen(false);
  };

  return (
    <ProtectedRoute publicOnly={false}>
      <div className="min-h-screen bg-[#101415] text-[#e0e3e5] overflow-x-hidden font-sans antialiased">
        
        {/* Dynamic Interactive Sidebar */}
        <aside className="fixed left-0 top-0 h-full w-64 z-40 flex flex-col bg-surface-container border-r border-outline-variant">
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
        <header className="fixed top-0 right-0 left-64 z-30 flex justify-between items-center px-6 h-16 bg-surface/80 backdrop-blur-md border-b border-outline-variant shadow-sm">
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
        <main className="ml-64 pt-16 p-6 min-h-screen">
          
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
                        {orders.map((item) => (
                          <tr key={item.id} className="hover:bg-surface-variant/20 transition-colors">
                            <td className="px-6 py-4 font-bold text-xs text-white font-mono">{item.id}</td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full ${item.bgColor} flex items-center justify-center text-[10px] font-extrabold ${item.textColor} border border-white/5`}>
                                  {item.initials}
                                </div>
                                <span className="text-xs font-bold text-slate-300">{item.customer}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-xs font-extrabold font-mono text-white">${item.amount.toFixed(2)}</td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-0.5 bg-slate-900 border border-outline-variant/30 text-[9px] font-extrabold rounded uppercase tracking-wider ${item.textColor}`}>
                                {item.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs text-[#908fa0]">{item.date}</td>
                          </tr>
                        ))}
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
                    {tasks.map((task) => (
                      <div key={task.id} className="space-y-2.5">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className={`${task.priorityColor} text-[8px] px-2 py-0.5 rounded font-extrabold uppercase tracking-wide border`}>
                              {task.priority}
                            </span>
                            <h5 className="text-xs font-bold text-white mt-1.5">{task.title}</h5>
                          </div>
                          
                          {task.members.length > 0 && (
                            <div className="flex -space-x-1.5">
                              {task.members.map((imgUrl, i) => (
                                <img key={i} alt="avatar" className="w-5.5 h-5.5 rounded-full border-2 border-surface object-cover shadow" src={imgUrl} />
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden border border-slate-800/40">
                          <div className={`h-full ${task.progressColor} rounded-full transition-all`} style={{ width: `${task.percent}%` }}></div>
                        </div>
                        <div className="flex justify-between text-[9px] font-semibold text-on-surface-variant font-mono">
                          <span>{task.percent}% Complete</span>
                          <span>{task.due}</span>
                        </div>
                      </div>
                    ))}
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
                                    <span className="text-slate-500">${prod.cost_price?.toFixed(2) || '0.00'}</span>
                                    <span className="text-slate-600 mx-1">/</span>
                                    <span className="text-emerald-400 font-bold">${prod.selling_price?.toFixed(2)}</span>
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

          {/* Fallback Views for uncompleted tabs to preserve visual excellence */}
          {['orders', 'expenses', 'income', 'employees', 'tasks', 'reports'].includes(currentTab) && (
            <div className="max-w-4xl mx-auto py-16 text-center">
              <div className="inline-flex p-4 bg-primary/10 text-primary border border-primary/20 rounded-full mb-4">
                <Info size={36} />
              </div>
              <h3 className="text-xl font-extrabold text-white capitalize">{currentTab} Ledger Section</h3>
              <p className="text-xs text-on-surface-variant max-w-md mx-auto mt-2 leading-relaxed">
                This is a secure boilerplate view of the {currentTab} ledger. In our next iteration, we will map standard PostgreSQL endpoints to fetch this data dynamically.
              </p>
              
              <div className="mt-8 flex justify-center gap-4">
                <button 
                  onClick={() => setCurrentTab('dashboard')}
                  className="px-5 py-2.5 bg-primary text-on-primary text-xs font-bold rounded-lg shadow cursor-pointer hover:opacity-90 active:scale-95"
                >
                  Return to System Overview
                </button>
              </div>
            </div>
          )}

        </main>

        {/* ========================================================================= */}
        {/* INTERACTIVE COMPONENT MODALS (GLASSMORPHIC DIALOGS)                        */}
        {/* ========================================================================= */}

        {/* 1. Modal: Add Expense */}
        {isExpenseModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
            <div className="w-full max-w-md glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none animate-fade-in">
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-[#464554]/30">
                <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#4edea3] text-lg">payments</span>
                  Add Corporate Expense
                </h3>
                <button 
                  onClick={() => setIsExpenseModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleExpenseSubmit} className="space-y-4 text-left">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Description / Details</label>
                  <input 
                    type="text" 
                    placeholder="e.g. AWS EC2 Production Instances" 
                    value={expenseForm.title}
                    onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all placeholder:text-slate-600"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Financial Category</label>
                    <select 
                      value={expenseForm.category}
                      onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all cursor-pointer"
                    >
                      <option value="Operations">Operations</option>
                      <option value="Logistics">Logistics</option>
                      <option value="Marketing">Marketing</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Amount (USD)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      placeholder="e.g. 12450.00" 
                      value={expenseForm.amount}
                      onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all placeholder:text-slate-600 font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    type="submit"
                    className="w-full py-3 bg-[#4edea3] text-[#002113] font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-[#4edea3]/20 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} /> Add Transaction Log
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
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Cost Price (USD)</label>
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
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Selling Price (USD)</label>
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
            <div className="w-full max-w-md glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none animate-fade-in">
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-[#464554]/30">
                <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#4edea3] text-lg">shopping_cart</span>
                  Create Customer Order
                </h3>
                <button 
                  onClick={() => setIsOrderModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleOrderSubmit} className="space-y-4 text-left">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Customer Full Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Johnathan Doe" 
                    value={orderForm.customer}
                    onChange={(e) => setOrderForm({ ...orderForm, customer: e.target.value })}
                    className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all placeholder:text-slate-600"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Total Amount (USD)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      placeholder="e.g. 1299.00" 
                      value={orderForm.amount}
                      onChange={(e) => setOrderForm({ ...orderForm, amount: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all placeholder:text-slate-600 font-mono"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Payment Status</label>
                    <select 
                      value={orderForm.status}
                      onChange={(e) => setOrderForm({ ...orderForm, status: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all cursor-pointer"
                    >
                      <option value="PAID">PAID</option>
                      <option value="PENDING">PENDING</option>
                      <option value="OVERDUE">OVERDUE</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    type="submit"
                    className="w-full py-3 bg-[#4edea3] text-[#002113] font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-[#4edea3]/20 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} /> Create Order Entry
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 4. Modal: Add Task */}
        {isTaskModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
            <div className="w-full max-w-md glass-card p-6 rounded-2xl shadow-2xl border border-outline-variant select-none animate-fade-in">
              <div className="flex justify-between items-center mb-5 pb-2 border-b border-[#464554]/30">
                <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#4edea3] text-lg">assignment</span>
                  Add Corporate Task
                </h3>
                <button 
                  onClick={() => setIsTaskModalOpen(false)} 
                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Priority Level</label>
                    <select 
                      value={taskForm.priority}
                      onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all cursor-pointer"
                    >
                      <option value="High Priority">High Priority</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Progress Percent (%)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 75" 
                      value={taskForm.percent}
                      onChange={(e) => setTaskForm({ ...taskForm, percent: e.target.value })}
                      className="w-full bg-[#101415] border border-[#464554]/45 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#4edea3] outline-none transition-all placeholder:text-slate-600 font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    type="submit"
                    className="w-full py-3 bg-[#4edea3] text-[#002113] font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-[#4edea3]/20 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} /> Add Task Record
                  </button>
                </div>
              </form>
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

      </div>
    </ProtectedRoute>
  );
}
