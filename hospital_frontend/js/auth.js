// ⚠️ CHANGE THIS when deploying to production!
const API_URL = 'http://127.0.0.1:8000/api';

document.addEventListener('DOMContentLoaded', () => {
  // Already logged in? Go to dashboard
  if (localStorage.getItem('jwt')) {
    window.location.href = 'dashboard.html';
    return;
  }

  const form = document.getElementById('loginForm');
  form.addEventListener('submit', handleLogin);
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

    // Save both tokens
    localStorage.setItem('jwt', data.access);
    localStorage.setItem('refresh', data.refresh);

    // Decode JWT to get user id (no server call needed)
    const payload = JSON.parse(atob(data.access.split('.')[1]));
    localStorage.setItem('userId', payload.user_id);
    localStorage.setItem('username', username);

    // Go to dashboard
    window.location.href = 'dashboard.html';

  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.classList.remove('hidden');
    btn.disabled = false;
    btn.textContent = 'Log In';
  }
}

// Global helpers used by other pages
function logout() {
  localStorage.clear();
  window.location.href = 'index.html';
}

function requireAuth() {
  const token = localStorage.getItem('jwt');
  if (!token) {
    window.location.href = 'index.html';
    throw new Error('Not logged in');
  }
  return token;
}
