# Clean Full-Stack Boilerplate Setup

A minimal full-stack project boilerplate built using **React (Next.js App Router)**, **Node.js (Express)**, **PostgreSQL**, and **Tailwind CSS**.

The project is structured cleanly with separate client and server subdirectories:
* `/frontend`: Next.js frontend with Tailwind CSS styling and simple status checking.
* `/backend`: Node.js Express server communicating with PostgreSQL.

---

## 🛠️ Tech Stack
* **Frontend**: React (Next.js v15+ App Router), Tailwind CSS (v4), Lucide React (Icons)
* **Backend**: Node.js, Express.js (ES Modules), CORS
* **Database**: PostgreSQL (using `pg` pool)

---

## 🚀 Getting Started

### 1. Database Setup (PostgreSQL)

Ensure you have a running PostgreSQL server locally or hosted. You do not need to create any custom tables as the connection is verified using a native `SELECT NOW()` query.

### 2. Backend Configuration & Setup

1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install node dependencies:
   ```bash
   npm install
   ```
3. Adjust the PostgreSQL credentials in `backend/.env` if your username/password differs from the defaults:
   ```env
   PGUSER=postgres
   PGHOST=localhost
   PGDATABASE=your_database_name
   PGPASSWORD=your_password
   PGPORT=5432
   ```
4. Start the Express development server (runs on port `5000` with hot reloading):
   ```bash
   npm run dev
   ```

---

### 3. Frontend Configuration & Setup

1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Check `frontend/.env.local` to verify it points to your backend URL:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```
4. Start the Next.js development server (runs on port `3000`):
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to [http://localhost:3000](http://localhost:3000) to view your new status sandbox!
