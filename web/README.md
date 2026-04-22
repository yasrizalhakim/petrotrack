# PetroTrack Web App

Vanilla JavaScript, HTML, CSS web frontend for PetroTrack. Full-featured dashboard for supervisors and admins.

## Features

- **Auth**: Login, register, session management
- **Dashboard**: Work order list with filters and search
- **Work Orders**: View, create, update status, add comments
- **Admin Panel**: User management, statistics
- **Profile**: User profile and settings

## Running

```bash
# Open in browser (no build step needed)
open index.html
# or
python -m http.server 8000  # then visit http://localhost:8000
```

Requires backend running on `http://localhost:3000`.

## Structure

```
web/
├── index.html              # Entry point
├── css/
│   └── style.css          # All styles
├── js/
│   ├── api.js             # HTTP client to backend
│   ├── auth.js            # Auth state + token management
│   ├── app.js             # Router and page controller
│   └── pages/
│       ├── login.js       # Login & register
│       ├── dashboard.js   # Work order list
│       ├── workorder.js   # Detail & create
│       └── admin.js       # User management + profile
```

## API Endpoints

Communicates with backend at `/api`:
- `POST /auth/login` - login
- `POST /auth/register` - register
- `GET /work-orders` - list
- `POST /work-orders` - create
- `GET /work-orders/:id` - detail
- `PATCH /work-orders/:id/status` - update
- `GET /users` - all users (admin)
- `PATCH /users/:id/deactivate` - deactivate (admin)

## Demo Credentials

Admin: `admin@petrotrack.com` / `Password123!`
Supervisor: `supervisor@petrotrack.com` / `Password123!`
Technician: `redzuan@petrotrack.com` / `Password123!`

## Notes

- No framework, no build tool. Vanilla JS for learning.
- Session stored in localStorage.
- Routes via hash navigation (`#dashboard`, `#workorder/id`, etc).
- Responsive design (mobile-friendly).
- All styles inline in style.css (no SCSS/PostCSS).
