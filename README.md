# CRACKCODE — Company-Wise DSA Interview Preparation Platform

CRACKCODE is a full-stack, data-driven company-wise Data Structures & Algorithms (DSA) interview preparation SaaS platform. Software engineers and students can select target companies and prepare systematically using real interview frequencies, multi-horizon recency filters, personalized roadmaps, and verified cross-platform Codeforces problem links.

---

## 🌟 Key Features

- **659 Top Tech Companies**: Comprehensive catalog covering FAANG, Tier-1 Product Companies, Finance/Quant, Indian Unicorns, and Enterprise IT Services.
- **3,399 Canonical LeetCode Questions & 39,904 Occurrences**: Deduplicated canonical question catalog with company-specific frequencies and time-period tracking.
- **5 Time-Horizon Recency Filters**:
  1. *Last 30 Days* (`thirty-days`)
  2. *Last 3 Months* (`three-months`)
  3. *Last 6 Months* (`six-months`)
  4. *Last 1 Year* (`more-than-six-months`)
  5. *All Questions* (`all`)
- **Global Cross-Company Progress Tracking**: Mark a question solved once and it automatically reflects across all companies while preserving each company's unique frequency and recency.
- **Algorithmic Preparation Planner**: Generates personalized 30-Day (Sprint), 3-Month (Mastery), or 6-Month (Comprehensive) day-by-day curriculums with configurable daily targets, weekly revision checkpoints, mock interview simulations, and overdue-task rescheduling.
- **Verified Codeforces Integration**: Direct LeetCode links paired with verified Codeforces equivalents and community submission workflows with strict URL validation.
- **Clean White & Deep Navy SaaS Interface**: Responsive workspace with collapsible `#142B52` navigation sidebar, Recharts analytics, bookmarks, personal problem notes, and skeleton loaders.

---

## 🏗️ Tech Stack

```
CRACKCODE
├── client/   # Vite + React 18 + TypeScript + Tailwind CSS + Zustand + Recharts
└── server/   # Node.js + Express.js + TypeScript + Prisma ORM + PostgreSQL + JWT
```

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Zustand, React Router v6, Recharts.
- **Backend**: Express.js, TypeScript, Prisma ORM, PostgreSQL, JWT in HTTP-only cookies, bcryptjs, Zod, NodeCache, PapaParse.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** v20+
- **PostgreSQL** (v15+)

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Copy the example environment file and fill in your local PostgreSQL credentials and strong random secrets (never commit `.env` to git):
```bash
cp server/.env.example server/.env
```

Example `server/.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/crackcode_db"
PORT=5001
JWT_SECRET="replace_with_a_strong_random_jwt_secret"
ADMIN_SECRET_KEY="replace_with_a_strong_random_admin_key"
FRONTEND_URL="http://localhost:5173"
NODE_ENV="development"
DATASET_LOCAL_PATH="../leetcode-dataset"
```

### 4. Dataset Setup & Database Seeding
Clone the company-wise dataset (optional if syncing directly via GitHub API) and initialize PostgreSQL:
```bash
# Optional local CSV dataset clone for fast offline seeding
git clone https://github.com/snehasishroy/leetcode-companywise-interview-questions.git leetcode-dataset

# Push Prisma schema and seed PostgreSQL
cd server
npm run prisma:push
npm run seed
```

### 5. Running the Application
```bash
# From workspace root (starts both backend on :5001 and frontend on :5173)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧪 Automated Testing

Run the automated backend test suite:
```bash
cd server
npm run test
```

---

## 📡 API Endpoints Overview

- **Auth (`/api/auth`)**: `POST /register`, `POST /login`, `POST /logout`, `GET /me`
- **Companies (`/api/companies`)**: `GET /`, `GET /:slug`, `GET /:slug/questions`
- **Questions (`/api/questions`)**: `GET /`, `GET /:slug`
- **Progress & Bookmarks (`/api/progress`, `/api/bookmarks`)**: `GET /`, `POST /`, `PATCH /:questionId`, `DELETE /:questionId`
- **Preparation Planner (`/api/plans`)**: `GET /`, `POST /`, `GET /:id`, `PATCH /:id/tasks/:taskId`, `POST /:id/reschedule-overdue`
- **Codeforces (`/api/codeforces`)**: `POST /suggest`, `PATCH /:id/verify`
- **Admin Sync (`/api/admin`)**: `POST /sync-companies`, `GET /sync-status`, `GET /sync-logs`

---

## 📄 Dataset Attribution

Company-wise question frequencies and time horizons are sourced from [snehasishroy/leetcode-companywise-interview-questions](https://github.com/snehasishroy/leetcode-companywise-interview-questions).
