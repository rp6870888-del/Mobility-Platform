# Local Installation Guide - RoadMate Super Admin

This guide covers running the RoadMate Super Admin panel locally on development machines.

---

## 🛠️ Prerequisites
* **Node.js**: v18.x or v20.x
* **NPM**: v9.x or higher
* **Database**: PostgreSQL / Supabase connection credentials
* **Environment variables**:
  * Copy `roadmate/server/.env.example` to `.env` and configure:
    * `DATABASE_URL`: PostgreSQL connection string.

---

## 📦 Step-by-step Local Setup

### 1. Database migrations & seedings
Inside `roadmate/server/`:
```bash
# Install node packages
npm install

# Run database setup migrations
npx prisma db push

# Run seed scripts
node prisma/seedVendors.js
```

### 2. Startup Backend server
Inside `roadmate/server/`:
```bash
npm run dev
# Starts on http://localhost:5000
```

### 3. Startup Frontend admin-web portal
Inside `roadmate/apps/admin-web/`:
```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev
# Open http://localhost:8083
```

---

## 🔑 Default Administrator Login credentials
* **Email**: `priya@mobility.in`
* **Password**: `admin123`
* **Alternate Seed Account**: `admin@roadmate.com` / `Admin@123`
