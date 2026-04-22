function renderLogin(container) {
  container.innerHTML = `
    <div class="auth-container">
      <div class="auth-card">
        <h1>PetroTrack</h1>
        <h2>Login</h2>
        <form id="loginForm">
          <div class="form-group">
            <label>Email</label>
            <input type="email" id="email" required>
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" id="password" required>
          </div>
          <button type="submit" class="btn btn-primary">Login</button>
          <p class="text-center">Don't have account? <a href="#register">Register</a></p>
          <hr>
          <p class="text-muted text-sm">Demo: admin@petrotrack.com / Password123!</p>
        </form>
        <div id="error" class="error-box" style="display:none;"></div>
      </div>
    </div>
  `;

  const form = document.getElementById('loginForm');
  const errorDiv = document.getElementById('error');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      await auth.login(email, password);
      app.navigate('dashboard');
    } catch (error) {
      errorDiv.textContent = error.message;
      errorDiv.style.display = 'block';
    }
  });
}

function renderRegister(container) {
  container.innerHTML = `
    <div class="auth-container">
      <div class="auth-card">
        <h1>PetroTrack</h1>
        <h2>Register</h2>
        <form id="registerForm">
          <div class="form-group">
            <label>Name</label>
            <input type="text" id="name" required>
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" id="email" required>
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" id="password" required>
          </div>
          <div class="form-group">
            <label>Role</label>
            <select id="role">
              <option value="technician">Technician</option>
              <option value="supervisor">Supervisor</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary">Register</button>
          <p class="text-center">Already have account? <a href="#login">Login</a></p>
        </form>
        <div id="error" class="error-box" style="display:none;"></div>
      </div>
    </div>
  `;

  const form = document.getElementById('registerForm');
  const errorDiv = document.getElementById('error');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;

    try {
      await auth.register(name, email, password, role);
      app.navigate('dashboard');
    } catch (error) {
      errorDiv.textContent = error.message;
      errorDiv.style.display = 'block';
    }
  });
}
