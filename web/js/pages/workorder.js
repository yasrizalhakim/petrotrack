function renderWorkOrderDetail(container, woId) {
  if (woId === 'new') {
    renderCreateWorkOrder(container);
  } else {
    renderViewWorkOrder(container, woId);
  }
}

async function renderViewWorkOrder(container, woId) {
  try {
    const workOrder = await api.getWorkOrder(woId);
    const allUsers = auth.isAdmin() ? await api.getAllUsers().then(u => u.users || []) : [];

    container.innerHTML = `
      <div class="detail-container">
        <div class="detail-header">
          <button onclick="app.navigate('dashboard')" class="btn btn-secondary">← Back</button>
        </div>

        <div class="detail-card">
          <div class="wo-detail-header">
            <div>
              <h1>${workOrder.woNumber}</h1>
              <h2>${workOrder.title}</h2>
            </div>
            <div class="badges">
              <span class="status-badge ${workOrder.status}">${workOrder.status}</span>
              <span class="priority-badge ${workOrder.priority}">${workOrder.priority}</span>
            </div>
          </div>

          <div class="detail-body">
            <div class="detail-section">
              <h3>Details</h3>
              <p><strong>Description:</strong> ${workOrder.description}</p>
              <p><strong>Location:</strong> ${workOrder.location || 'N/A'}</p>
              <p><strong>Equipment ID:</strong> ${workOrder.equipmentId || 'N/A'}</p>
              <p><strong>Due Date:</strong> ${workOrder.dueDate || 'N/A'}</p>
              <p><strong>Assigned To:</strong> ${workOrder.assignedToId || 'Unassigned'}</p>
              <p><strong>Created:</strong> ${new Date(workOrder.createdAt).toLocaleString()}</p>
              ${workOrder.completedAt ? `<p><strong>Completed:</strong> ${new Date(workOrder.completedAt).toLocaleString()}</p>` : ''}
            </div>

            ${auth.isSupervisor() || auth.isAdmin() ? `
              <div class="detail-section">
                <h3>Update Status</h3>
                <div class="form-group">
                  <select id="newStatus">
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="on_hold">On Hold</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <textarea id="statusComment" placeholder="Add comment (optional)"></textarea>
                  <button id="updateStatusBtn" class="btn btn-primary">Update Status</button>
                </div>
              </div>
            ` : ''}

            <div class="detail-section">
              <h3>Activity</h3>
              <div id="comments" class="comments-list"></div>
              <div class="form-group">
                <textarea id="newComment" placeholder="Add comment..."></textarea>
                <button id="addCommentBtn" class="btn btn-primary">Post Comment</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    renderComments(container, workOrder);

    document.getElementById('addCommentBtn')?.addEventListener('click', async () => {
      const text = document.getElementById('newComment').value;
      if (text.trim()) {
        try {
          await api.updateWorkOrderStatus(woId, workOrder.status, text);
          renderViewWorkOrder(container, woId);
        } catch (error) {
          alert(error.message);
        }
      }
    });

    document.getElementById('updateStatusBtn')?.addEventListener('click', async () => {
      const status = document.getElementById('newStatus').value;
      const comment = document.getElementById('statusComment').value;
      try {
        await api.updateWorkOrderStatus(woId, status, comment);
        renderViewWorkOrder(container, woId);
      } catch (error) {
        alert(error.message);
      }
    });
  } catch (error) {
    container.innerHTML = `<p class="error">${error.message}</p>`;
  }
}

async function renderComments(container, workOrder) {
  const commentsList = container.querySelector('#comments');
  if (!workOrder.comments || !workOrder.comments.length) {
    commentsList.innerHTML = '<p class="text-muted">No comments yet</p>';
    return;
  }

  commentsList.innerHTML = workOrder.comments.map(c => `
    <div class="comment">
      <div class="comment-header">
        <strong>${c.author?.name || 'Unknown'}</strong>
        <span class="text-muted text-sm">${new Date(c.createdAt).toLocaleString()}</span>
      </div>
      <p>${c.text}</p>
    </div>
  `).join('');
}

function renderCreateWorkOrder(container) {
  container.innerHTML = `
    <div class="detail-container">
      <div class="detail-header">
        <button onclick="app.navigate('dashboard')" class="btn btn-secondary">← Back</button>
      </div>

      <div class="detail-card">
        <h1>Create Work Order</h1>
        <form id="createForm">
          <div class="form-group">
            <label>Title *</label>
            <input type="text" id="title" required>
          </div>
          <div class="form-group">
            <label>Description *</label>
            <textarea id="description" required></textarea>
          </div>
          <div class="form-group">
            <label>Priority</label>
            <select id="priority">
              <option value="medium">Medium</option>
              <option value="low">Low</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div class="form-group">
            <label>Location</label>
            <input type="text" id="location">
          </div>
          <div class="form-group">
            <label>Equipment ID</label>
            <input type="text" id="equipmentId">
          </div>
          <div class="form-group">
            <label>Due Date</label>
            <input type="date" id="dueDate">
          </div>
          <div class="form-group">
            <label>Assign To</label>
            <input type="text" id="assignedToId" placeholder="User ID">
          </div>
          <button type="submit" class="btn btn-primary">Create</button>
        </form>
        <div id="error" class="error-box" style="display:none;"></div>
      </div>
    </div>
  `;

  const form = document.getElementById('createForm');
  const errorDiv = document.getElementById('error');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api.createWorkOrder({
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        priority: document.getElementById('priority').value,
        location: document.getElementById('location').value || null,
        equipmentId: document.getElementById('equipmentId').value || null,
        dueDate: document.getElementById('dueDate').value || null,
        assignedToId: document.getElementById('assignedToId').value || null,
        createdById: auth.user.id,
      });
      app.navigate('dashboard');
    } catch (error) {
      errorDiv.textContent = error.message;
      errorDiv.style.display = 'block';
    }
  });
}
