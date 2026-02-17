# Full-Stack Todo Application

A modern, full-stack to-do list application built with **Node.js/Express** (Backend) and **Angular 21** (Frontend).

## Tech Stack
- **Backend**: Node.js, Express, SQLite (`better-sqlite3`), JWT, Refresh Tokens.
- **Frontend**: Angular 21, Signals, RxJS, Custom Vanilla CSS.
- **Database**: SQLite (Zero configuration required).

## Features
- User Authentication (Register/Login) with JWT and Refresh Tokens.
- CRUD operations for managing tasks.
- Display task creation dates.
- Pagination, Filtering (All/Pending/Completed), and Sorting (Newest/Oldest/Title).
- Rate limiting and secure password hashing.
- Auto-seeded default admin account for easy testing.

## Getting Started

### Prerequisites
- Node.js (v18 or later recommended)
- npm (comes with Node.js)

### Environment Setup
1. Configure credentials and secrets in the `backend/.env` file:
   ```env
   PORT=3000
   JWT_SECRET=super-secret-key
   JWT_REFRESH_SECRET=super-secret-refresh-key
   DB_PATH=./src/db/database.sqlite

   # Seeding and Testing Credentials
   SEED_ADMIN_USERNAME=admin
   SEED_ADMIN_EMAIL=admin@example.com
   SEED_ADMIN_PASSWORD=password123
   ```

### Installation & Execution

#### 1. Start the Backend API
```bash
cd backend
npm install
node src/index.js
```
The server will start on `http://localhost:3000`. It will automatically initialize the SQLite database and seed the default account defined in your `.env`.

#### 2. Start the Frontend Application
```bash
cd frontend
npm install
npm start
```
The application will be available at `http://localhost:4200`.

## API Documentation

All API requests should be made to `http://localhost:3000/api`.

### Authentication Endpoints

#### - `POST /register`
Creates a new user account.
- **Body**: `{ "username": "string", "email": "string", "password": "min 6 chars" }`
- **Response**: `{ "accessToken": "...", "refreshToken": "...", "user": { "id": 1, "username": "...", "email": "..." } }`

#### - `POST /login`
Authenticates a user and returns tokens.
- **Body**: `{ "email": "string", "password": "..." }`
- **Response**: Same as `/register`.

#### - `POST /refresh`
Generates a new set of tokens using a valid refresh token.
- **Body**: `{ "refreshToken": "..." }`
- **Response**: `{ "accessToken": "...", "refreshToken": "..." }`

### Todo Endpoints
*Requires Header: `Authorization: Bearer <accessToken>`*

#### - `GET /todos`
Fetches a paginated list of todos for the authenticated user.
- **Query Params**:
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 10)
  - `status`: Filter by `pending` or `completed` (optional)
  - `sortBy`: Sort by `created_at` or `title` (default: `created_at`)
  - `order`: Sort order `ASC` or `DESC` (default: `DESC`)
- **Response**: `{ "todos": [...], "pagination": { "total": 12, "page": 1, "limit": 10, "totalPages": 2 } }`

#### - `POST /todos`
Creates a new todo item.
- **Body**: `{ "title": "string", "description": "string" }`
- **Response**: Returns the created todo object.

#### - `PUT /todos/:id`
Updates an existing todo item.
- **Body**: `{ "title": "string", "description": "string", "completed": boolean }`
- **Response**: Returns the updated todo object.

#### - `DELETE /todos/:id`
Deletes a todo item.
- **Response**: 204 No Content.

## Testing

### Default Credentials
Use the credentials defined as `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in your `backend/.env`. By default:
- **Email**: `admin@example.com`
- **Password**: `password123`

### API Testing (Manual)
You can run the provided test script which automatically sources credentials from your `.env`:
```bash
# In the root project folder
chmod +x test_api.sh
./test_api.sh
```

## Project Structure
- `backend/`: Express API source code and SQLite database.
- `frontend/`: Angular application source code and assets.
- `test_api.sh`: Bash script for testing the backend API.