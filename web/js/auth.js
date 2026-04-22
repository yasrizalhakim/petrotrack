class Auth {
  constructor() {
    this.user = null;
    this.token = localStorage.getItem('token') || null;
    this.isAuthenticated = !!this.token;
  }

  async login(email, password) {
    const { user, token } = await api.login(email, password);
    this.setSession(user, token);
    return user;
  }

  async register(name, email, password, role = 'technician') {
    const { user, token } = await api.register(name, email, password, role);
    this.setSession(user, token);
    return user;
  }

  async restoreSession() {
    if (!this.token) return null;
    try {
      const { user } = await api.getMe();
      this.user = user;
      return user;
    } catch (error) {
      this.logout();
      return null;
    }
  }

  setSession(user, token) {
    this.user = user;
    this.token = token;
    this.isAuthenticated = true;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }

  logout() {
    this.user = null;
    this.token = null;
    this.isAuthenticated = false;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  isAdmin() {
    return this.user?.role === 'admin';
  }

  isSupervisor() {
    return this.user?.role === 'supervisor';
  }

  isTechnician() {
    return this.user?.role === 'technician';
  }
}

const auth = new Auth();
