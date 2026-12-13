# Daymark — Full-Stack To-Do App

A full-stack task manager built with React + Vite, Express, and MongoDB. Tasks support descriptions, priorities, due dates, completion status, searching, and filtering. The backend follows a route/controller/service/model structure and returns JSON errors with appropriate HTTP codes.

## Requirements

- Node.js 18 or newer and npm
- MongoDB running locally, or a MongoDB Atlas connection string

## Run locally

1. Start MongoDB. The default connection is `mongodb://127.0.0.1:27017/todo_app`.
2. In one terminal, install and start the API:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

3. In a second terminal, install and start the React app:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

4. Open the Vite URL printed in the frontend terminal (normally http://localhost:5173). The Vite development server proxies `/api` requests to `http://localhost:5000`.

For MongoDB Atlas, set `MONGODB_URI` in `backend/.env`. Optional variables: `PORT` (default 5000), `CLIENT_URL` (default `http://localhost:5173`). Frontend API base can be overridden with `VITE_API_URL` (normally leave unset; defaults to `/api`). Never commit `.env` credentials.

## API

Base URL: `http://localhost:5000/api`

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | API health check |
| GET | `/tasks?search=term&status=pending&priority=high` | List/search/filter tasks |
| POST | `/tasks` | Create task: `{ "title": "...", "description": "", "priority": "medium", "dueDate": null }` |
| GET | `/tasks/:id` | Get one task |
| PUT/PATCH | `/tasks/:id` | Update task details |
| PATCH | `/tasks/:id/status` | Change completion: `{ "completed": true }` |
| DELETE | `/tasks/:id` | Delete task |

Status accepts `all`, `pending`, or `completed`; priority accepts `low`, `medium`, or `high`. Titles are required (1–120 chars), descriptions are limited to 1000 chars. Mongo/Mongoose validation and malformed IDs produce client errors; missing routes/tasks produce 404 responses.

## Test

From `backend`, run `npm test`. Test files use Node's built-in test runner and Supertest. To manually test with Postman, first check `GET /api/health`, then create a task and use its returned `_id` for read/update/status/delete requests. MongoDB must be available for API integration tests.
