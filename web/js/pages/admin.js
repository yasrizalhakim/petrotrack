function renderAdmin(container) {
  container.innerHTML = `
    <div class="admin-container">
      <div class="navbar">
        <h1>Admin Panel</h1>
        <button onclick="app.navigate('dashboard')" class="btn btn-secondary">← Dashboard</button>
      </div>

      <div class="container">
        <div class="admin-tabs">
          <button class="tab-btn active" data-tab="users">Users</button>
          <button class="tab-btn" data-tab="stats">Statistics</button>
        </div>

        <div id="users" class="tab-content active">
          <h2>User Management</h2>
          <div id="usersList"></div>
        </div>

        <div id="stats" class="tab-content" style="display:none;">
          <h2>Statistics</h2>
          <div id="statsContent"></div>
        </div>
      </div>
    </div>
  `;

  loadAdminUsers(container);
  loadAdminStats(container);

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(t => t.style.display = 'none');
      e.target.classList.add('active');
      document.getElementById(e.target.dataset.tab).style.display = 'block';
    });
  });
}

async function loadAdminUsers(container) {
  try {
    const { users } = await api.getAllUsers();
    const usersList = container.querySelector('#usersList');

    usersList.innerHTML = `
      <table class="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td>${u.name}</td>
              <td>${u.email}</td>
              <td>${u.role}</td>
              <td><span class="status-badge ${u.isActive ? 'active' : 'inactive'}">${u.isActive ? 'Active' : 'Inactive'}</span></td>
              <td>
                ${u.isActive ? `<button onclick="deactivateUser('${u.id}')" class="btn btn-sm btn-danger">Deactivate</button>` : '<span class="text-muted">Deactivated</span>'}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (error) {
    container.querySelector('#usersList').innerHTML = `<p class="error">${error.message}</p>`;
  }
}

async function loadAdminStats(container) {
  try {
    const { workOrders } = await api.getWorkOrders();
    const { users } = await api.getAllUsers();

    const stats = {
      totalUsers: users.length,
      totalWOs: workOrders.length,
      openWOs: workOrders.filter(w => w.status === 'open').length,
      completedWOs: workOrders.filter(w => w.status === 'completed').length,
      byRole: {
        admin: users.filter(u => u.role === 'admin').length,
        supervisor: users.filter(u => u.role === 'supervisor').length,
        technician: users.filter(u => u.role === 'technician').length,
      }
    };

    const statsContent = container.querySelector('#statsContent');
    statsContent.innerHTML = `
      <div class="stats-grid">
        <div class="stat-card">
          <h3>Total Users</h3>
          <p class="stat-number">${stats.totalUsers}</p>
        </div>
        <div class="stat-card">
          <h3>Total Work Orders</h3>
          <p class="stat-number">${stats.totalWOs}</p>
        </div>
        <div class="stat-card">
          <h3>Open WOs</h3>
          <p class="stat-number">${stats.openWOs}</p>
        </div>
        <div class="stat-card">
          <h3>Completed WOs</h3>
          <p class="stat-number">${stats.completedWOs}</p>
        </div>
        <div class="stat-card">
          <h3>Admins</h3>
          <p class="stat-number">${stats.byRole.admin}</p>
        </div>
        <div class="stat-card">
          <h3>Supervisors</h3>
          <p class="stat-number">${stats.byRole.supervisor}</p>
        </div>
        <div class="stat-card">
          <h3>Technicians</h3>
          <p class="stat-number">${stats.byRole.technician}</p>
        </div>
      </div>
    `;
  } catch (error) {
    container.querySelector('#statsContent').innerHTML = `<p class="error">${error.message}</p>`;
  }
}

async function deactivateUser(userId) {
  if (!confirm('Deactivate this user?')) return;
  try {
    await api.deactivateUser(userId);
    alert('User deactivated');
    location.reload();
  } catch (error) {
    alert(error.message);
  }
}

function renderProfile(container) {
  container.innerHTML = `
    <div class="container">
      <div class="detail-header">
        <button onclick="app.navigate('dashboard')" class="btn btn-secondary">← Back</button>
      </div>

      <div class="detail-card">
        <h1>Profile</h1>
        <div class="profile-info">
          <p><strong>Name:</strong> ${auth.user?.name}</p>
          <p><strong>Email:</strong> ${auth.user?.email}</p>
          <p><strong>Role:</strong> ${auth.user?.role}</p>
          <p><strong>Status:</strong> ${auth.user?.isActive ? 'Active' : 'Inactive'}</p>
          <p><strong>Member Since:</strong> ${new Date(auth.user?.createdAt).toLocaleDateString()}</p>
        </div>
        <button onclick="logout()" class="btn btn-danger">Logout</button>
      </div>
    </div>
  `;
}

function logout() {
  auth.logout();
  app.navigate('login');
}
