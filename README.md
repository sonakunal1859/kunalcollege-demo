# kunalcollege-demo

Kunal College website — React (Vite) frontend connected to a Node.js/Express backend with a SQLite database.

## Features
- Home, Courses, Admission form, Contact form
- Admin panel (login): view/approve/reject admissions, read contact messages, add/delete courses
- REST API under `/api`, data stored in `backend/college.db` (created automatically with sample courses)

## Requirements
- Node.js 18+ and npm

## Run (development)
```bash
git clone https://github.com/sonakunal1859/kunalcollege-demo.git
cd kunalcollege-demo
npm run install:all
cp backend/.env.example backend/.env
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Admin login: `admin` / `admin123` (change in `backend/.env`)

The Vite dev server proxies `/api` requests to the backend.

## Run (production)
```bash
npm run build
npm start
```
Open http://localhost:5000 — the backend serves the built frontend.

## Tests
```bash
npm test --prefix backend
```

## API
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | /api/courses | – | List courses |
| POST | /api/admissions | – | Submit admission form |
| POST | /api/contact | – | Send contact message |
| POST | /api/auth/login | – | Admin login, returns JWT |
| GET | /api/admin/admissions | JWT | List admissions |
| PATCH | /api/admin/admissions/:id | JWT | Update status (pending/approved/rejected) |
| GET | /api/admin/messages | JWT | List contact messages |
| POST | /api/admin/courses | JWT | Add course |
| DELETE | /api/admin/courses/:id | JWT | Delete course |
