<div align="center">

# CRACKCODE

**Company-Wise DSA Interview Preparation Platform**

[![React](https://img.shields.io/badge/React-18-2563EB?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-142B52?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-16A34A?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma-1E3A66?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-0EA5E9?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

*Prepare smarter for technical interviews with real company-specific coding questions, recency trends, personalized roadmaps, and global progress tracking.*

</div>

---

## About CRACKCODE

**CRACKCODE** is a full-stack Data Structures & Algorithms (DSA) interview preparation platform designed to replace guesswork with structured, company-focused practice.

Instead of solving random coding problems without direction, engineers and students can select their dream companies, focus on the most frequently asked problems in recent interview cycles, build realistic daily preparation plans, and monitor their readiness in one clean workspace.

### Key Highlights

- **659 Tech Companies Indexed**: Covers FAANG, Tier-1 product companies, quant & fintech firms, Indian unicorns, and enterprise technology companies.
- **3,399 Canonical Coding Problems**: Deduplicated across **39,904** company-problem records with difficulty labels (`Easy`, `Medium`, `Hard`) and acceptance percentages.
- **5 Interview Recency Horizons**: Filter questions asked in the **Last 30 Days**, **Last 3 Months**, **Last 6 Months**, **Last 1 Year**, or **All Questions**.
- **Global Cross-Company Progress Sync**: Solve a problem once and it automatically reflects across every company that asks it, while preserving each company's independent frequency and recency data.
- **Algorithmic Preparation Planner**: Generates structured **30-Day Sprint**, **3-Month Mastery**, and **6-Month Comprehensive** roadmaps featuring balanced difficulty progression, weekly revision checkpoints, mock interview days, and overdue-task rescheduling.
- **Verified Codeforces Equivalents**: Displays verified Codeforces problem links alongside original LeetCode problems, without fabricating unverified mappings.
- **Bookmarks, Personal Notes & Analytics**: Save challenging problems, keep personal solution insights, flag problems for revision, and track daily streaks and weekly solving velocity.

---

## How CRACKCODE Is Built

CRACKCODE is engineered as a modern client–server web application focused on reliability, clean design, and fast query performance.

### High-Level Architecture

```mermaid
flowchart LR
    UI["Frontend Web App\n(React · TypeScript · Tailwind CSS)"]
    State["Client State & Charts\n(Zustand · Recharts · React Router)"]
    Core["Application Backend\n(Node.js · Express · TypeScript)"]
    Cache["In-Memory Cache\n(NodeCache)"]
    DB[("PostgreSQL Database\n(Prisma ORM)")]
    Ingestion["Data Ingestion Engine\n(CSV Parser & Deduplicator)"]

    UI <--> State
    State <--> Core
    Core <--> Cache
    Core <--> DB
    Ingestion -->|"Incremental Sync & Deduplication"| DB
```

### Engineering Design & Tech Stack

1. **Frontend Design & Experience**
   - Built with **React 18**, **TypeScript**, **Vite**, and **Tailwind CSS** using a crisp White & Deep Navy Blue (`#142B52` & `#2563EB`) SaaS design system.
   - Managed client state cleanly with **Zustand** and multi-page navigation with **React Router**.
   - Interactive progress analytics powered by **Recharts** and iconography by **Lucide React**.
   - Designed with skeleton loading states, responsive mobile drawer navigation, and clear empty/error states.

2. **Backend & Data Modeling**
   - Powered by **Node.js**, **Express.js**, and **TypeScript** with strict schema validation using **Zod**.
   - **PostgreSQL** managed via **Prisma ORM** separates canonical questions, company profiles, and time-period frequency records so cross-company progress stays consistent with zero duplication.
   - Frequently accessed company and question queries are accelerated with server-side pagination, database indexes, and **NodeCache**.

3. **Data Ingestion Pipeline**
   - Company-wise CSV files are parsed using **PapaParse**, normalized across naming variations, and deduplicated against canonical problem IDs.
   - Supports incremental updates, rate-limit handling, and sync history tracking.

4. **Preparation Roadmap Algorithm**
   - Builds deterministic multi-week schedules tailored to target company, preparation window (`30 Days`, `3 Months`, `6 Months`), daily study hours, and skill level.
   - Automatically schedules **Weekly Revision** days (every 7th day), **Mock Interview** sessions, and reschedules missed tasks forward without assigning duplicate problems.

5. **Security**
   - Passwords hashed with **bcryptjs** and authenticated using **JWT** stored in **HTTP-only cookies**, with role-based access control separating standard members from administrative maintenance actions.

---

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables** using the provided environment template with your local PostgreSQL connection and secrets.
3. **Initialize the database and seed the dataset**:
   ```bash
   cd server
   npm run prisma:push
   npm run seed
   ```
4. **Start the development servers**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## Dataset Attribution

Company-wise interview question frequencies and recency snapshots are sourced from [snehasishroy/leetcode-companywise-interview-questions](https://github.com/snehasishroy/leetcode-companywise-interview-questions).
