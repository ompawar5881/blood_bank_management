# Blood Bank Management System

A full working website built from your uploaded pages, wired up to a real
Node.js/Express backend with file-based storage. No database server to
install — data is kept in `data/db.json`.

## What's included

**Backend** (Express, session-based auth):
- `server.js` — app entry point
- `routes/auth.js` — register, login, logout, forgot-password, session check
- `routes/donors.js` — search donors (public), add/update/delete (admin)
- `routes/requests.js` — submit a blood request (logged-in users), list/approve/reject/delete (admin)
- `routes/admin.js` — dashboard stats
- `utils/db.js` — reads/writes `data/db.json`, hashes passwords with Node's
  built-in `crypto.scrypt` (no external crypto library needed)
- `middleware/auth.js` — `requireAuth` / `requireAdmin` route guards

**Frontend** (`public/`), your original pages wired to the API:
- `index.html` — home page; nav switches between Login and Dashboard/Logout based on session
- `register.html`, `login.html`, `forgot-password.html`
- `search.html` — live donor search (blood group + city)
- `request.html` — submit a blood request (requires login)
- `user-dashboard.html` — (was `User-page.html`) shows the logged-in user's own request history
- `donor.html` — admin-only donor management (add / toggle availability / delete)
- `admin-dashboard.html` — (was `Admin-dashborad.html`) live stats + approve/reject/delete requests
- `js/app.js` — shared fetch helper, session check, message display

## How to run it

1. Install Node.js 18+ if you don't already have it.
2. Open a terminal in this folder and install dependencies (needs internet):
   ```
   npm install
   ```
3. Start the server:
   ```
   npm start
   ```
4. Open **http://localhost:3000** in your browser.

## Demo login

A seeded admin account is included:

- **Email:** admin@bloodbank.com
- **Password:** admin123

Register a new account through `register.html` to try the regular user flow
(search, submit a request, view your request status).

## Notes and things to know

- **Data storage:** everything (users, donors, requests) lives in
  `data/db.json`. It's fine for learning/demo purposes but isn't safe for
  concurrent production traffic — two requests writing at once could clobber
  each other. For a real deployment, swap in a proper database (SQLite,
  Postgres, MongoDB, etc.).
- **Sessions:** uses `express-session`'s default in-memory store, so logins
  are lost if you restart the server. For production, use a persistent
  session store (e.g. `connect-sqlite3`, `connect-redis`).
- **Password reset:** `forgot-password.html` lets someone set a new password
  just by knowing the account email — there's no email verification step.
  That's fine for a demo, but a real product needs an emailed, time-limited
  reset link/token before changing a password.
- **Radius search field:** the original `search.html` had a "Radius" dropdown,
  but there's no geolocation data on donors to make that meaningful, so it
  was left out of the working search (blood group + city still work).
- **Passwords:** hashed with Node's built-in `crypto.scrypt` + a random salt
  per user — nothing is ever stored in plain text.

## Project structure

```
bloodbank/
├── server.js
├── package.json
├── data/
│   └── db.json
├── middleware/
│   └── auth.js
├── routes/
│   ├── auth.js
│   ├── donors.js
│   ├── requests.js
│   └── admin.js
├── utils/
│   └── db.js
└── public/
    ├── index.html
    ├── login.html
    ├── register.html
    ├── forgot-password.html
    ├── search.html
    ├── request.html
    ├── user-dashboard.html
    ├── donor.html
    ├── admin-dashboard.html
    └── js/app.js
```
