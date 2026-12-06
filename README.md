# COMP 3123 Assignment 2 – Full Stack MERN Employee Manager

**Course:** COMP 3123 | Full Stack Development – I  
**Weight:** 12%  
**Deadline:** Sunday, 06 December 2026 23:59

---

## 1. Project Purpose

Secure full-stack MERN application:

- **Backend:** Node.js + Express + MongoDB (updated Assignment 1) with JWT, ownership, search, profile picture upload, CORS, Helmet, rate limiting, logging, health check.
- **Frontend:** React (Vite) + React Router + Axios – login/signup, protected routes, employee CRUD, search, picture upload.
- **Deployment:** Docker Compose (MongoDB, mongo-express, backend, frontend).

**Database name:** `comp3123_assignment2`  
**Important:** The frontend never connects to MongoDB. All data access goes through the backend API.

---

## 2. Architecture

```
Browser (React :3000)
    │  Axios + JWT Bearer
    ▼
Backend API (Express :5000)
    │  Mongoose
    ▼
MongoDB (comp3123_assignment2)
```

Profile pictures are stored on disk under `backend/uploads/` and served at `/uploads/...`.

---

## 3. Project Structure

```
101553697_comp3123_assignment2_reactjs/
├── docker-compose.yml
├── README.md
├── .gitignore
├── postman_collection.json
├── backend/
│   ├── Dockerfile
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── config/ db.js
│   │   ├── controllers/
│   │   ├── middleware/ (auth, validate, upload, errorHandler)
│   │   ├── models/ User.js, Employee.js
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── utils/ logger.js
│   │   ├── app.js
│   │   └── server.js
│   ├── uploads/
│   └── logs/
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── api/
        ├── components/
        ├── context/
        ├── pages/
        ├── App.jsx
        ├── main.jsx
        └── index.css
```

---

## 4. Installation & Running

### Option A – Docker Compose (recommended)

```bash
git clone <your-repo-url>
cd 101553697_comp3123_assignment2_reactjs

# Optional: create root .env for secrets used by compose
# JWT_SECRET=your_long_secret
# CORS_ORIGIN=http://localhost:3000
# VITE_API_URL=http://localhost:5000

docker compose up --build
```

| Service        | URL                          |
|----------------|------------------------------|
| Frontend       | http://localhost:3000        |
| Backend API    | http://localhost:5000        |
| Health check   | http://localhost:5000/health |
| mongo-express  | http://localhost:8081        |

Stop: `docker compose down`

### Option B – Local (without Docker)

**Backend**

```bash
cd backend
cp .env.example .env
# Edit MONGODB_URI, JWT_SECRET, CORS_ORIGIN=http://localhost:3000
npm install
# Start MongoDB locally or use Atlas
npm start
```

**Frontend**

```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:5000
npm install
npm run dev
```

Open http://localhost:3000

---

## 5. Environment Variables

### Backend (`backend/.env`)

| Variable       | Required | Description |
|----------------|----------|-------------|
| `PORT`         | No       | Default 5000 |
| `NODE_ENV`     | No       | development / production |
| `MONGODB_URI`  | **Yes**  | e.g. `mongodb://127.0.0.1:27017/comp3123_assignment2` or Atlas URI |
| `JWT_SECRET`   | **Yes**  | Long random string |
| `JWT_EXPIRES_IN` | No     | Default `1h` |
| `CORS_ORIGIN`  | **Yes**  | Frontend origin, e.g. `http://localhost:3000` |

### Frontend (`frontend/.env`)

| Variable        | Required | Description |
|-----------------|----------|-------------|
| `VITE_API_URL`  | **Yes**  | Backend base URL, e.g. `http://localhost:5000` |

Never commit real `.env` files.

---

## 6. API Endpoints

Base: `/api/v1`

### User

| Method | Path | Status | Auth |
|--------|------|--------|------|
| POST | `/user/signup` | 201 | No |
| POST | `/user/login` | 200 | No (returns JWT) |

### Employee (all require `Authorization: Bearer <jwt>`)

| Method | Path | Status | Notes |
|--------|------|--------|-------|
| GET | `/emp/employees` | 200 | List own employees |
| GET | `/emp/employees/search?department=&position=` | 200 | Case-insensitive partial match |
| POST | `/emp/employees` | 201 | multipart; field `profile_picture` optional |
| GET | `/emp/employees/:eid` | 200 | Own employee only |
| PUT | `/emp/employees/:eid` | 200 | multipart; optional new picture |
| DELETE | `/emp/employees?eid=xxx` | 204 | Own employee only |

Picture rules: JPEG/PNG/WebP only, max 2 MB, unique safe filenames.

---

## 7. Authentication & Authorization

1. Signup → Login → JWT returned.
2. Frontend stores JWT in `localStorage` and user object.
3. Axios request interceptor adds `Authorization: Bearer <token>`.
4. On 401, token is cleared and user is redirected to `/login`.
5. Employee ownership is enforced **only on the server** (`user: req.user._id` in every query). Client cannot override ownership.

**Security trade-off of localStorage:** vulnerable to XSS. Prefer httpOnly cookies in production apps; this assignment uses localStorage as specified.

---

## 8. Frontend Routes

| Route | Access | Screen |
|-------|--------|--------|
| `/login` | Public | Login |
| `/signup` | Public | Signup |
| `/employees` | Auth | List + search |
| `/employees/add` | Auth | Add form + picture |
| `/employees/:id` | Auth | Details |
| `/employees/:id/edit` | Auth | Edit form + picture |
| `*` | — | 404 |

Protected routes redirect unauthenticated users to `/login`. Authenticated users visiting login/signup are sent to `/employees`.

---

## 9. Security Features

- bcrypt password hashing (never returned in responses)
- JWT with expiry
- Helmet (+ cross-origin resource policy so images load)
- Rate limiting on signup/login (10 / 15 min) and general traffic
- express-validator on all inputs
- CORS limited to `CORS_ORIGIN` (no wildcard)
- Multer: type + size limits, random filenames, no path traversal
- Server-side ownership checks
- Logging without passwords/tokens/secrets
- `GET /health` for health checks

---

## 10. Logging

- Files: `backend/logs/app.log`, `backend/logs/error.log`
- Console in development
- Logged: requests, auth events, validation/authorization failures, errors
- **Not logged:** passwords, JWT secrets, full tokens

---

## 11. Sample Test Credentials

| Username | Email | Password |
|----------|-------|----------|
| alice | alice@example.com | Password1 |
| bob | bob@example.com | Password1 |

---

## 12. Testing

1. Import `postman_collection.json` and set `baseUrl` to `http://localhost:5000`.
2. Run signup/login, employee CRUD, search, upload (form-data), rate limit, ownership tests.
3. Test the React UI with two users as required.

---

## 13. Known Limitations

- Profile pictures are stored on the local filesystem (or Docker volume). For multi-instance cloud deploys, use object storage (e.g. Cloudinary/S3).
- JWT in localStorage (assignment requirement); production systems often prefer httpOnly cookies.
