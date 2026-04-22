function renderDashboard(container) {
  container.innerHTML = `
    <div class="dashboard">
      <div class="navbar">
        <h1>PetroTrack</h1>
        <div class="nav-links">
          <span>${auth.user?.name} (${auth.user?.role})</span>
          <a href="#profile">Profile</a>
          ${auth.isAdmin() ? '<a href="#admin">Admin</a>' : ''}
          <button id="logoutBtn" class="btn btn-secondary">Logout</button>
        </div>
      </div>

      <div class="container">
        <div class="header">
          <h2>Work Orders</h2>
          ${auth.isSupervisor() || auth.isAdmin() ? '<button id="createBtn" class="btn btn-primary">+ Create</button>' : ''}
        </div>

        <div class="filters">
          <input type="text" id="searchInput" placeholder="Search work orders...">
          <select id="statusFilter">
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="on_hold">On Hold</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select id="priorityFilter">
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div id="summary" class="summary-strip"></div>
        <div id="workorders" class="workorders-list"></div>
      </div>
    </div>
  `;

  loadDashboard(container);
}

async function loadDashboard(container) {
  try {
    const { workOrders } = await api.getWorkOrders();
    const summary = summarizeWorkOrders(workOrders);
    renderSummary(container, summary);
    renderWorkOrdersList(container, workOrders);

    document.getElementById('logoutBtn').addEventListener('click', () => {
      auth.logout();
      app.navigate('login');
    });

    if (document.getElementById('createBtn')) {
      document.getElementById('createBtn').addEventListener('click', () => {
        app.navigate('workorder/new');
      });
    }

    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const priorityFilter = document.getElementById('priorityFilter');

    [searchInput, statusFilter, priorityFilter].forEach(el => {
      el.addEventListener('change', () => filterWorkOrders(container, workOrders));
    });
  } catch (error) {
    container.querySelector('#workorders').innerHTML = `<p class="error">${error.message}</p>`;
  }
}

function summarizeWorkOrders(workOrders) {
  return {
    total: workOrders.length,
    open: workOrders.filter(w => w.status === 'open').length,
    inProgress: workOrders.filter(w => w.status === 'in_progress').length,
    completed: workOrders.filter(w => w.status === 'completed').length,
  };
}

function renderSummary(container, summary) {
  const summaryDiv = container.querySelector('#summary');
  summaryDiv.innerHTML = `
    <div class="summary-item">
      <span class="label">Total</span>
      <span class="count">${summary.total}</span>
    </div>
    <div class="summary-item">
      <span class="label">Open</span>
      <span class="count">${summary.open}</span>
    </div>
    <div class="summary-item">
      <span class="label">In Progress</span>
      <span class="count">${summary.inProgress}</span>
    </div>
    <div class="summary-item">
      <span class="label">Completed</span>
      <span class="count">${summary.completed}</span>
    </div>
  `;
}

function renderWorkOrdersList(container, workOrders) {
  const list = container.querySelector('#workorders');
  if (!workOrders.length) {
    list.innerHTML = '<p>No work orders</p>';
    return;
  }

  list.innerHTML = workOrders.map(wo => `
    <div class="workorder-card" onclick="app.navigate('workorder/${wo.id}')">
      <div class="wo-header">
        <span class="wo-number">${wo.woNumber}</span>
        <span class="status-badge ${wo.status}">${wo.status}</span>
        <span class="priority-badge ${wo.priority}">${wo.priority}</span>
      </div>
      <h3>${wo.title}</h3>
      <p class="wo-description">${wo.description.substring(0, 80)}...</p>
      <div class="wo-meta">
        <span>Due: ${wo.dueDate || 'N/A'}</span>
        <span>Created: ${new Date(wo.createdAt).toLocaleDateString()}</span>
      </div>
    </div>
  `).join('');
}

function filterWorkOrders(container, workOrders) {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const status = document.getElementById('statusFilter').value;
  const priority = document.getElementById('priorityFilter').value;

  const filtered = workOrders.filter(wo =>
    (wo.title.toLowerCase().includes(search) || wo.woNumber.includes(search)) &&
    (!status || wo.status === status) &&
    (!priority || wo.priority === priority)
  );

  renderWorkOrdersList(container, filtered);
}
