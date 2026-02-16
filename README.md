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