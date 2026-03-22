const API_URL = '/api';

const api = {
  // Configuração padrão de headers
  getHeaders() {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  },

  // Auth: Registrar
  async register(name, email, password) {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ name, email, password })
    });
    return res.json();
  },

  // Auth: Entrar
  async login(email, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },

  // Excuses: Gerar nova
  async generateExcuse(situation) {
    const res = await fetch(`${API_URL}/excuses`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ situation })
    });
    return res.json();
  },

  // Excuses: Listar histórico
  async getExcuses() {
    const res = await fetch(`${API_URL}/excuses`, {
      method: 'GET',
      headers: this.getHeaders()
    });
    return res.json();
  },

  // Excuses: Deletar histórico
  async deleteExcuse(id) {
    const res = await fetch(`${API_URL}/excuses/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    });
    return res.json();
  },

  // Utilitário global para toasts
  showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-20px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
};
