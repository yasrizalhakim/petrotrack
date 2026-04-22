class APIClient {
  constructor(baseURL = 'http://localhost:3000/api') {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('token');

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API Error: ${endpoint}`, error);
      throw error;
    }
  }

  // Auth
  async register(name, email, password, role = 'technician') {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    });
  }

  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getMe() {
    return this.request('/auth/me', { method: 'GET' });
  }

  // Work Orders
  async getWorkOrders(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/work-orders${query ? `?${query}` : ''}`, {
      method: 'GET',
    });
  }

  async getWorkOrder(id) {
    return this.request(`/work-orders/${id}`, { method: 'GET' });
  }

  async createWorkOrder(data) {
    return this.request('/work-orders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateWorkOrderStatus(id, status, comment = null) {
    const body = { status };
    if (comment) body.comment = comment;
    return this.request(`/work-orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  async deleteWorkOrder(id) {
    return this.request(`/work-orders/${id}`, { method: 'DELETE' });
  }

  // Users
  async getAllUsers() {
    return this.request('/users', { method: 'GET' });
  }

  async getUser(id) {
    return this.request(`/users/${id}`, { method: 'GET' });
  }

  async deactivateUser(id) {
    return this.request(`/users/${id}/deactivate`, { method: 'PATCH' });
  }
}

const api = new APIClient();
