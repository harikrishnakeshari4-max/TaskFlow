# TaskFlow – Smart Task Management System

A MERN-stack task manager built for the Frigga Cloud Software Developer Intern technical assessment.

## Features
- User registration, login, profile update, and password change with JWT authentication
- Password hashing with bcryptjs
- Create, read, update, and delete personal tasks
- Task status (`pending`, `in-progress`, `completed`), priority (`low`, `medium`, `high`), category (`general`, `work`, `personal`, `study`, `other`), and due dates
- Search by title/description, filter by status/priority/category/overdue, sort, and paginate
- Dashboard statistics, priority breakdown, due-soon count, and overdue task tracking
- Responsive Bootstrap 5 interface
- Server-side validation, centralized error handling, and protected APIs

## Technology
React + Vite, Bootstrap 5, Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Axios, Jest, and Supertest.

## Architecture
- `server/src/config`: MongoDB connection helper
- `server/src/models`: Mongoose schemas (`User`, `Task`)
- `server/src/controllers`: HTTP request handlers (`authController`, `taskController`)
- `server/src/routes`: API route definitions (`authRoutes`, `taskRoutes`)
- `server/src/middleware`: JWT authentication, validation, and error handling
- `client/src`: React pages, Bootstrap components, API client, and styles

## Prerequisites
- Node.js 20 LTS or later
- npm
- MongoDB local installation or MongoDB Atlas account
- Git
- VS Code and the Code0 extension required by the assessment

## Setup

### 1. Backend
Open a terminal in `server`:

```bash
npm install
```

In Windows PowerShell, copy the example file with `Copy-Item .env.example .env` (or copy it manually). Then set your values:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start MongoDB locally before starting the server, or use your MongoDB Atlas connection string.

```bash
npm run dev
```

API health check: `http://localhost:5000/api/health`

### 2. Frontend
Open another terminal in `client`:

```bash
npm install
```

In Windows PowerShell, run `Copy-Item .env.example .env` (or copy it manually):

```env
VITE_API_URL=http://localhost:5000/api
```

Run:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Main API endpoints

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/api/health` | Health check | No |
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/me` | Current user | Yes |
| PATCH | `/api/auth/profile` | Update user name | Yes |
| PATCH | `/api/auth/password` | Change password | Yes |
| GET | `/api/tasks` | List/search/filter/sort/paginate own tasks | Yes |
| POST | `/api/tasks` | Create task | Yes |
| GET | `/api/tasks/:id` | Get one own task | Yes |
| PATCH | `/api/tasks/:id` | Update own task | Yes |
| DELETE | `/api/tasks/:id` | Delete own task | Yes |
| GET | `/api/tasks/stats/summary` | Dashboard statistics | Yes |

### Example task body
```json
{
  "title": "Prepare assessment demo",
  "description": "Test the main task workflows",
  "status": "in-progress",
  "priority": "high",
  "category": "work",
  "dueDate": "2026-12-20"
}
```

## Testing

From `server`:

```bash
npm test
```

The automated API tests use an isolated test database. Set `MONGODB_TEST_URI` in `server/.env` if you want to use a dedicated MongoDB test database. Do not point it at production data.

Manual workflow checklist:
1. Register a new account.
2. Log in and confirm the dashboard loads.
3. Create a task with a title, priority and due date.
4. Edit its title/status/priority.
5. Search for the task and filter by status.
6. Mark it completed.
7. Delete it and confirm it disappears.
8. Log out and verify protected pages require login.
9. Register a second account and verify it cannot access the first account's tasks.

## Screenshots

### Dashboard Overview
![TaskFlow Dashboard](screenshots/dashboard.png)

### Task Management
![TaskFlow My Tasks](screenshots/tasks.png)

### Account Settings
![TaskFlow Settings](screenshots/settings.png)

## AI development experience (Code0)
I used the **Code0** VS Code extension (`frigga.code0`) during development and final review to trace request flows, audit authentication and per-user data isolation, inspect React state management, review automated API test coverage, and cross-check documentation against package scripts and routes. After each Code0 response, I verified its findings directly against the source files, Jest API tests, production build, and live browser workflows.

| Activity | What I asked Code0 to help with | What I independently verified | Final outcome |
|---|---|---|---|
| 1. Project structure | Trace the full request flow across `server/src/app.js`, `server/src/routes/taskRoutes.js`, and `client/src/api/client.js` from React through Express and Mongoose to MongoDB | Checked imports and middleware order in `client.js`, `app.js`, `taskRoutes.js`, `taskController.js`, and `Task.js` | Confirmed the end-to-end flow: React/Axios Bearer token → Express `protect` → `express-validator` → `taskController` → Mongoose `Task` model → MongoDB |
| 2. API implementation | Audit `server/src/middleware/auth.js`, `server/src/middleware/validate.js`, and `server/src/controllers/taskController.js` for validation gaps and cross-user task access | Inspected JWT verification in `protect`, route rules in `taskRoutes.js`, and `user: req.user._id` filters across all CRUD handlers; verified with `api.test.js` | Confirmed all task queries scope by `user: req.user._id` and cross-user task requests return `404` without exposing data |
| 3. React components | Review `client/src/pages/TasksPage.jsx` and `client/src/components/TaskForm.jsx` for task creation, editing, filtering, error handling, and state issues | Tested task create, inline status update, filtering, and delete flows in the browser at `http://localhost:5173/tasks` and ran `npm run build` | Verified CRUD and debounced filtering work cleanly; noted future UX improvements such as auto-clearing feedback banners and inline validation messages |
| 4. Debugging / testing | Review `server/tests/api.test.js` and `server/jest.config.js` to summarize test coverage, `MongoMemoryServer` usage, and suggest an additional test case | Ran `npm test` in `server` (`6/6` tests passing) and checked `MongoMemoryServer` lifecycle hooks (`beforeAll`, `beforeEach`, `afterAll`) | Confirmed isolated offline test execution via `MongoMemoryServer` and identified adding a `400` validation-error test for invalid task payloads as the next test addition |
| 5. Documentation / refactoring | Cross-check `README.md`, `server/package.json`, and `client/package.json` for matching scripts, endpoints, and setup instructions, plus a maintainability suggestion | Compared `package.json` scripts, `.env.example` keys, and route definitions in `authRoutes.js` and `taskRoutes.js` against `README.md` | Confirmed scripts, `.env.example` variables, and endpoints match; noted `api.test.js` uses `MongoMemoryServer` and recorded an `env:check` script suggestion for future setup validation |

## Known limitations
- JWT is stored in browser local storage in this assessment version. For production, consider secure, HttpOnly cookies and refresh-token rotation.
- No email verification or password-reset workflow.
- No team collaboration or task assignment; tasks belong to the authenticated user.
- No file attachments or push notifications.
- Automated tests cover core API behavior; browser-based end-to-end tests should be added for a larger production release.

## Security notes
- Never commit `.env` files or real secrets.
- Use a unique, long `JWT_SECRET`.
- Keep dependencies updated.
- Use HTTPS and secure cookie-based authentication for production deployment.
