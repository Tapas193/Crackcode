<div align="center">

# CRACKCODE

**Company-Wise DSA Interview Preparation Platform**

[![React](https://img.shields.io/badge/React-18-2563EB?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-142B52?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-16A34A?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma-1E3A66?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-0EA5E9?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

*Practice real coding interview questions organized by target company, interview recency, problem frequency, and personalized preparation roadmaps.*

</div>

---

## Table of Contents

- [Overview](#overview)
- [Core Capabilities](#core-capabilities)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [API Reference](#api-reference)
- [Automated Testing](#automated-testing)
- [Dataset Attribution](#dataset-attribution)

---

## Overview

**CRACKCODE** transforms scattered company-wise coding spreadsheets into an interactive, full-stack interview preparation SaaS workspace. Instead of solving random problems without context, engineers can target specific companies, filter by how recently a problem was asked, follow deterministic multi-week roadmaps with built-in revision checkpoints, and track progress globally across every company catalog.

---

## Core Capabilities

| Capability | Description |
| :--- | :--- |
| **659 Tech Companies** | Indexed directory covering FAANG, Tier-1 Product, Finance & Quant, Indian Unicorns, and Enterprise IT Services with category filters and sorting. |
| **3,399 Canonical Problems** | Deduplicated problem index across **39,904** company-question occurrences with difficulty breakdowns (`Easy`, `Medium`, `Hard`) and acceptance rates. |
| **5 Interview Recency Windows** | Filter any company's questions by **Last 30 Days**, **Last 3 Months**, **Last 6 Months**, **Last 1 Year**, or **All Questions**. |
| **Global Cross-Company Sync** | Solving a question once updates your completion status across every company that asks that problem, while preserving per-company frequency metrics. |
| **Algorithmic Preparation Planner** | Generates **30-Day Sprint**, **3-Month Mastery**, and **6-Month Comprehensive** schedules with weekly revision checkpoints, mock interview days, and overdue-task rescheduling. |
| **Verified Codeforces Mappings** | Pairs authentic LeetCode links with verified Codeforces equivalents and a validated community suggestion workflow. |
| **Bookmarks, Notes & Analytics** | Save problems for review, record personal notes, flag items for revision, and track streaks and solving velocity with Recharts. |
| **Role-Based Access & Sync Audit** | Cookie-backed JWT authentication with standard user and admin sync management endpoints, plus rate-limited incremental GitHub CSV ingestion. |

---

## Architecture

```mermaid
flowchart LR
    Client["React 18 + Vite + Tailwind CSS\n(Zustand, React Router, Recharts)"]
    API["Express.js REST API\n(TypeScript, Zod, JWT Cookies)"]
    Cache["NodeCache\n(In-Memory Query Cache)"]
    DB[("PostgreSQL + Prisma ORM\n659 Companies · 3,399 Questions")]
    Source["GitHub CSV Dataset / Local Clone\n(Incremental Ingestion Service)"]

    Client <-->|"/api proxy (HTTP + Cookies)"| API
    API <--> Cache
    API <--> DB
    Source -->|"PapaParse + Deduplication"| API
```

---

## Project Structure

```text
CRACKCODE/
├── client/                         # React + Vite + TypeScript frontend
│   ├── src/
│   │   ├── api/                    # Axios HTTP client
│   │   ├── components/
│   │   │   ├── layout/             # AppLayout, Fixed Navy Sidebar, Header
│   │   │   └── ui/                 # Reusable Button, Badges, Modals, Skeletons, EmptyState
│   │   ├── pages/                  # Auth, Dashboard, Companies, Questions, Planner, Progress, Bookmarks, Settings
│   │   ├── stores/                 # Zustand state (authStore, progressStore)
│   │   └── types/                  # Shared TypeScript interfaces
│   └── tailwind.config.js
├── server/                         # Node.js + Express + Prisma backend
│   ├── prisma/
│   │   ├── schema.prisma           # PostgreSQL relational models & indexes
│   │   └── seed.ts                 # Idempotent database & CSV seeding entry
│   ├── src/
│   │   ├── config/                 # Environment configuration loader
│   │   ├── controllers/            # Auth, Companies, Questions, Progress, Bookmarks, Planner, Codeforces, Admin
│   │   ├── middleware/             # JWT authentication & admin authorization
│   │   ├── routes/                 # Modular Express routers
│   │   ├── services/               # IngestionService, PlannerService, CacheService
│   │   ├── tests/                  # Automated integration & regression suite
│   │   └── utils/                  # Company normalization & categorization helpers
│   └── .env.example                # Safe environment template
└── package.json                    # Monorepo workspace scripts
```

---

## Getting Started

### 1. Prerequisites

- **Node.js** `v20+`
- **PostgreSQL** `v15+`

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create your local `server/.env` from the provided template (never commit `.env` files):

```bash
cp server/.env.example server/.env
```

Update `server/.env` with your local PostgreSQL connection string and secure random secrets.

### 4. Prepare Dataset & Database

Clone the company-wise dataset locally for fast initial seeding, push the Prisma schema, and run the seed script:

```bash
git clone https://github.com/snehasishroy/leetcode-companywise-interview-questions.git leetcode-dataset

cd server
npm run prisma:push
npm run seed
```

### 5. Run Development Servers

From the repository root:

```bash
npm run dev
```

- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:5001` (health check at `/api/health`)

---

## Environment Configuration

| Variable | Description | Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection URI | `postgresql://user:password@localhost:5432/crackcode_db` |
| `PORT` | Express API listening port | `5001` |
| `JWT_SECRET` | Signing secret for JWT session cookies | `replace_with_a_strong_random_jwt_secret` |
| `ADMIN_SECRET_KEY` | Header secret for administrative sync routes | `replace_with_a_strong_random_admin_key` |
| `FRONTEND_URL` | Allowed CORS origin for frontend client | `http://localhost:5173` |
| `NODE_ENV` | Runtime mode (`development` or `production`) | `development` |
| `DATASET_LOCAL_PATH` | Path to local CSV dataset directory | `../leetcode-dataset` |

---

## API Reference

| Domain | Endpoints | Description |
| :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Account registration, HTTP-only JWT cookie sessions, current profile |
| **Companies** | `GET /api/companies`, `GET /api/companies/:slug`, `GET /api/companies/:slug/questions` | Paginated search, category filtering, 5-horizon recency question queries |
| **Questions** | `GET /api/questions`, `GET /api/questions/:slug` | Global paginated question explorer with difficulty, status & search filters |
| **Progress** | `GET /api/progress`, `POST /api/progress`, `PATCH /api/progress/:questionId` | Cross-company global solving status, streaks, notes, and revision flags |
| **Bookmarks** | `GET /api/bookmarks`, `POST /api/bookmarks`, `DELETE /api/bookmarks/:questionId` | Manage bookmarked interview questions |
| **Planner** | `GET /api/plans`, `POST /api/plans`, `GET /api/plans/:id`, `PATCH /api/plans/:id/tasks/:taskId`, `POST /api/plans/:id/reschedule-overdue` | Generate curriculums, track daily tasks, reschedule overdue items |
| **Codeforces** | `POST /api/codeforces/suggest`, `PATCH /api/codeforces/:id/verify` | Submit and verify Codeforces problemset equivalents |
| **Admin** | `POST /api/admin/sync-companies`, `GET /api/admin/sync-status`, `GET /api/admin/sync-logs` | Trigger incremental CSV ingestion and inspect audit history |

---

## Automated Testing

Run the backend test suite verifying dataset ingestion, global cross-company progress sync, algorithmic roadmap scheduling, and Codeforces URL verification:

```bash
cd server
npm run test
```

Build verification for client TypeScript and Vite production bundle:

```bash
cd client
npx tsc --noEmit && npm run build
```

---

## Dataset Attribution

Company-wise coding question datasets and recency snapshots are sourced from [snehasishroy/leetcode-companywise-interview-questions](https://github.com/snehasishroy/leetcode-companywise-interview-questions).

<div align="center">

Built for structured, data-driven technical interview preparation.

</div>
