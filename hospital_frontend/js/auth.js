// ============================================================
// API Configuration
// ============================================================
const API_URL = 'https://hospital-api-efif.onrender.com/api';

// ============================================================
// AUTH HELPERS (safe to call from any page)
// ============================================================
function getToken() {
  return localStorage.getItem('jwt');
}

function getUsername() {
  return localStorage.getItem('username');
}

function isLoggedIn() {
  return !!getToken();
}

function logout() {
  localStorage.clear();
  window.location.href = 'index.html';
}

// Redirect to login if NOT logged in — use on PROTECTED pages
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = 'index.html';
    throw new Error('Not logged in');
  }
}

// Redirect to dashboard if ALREADY logged in — use on LOGIN page
function redirectIfLoggedIn() {
  if (isLoggedIn()) {
    window.location.href = 'dashboard.html';
  }
}

// ============================================================
// LOGIN FORM HANDLER (only runs if login form exists on page)
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');

  if (loginForm) {
    // We're on the login page
    redirectIfLoggedIn();
    loginForm.addEventListener('submit', handleLogin);
  }
});

async function handleLogin(e) {
  e.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const errorEl = document.getElementById('error');
  const btn = e.target.querySelector('button');

  errorEl.classList.add('hidden');
  btn.disabled = true;
  btn.textContent = 'Signing in...';

  try {
    const response = await fetch(`${API_URL}/token/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
      throw new Error('Invalid username or password');
    }

    const data = await response.json();

    localStorage.setItem('jwt', data.access);
    localStorage.setItem('refresh', data.refresh);
    localStorage.setItem('username', username);

    const payload = JSON.parse(atob(data.access.split('.')[1]));
    localStorage.setItem('userId', payload.user_id);

    window.location.href = 'dashboard.html';

  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.classList.remove('hidden');
    btn.disabled = false;
    btn.textContent = 'Log In';
  }
}
