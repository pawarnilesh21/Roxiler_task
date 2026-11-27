# Store Ratings

A simple internship challenge project built with React, Tailwind CSS, Express, PostgreSQL (`pg`), JWT, bcrypt and CORS.

## Run locally

Use Node.js 22 or newer. Open two terminals.

### Backend

```sh
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` first. In `backend/.env`, paste your Neon connection string into `DATABASE_URL`. Keep the query parameters Neon provides, including `sslmode=require`. Set `JWT_SECRET` to a long random value. `.env` is ignored by Git; `.env.example` documents the settings.

```sh
npm run setup
npm run dev
```

Setup creates the three tables and the initial admin. It is safe to run again; it does not reset existing data or passwords.

Default admin login (unless changed in `.env` before setup):

- Email: `admin@example.com`
- Password: `Admin@123`

The backend runs on port 5000.

### Frontend

```sh
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards `/api` requests to port 5000. If changing the backend port, also change the proxy in `frontend/vite.config.js`.

## Try the app

1. Log in as admin to see totals, add users, and filter/sort user and store lists.
2. Use **Add user** with role **Store Owner**, then **Add store** and select that owner. Each owner has one store.
3. Log out and sign up as a normal user. Search stores by name/address and submit a rating from 1 to 5. Use **Update** to change it.
4. Log in with the owner's account to see the store average and users who rated it.
5. Use **Change password** to update the current account's password.

Names must have 20–60 characters as specified in the challenge (for example, `Example Store Owner Name`). Addresses are required and limited to 400 characters. Passwords need 8–16 characters, an uppercase letter and a special character.

## Where the code lives

- `backend/app.js`: API routes and SQL queries.
- `backend/middleware.js`: JWT login check and role checks.
- `backend/validation.js`: form validation.
- `backend/schema.sql`: users, stores and ratings tables.
- `backend/setup.js`: database setup and first admin.
- `frontend/src/pages/`: login/signup, admin, stores, owner and password screens.
- `frontend/src/components/`: small shared fields and sortable table.
- `frontend/src/api.js`: fetch requests with the login token.

Lists are filtered and sorted in React to keep the code simple. Passwords are hashed with bcrypt, queries use SQL parameters, and the database allows only one rating per user per store.

## Build the frontend

```sh
cd frontend
npm run build
```
