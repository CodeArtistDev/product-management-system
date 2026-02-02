/**
 * Dashboard JavaScript
 * Handles product management and reporting functionality
 */

// API Base URL
const API_BASE_URL = '/api/v1';

// State
let currentEditId = null;
let currentDeleteId = null;
let currentDeleteName = '';

// DOM Elements
const productsTableBody = document.getElementById('productsTableBody');
const emptyState = document.getElementById('emptyState');
const loadingSpinner = document.getElementById('loadingSpinner');
const productModal = document.getElementById('productModal');
const deleteModal = document.getElementById('deleteModal');
const modalAlert = document.getElementById('modalAlert');
const searchInput = document.getElementById('searchInput');

/**
 * Check authentication and redirect if not logged in
 */
function checkAuth() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = '/login';
    return false;
  }
  return true;
}

/**
 * Get auth headers for API requests
 */
function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
}

/**
 * Initialize dashboard
 */
async function initDashboard() {
  if (!checkAuth()) return;

  // Load user info
  loadUserInfo();
  
  // Load products and stats
  await loadProducts();
  await loadStats();
}

/**
 * Load and display user info in sidebar
 */
function loadUserInfo() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  document.getElementById('userName').textContent = user.name || 'User';
  document.getElementById('userEmail').textContent = user.email || '';
  document.getElementById('userAvatar').textContent = (user.name || 'U').charAt(0).toUpperCase();
}

/**
 * Load products from API
 */
async function loadProducts() {
  showLoading(true);
  
  try {
    const response = await fetch(`${API_BASE_URL}/products`, {
      headers: getAuthHeaders()
    });

    if (response.status === 401) {
      logout();
      return;
    }

    const data = await response.json();

    if (data.success) {
      displayProducts(data.products);
      document.getElementById('productCount').textContent = `${data.count} products`;
    } else {
      console.error('Failed to load products:', data.msg);
      showNotification('Failed to load products', 'error');
    }
  } catch (error) {
    console.error('Error loading products:', error);
    showNotification('Unable to connect to server', 'error');
  } finally {
    showLoading(false);
  }
}

/**
 * Display products in table
 */
function displayProducts(products) {
  if (products.length === 0) {
    productsTableBody.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  
  productsTableBody.innerHTML = products.map(product => `
    <tr>
      <td>${product.id}</td>
      <td class="product-name">${escapeHtml(product.name)}</td>
      <td>${escapeHtml(product.description || '-')}</td>
      <td><span class="category-badge">${escapeHtml(product.category)}</span></td>
      <td class="price">₹${formatNumber(product.price)}</td>
      <td class="${product.quantity < 10 ? 'quantity-low' : 'quantity-ok'}">
        ${product.quantity}${product.quantity < 10 ? ' ⚠️' : ''}
      </td>
      <td>
        <div class="action-buttons">
          <button class="btn-edit" onclick="openEditModal(${product.id})" title="Edit">
            ✏️ Edit
          </button>
          <button class="btn-delete" onclick="openDeleteModal(${product.id}, '${escapeHtml(product.name).replace(/'/g, "\\'")}') " title="Delete">
            🗑️ Delete
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

/**
 * Load statistics from API
 */
async function loadStats() {
  try {
    const response = await fetch(`${API_BASE_URL}/products/reports/stats`, {
      headers: getAuthHeaders()
    });

    if (response.status === 401) {
      logout();
      return;
    }

    const data = await response.json();

    if (data.success) {
      updateStatsDisplay(data.stats);
    }
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

/**
 * Update stats display in dashboard and reports
 */
function updateStatsDisplay(stats) {
  // Dashboard stats
  document.getElementById('totalProducts').textContent = stats.totalProducts;
  document.getElementById('totalValue').textContent = `₹${formatNumber(stats.totalValue || 0)}`;
  document.getElementById('totalQuantity').textContent = stats.totalQuantity || 0;
  document.getElementById('lowStockCount').textContent = stats.lowStockCount || 0;

  // Reports stats
  document.getElementById('reportTotalProducts').textContent = stats.totalProducts;
  document.getElementById('reportTotalValue').textContent = `₹${formatNumber(stats.totalValue || 0)}`;
  document.getElementById('reportTotalQuantity').textContent = stats.totalQuantity || 0;
  document.getElementById('reportAvgPrice').textContent = `₹${formatNumber(stats.averagePrice || 0)}`;
  document.getElementById('reportLowStock').textContent = stats.lowStockCount || 0;

  // Category breakdown
  const categoryBreakdown = document.getElementById('categoryBreakdown');
  const noCategoriesState = document.getElementById('noCategoriesState');

  if (stats.categoryBreakdown && stats.categoryBreakdown.length > 0) {
    noCategoriesState.classList.add('hidden');
    categoryBreakdown.innerHTML = stats.categoryBreakdown.map(cat => `
      <li>
        <span class="category-name">${escapeHtml(cat.category)}</span>
        <span class="category-count">${cat.count} items (₹${formatNumber(cat.value || 0)})</span>
      </li>
    `).join('');
  } else {
    categoryBreakdown.innerHTML = '';
    noCategoriesState.classList.remove('hidden');
  }
}

/**
 * Search products
 */
async function searchProducts() {
  const searchTerm = searchInput.value.trim();
  
  if (!searchTerm) {
    loadProducts();
    return;
  }

  showLoading(true);

  try {
    const response = await fetch(`${API_BASE_URL}/products/search?q=${encodeURIComponent(searchTerm)}`, {
      headers: getAuthHeaders()
    });

    if (response.status === 401) {
      logout();
      return;
    }

    const data = await response.json();

    if (data.success) {
      displayProducts(data.products);
      document.getElementById('productCount').textContent = `${data.count} products found`;
    }
  } catch (error) {
    console.error('Error searching products:', error);
    showNotification('Search failed', 'error');
  } finally {
    showLoading(false);
  }
}

/**
 * Handle search input keyup (Enter key)
 */
function handleSearch(event) {
  if (event.key === 'Enter') {
    searchProducts();
  }
}

/**
 * Open add product modal
 */
function openAddModal() {
  currentEditId = null;
  document.getElementById('modalTitle').textContent = 'Add New Product';
  document.getElementById('productForm').reset();
  document.getElementById('productId').value = '';
  hideModalAlert();
  productModal.classList.add('show');
}

/**
 * Open edit product modal
 */
async function openEditModal(productId) {
  currentEditId = productId;
  document.getElementById('modalTitle').textContent = 'Edit Product';
  hideModalAlert();

  try {
    const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
      headers: getAuthHeaders()
    });

    if (response.status === 401) {
      logout();
      return;
    }

    const data = await response.json();

    if (data.success) {
      const product = data.product;
      document.getElementById('productId').value = product.id;
      document.getElementById('productName').value = product.name;
      document.getElementById('productDescription').value = product.description || '';
      document.getElementById('productCategory').value = product.category;
      document.getElementById('productPrice').value = product.price;
      document.getElementById('productQuantity').value = product.quantity;
      
      productModal.classList.add('show');
    } else {
      showNotification('Failed to load product details', 'error');
    }
  } catch (error) {
    console.error('Error loading product:', error);
    showNotification('Failed to load product details', 'error');
  }
}

/**
 * Close product modal
 */
function closeModal() {
  productModal.classList.remove('show');
  currentEditId = null;
}

/**
 * Save product (create or update)
 */
async function saveProduct() {
  const name = document.getElementById('productName').value.trim();
  const description = document.getElementById('productDescription').value.trim();
  const category = document.getElementById('productCategory').value;
  const price = parseFloat(document.getElementById('productPrice').value);
  const quantity = parseInt(document.getElementById('productQuantity').value) || 0;

  // Validate
  if (!name) {
    showModalAlert('Product name is required', 'error');
    return;
  }

  if (isNaN(price) || price < 0) {
    showModalAlert('Please enter a valid price', 'error');
    return;
  }

  const productData = { name, description, category, price, quantity };
  const saveBtn = document.getElementById('saveProductBtn');
  
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';

  try {
    let response;
    
    if (currentEditId) {
      // Update existing product
      response = await fetch(`${API_BASE_URL}/products/${currentEditId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(productData)
      });
    } else {
      // Create new product
      response = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(productData)
      });
    }

    if (response.status === 401) {
      logout();
      return;
    }

    const data = await response.json();

    if (data.success) {
      closeModal();
      showNotification(currentEditId ? 'Product updated successfully' : 'Product created successfully', 'success');
      await loadProducts();
      await loadStats();
    } else {
      showModalAlert(data.msg || 'Failed to save product', 'error');
    }
  } catch (error) {
    console.error('Error saving product:', error);
    showModalAlert('Failed to save product', 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Product';
  }
}

/**
 * Open delete confirmation modal
 */
function openDeleteModal(productId, productName) {
  currentDeleteId = productId;
  currentDeleteName = productName;
  document.getElementById('deleteProductName').textContent = productName;
  deleteModal.classList.add('show');
}

/**
 * Close delete modal
 */
function closeDeleteModal() {
  deleteModal.classList.remove('show');
  currentDeleteId = null;
  currentDeleteName = '';
}

/**
 * Confirm and delete product
 */
async function confirmDelete() {
  if (!currentDeleteId) return;

  const deleteBtn = document.getElementById('confirmDeleteBtn');
  deleteBtn.disabled = true;
  deleteBtn.textContent = 'Deleting...';

  try {
    const response = await fetch(`${API_BASE_URL}/products/${currentDeleteId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    if (response.status === 401) {
      logout();
      return;
    }

    const data = await response.json();

    if (data.success) {
      closeDeleteModal();
      showNotification('Product deleted successfully', 'success');
      await loadProducts();
      await loadStats();
    } else {
      showNotification(data.msg || 'Failed to delete product', 'error');
    }
  } catch (error) {
    console.error('Error deleting product:', error);
    showNotification('Failed to delete product', 'error');
  } finally {
    deleteBtn.disabled = false;
    deleteBtn.textContent = 'Delete';
  }
}

/**
 * Switch between sections (Products/Reports)
 */
function showSection(sectionName) {
  // Update nav links
  document.querySelectorAll('.sidebar-nav a').forEach(link => {
    link.classList.remove('active');
    if (link.dataset.section === sectionName) {
      link.classList.add('active');
    }
  });

  // Show/hide sections
  if (sectionName === 'products') {
    document.getElementById('productsSection').style.display = 'block';
    document.getElementById('reportsSection').classList.remove('active');
  } else if (sectionName === 'reports') {
    document.getElementById('productsSection').style.display = 'none';
    document.getElementById('reportsSection').classList.add('active');
    loadStats(); // Refresh stats when viewing reports
  }

  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
}

/**
 * Toggle mobile sidebar
 */
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

/**
 * Logout user
 */
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
}

/**
 * Show loading spinner
 */
function showLoading(show) {
  if (show) {
    loadingSpinner.classList.remove('hidden');
    productsTableBody.style.opacity = '0.5';
  } else {
    loadingSpinner.classList.add('hidden');
    productsTableBody.style.opacity = '1';
  }
}

/**
 * Show modal alert message
 */
function showModalAlert(message, type = 'error') {
  modalAlert.textContent = message;
  modalAlert.className = `alert alert-${type} show`;
}

/**
 * Hide modal alert
 */
function hideModalAlert() {
  modalAlert.className = 'alert';
}

/**
 * Show notification (toast)
 */
function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 24px;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 9999;
    animation: slideIn 0.3s ease;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  `;
  
  if (type === 'success') {
    notification.style.backgroundColor = '#10b981';
  } else if (type === 'error') {
    notification.style.backgroundColor = '#ef4444';
  } else {
    notification.style.backgroundColor = '#3b82f6';
  }
  
  notification.textContent = message;
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

/**
 * Format number with commas
 */
function formatNumber(num) {
  return parseFloat(num).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Add CSS animation for notifications
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(style);

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', initDashboard);
