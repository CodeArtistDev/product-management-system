/**
 * Authentication JavaScript
 * Handles login and registration functionality
 */

// API Base URL
const API_BASE_URL = '/api/v1';

// DOM Elements
const alertMessage = document.getElementById('alertMessage');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

/**
 * Show alert message
 * @param {string} message - Message to display
 * @param {string} type - Alert type ('error' or 'success')
 */
function showAlert(message, type = 'error') {
  alertMessage.textContent = message;
  alertMessage.className = `alert alert-${type} show`;
  
  // Auto-hide after 5 seconds
  setTimeout(() => {
    alertMessage.classList.remove('show');
  }, 5000);
}

/**
 * Check if user is already logged in
 * Redirect to dashboard if token exists
 */
function checkAuth() {
  const token = localStorage.getItem('token');
  if (token) {
    window.location.href = '/dashboard';
  }
}

/**
 * Handle Login Form Submission
 */
if (loginForm) {
  // Check auth on page load
  checkAuth();

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const loginBtn = document.getElementById('loginBtn');
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    // Validate inputs
    if (!email || !password) {
      showAlert('Please fill in all fields');
      return;
    }

    // Disable button and show loading state
    loginBtn.disabled = true;
    loginBtn.textContent = 'Signing in...';

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store token and user info
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Redirect to dashboard
        window.location.href = '/dashboard';
      } else {
        showAlert(data.msg || 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Login error:', error);
      showAlert('Unable to connect to server. Please try again.');
    } finally {
      // Re-enable button
      loginBtn.disabled = false;
      loginBtn.textContent = 'Sign In';
    }
  });
}

/**
 * Handle Registration Form Submission
 */
if (registerForm) {
  // Check auth on page load
  checkAuth();

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const registerBtn = document.getElementById('registerBtn');
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validate inputs
    if (!name || !email || !password || !confirmPassword) {
      showAlert('Please fill in all fields');
      return;
    }

    // Check password match
    if (password !== confirmPassword) {
      showAlert('Passwords do not match');
      return;
    }

    // Check password length
    if (password.length < 6) {
      showAlert('Password must be at least 6 characters long');
      return;
    }

    // Disable button and show loading state
    registerBtn.disabled = true;
    registerBtn.textContent = 'Creating Account...';

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store token and user info
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Redirect to dashboard
        window.location.href = '/dashboard';
      } else {
        showAlert(data.msg || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      showAlert('Unable to connect to server. Please try again.');
    } finally {
      // Re-enable button
      registerBtn.disabled = false;
      registerBtn.textContent = 'Create Account';
    }
  });
}
