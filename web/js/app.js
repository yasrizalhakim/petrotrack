class App {
  constructor() {
    this.currentPage = null;
    this.appElement = document.getElementById('app');
    this.init();
  }

  async init() {
    await auth.restoreSession();
    this.router();
    window.addEventListener('hashchange', () => this.router());
  }

  router() {
    const hash = window.location.hash.slice(1) || 'dashboard';
    const [page, ...params] = hash.split('/');

    if (!auth.isAuthenticated && page !== 'login' && page !== 'register') {
      window.location.hash = '#login';
      return;
    }

    if (auth.isAuthenticated && (page === 'login' || page === 'register')) {
      window.location.hash = '#dashboard';
      return;
    }

    this.render(page, params);
  }

  render(page, params) {
    this.appElement.innerHTML = '';

    switch (page) {
      case 'login':
        renderLogin(this.appElement);
        break;
      case 'register':
        renderRegister(this.appElement);
        break;
      case 'dashboard':
        renderDashboard(this.appElement);
        break;
      case 'workorder':
        renderWorkOrderDetail(this.appElement, params[0]);
        break;
      case 'admin':
        if (!auth.isAdmin()) {
          this.appElement.innerHTML = '<p style="color:red;">Access Denied</p>';
          return;
        }
        renderAdmin(this.appElement);
        break;
      case 'profile':
        renderProfile(this.appElement);
        break;
      default:
        this.appElement.innerHTML = '<p>404 - Page not found</p>';
    }
  }

  navigate(path) {
    window.location.hash = `#${path}`;
  }
}

const app = new App();
