const API = {
  baseUrl: 'https://hospital-api-efif.onrender.com/api',

  token() {
    return localStorage.getItem('jwt');
  },

  async get(path) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      headers: { 'Authorization': `Bearer ${this.token()}` }
    });
    if (res.status === 401) {
      logout();
      throw new Error('Session expired');
    }
    if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
    return res.json();
  }
};
