# MindMatrix LMS — Internship Project

## Overview

During my internship at **MindMatrix**, I worked on a full-stack Learning Management System (LMS) built with **Strapi (backend)** and **React + Vite (frontend)**. The platform empowers students with AI-powered learning, mentorship, and career pathways.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, TailwindCSS |
| Backend | Strapi v5 (Headless CMS) |
| Database | PostgreSQL 16 |
| DevOps | Docker, Docker Compose |
| Auth | JWT, Google OAuth |
| State | Zustand, React Query |

---

## Project Architecture

```
mindmatrix-lovable-build/     ← Frontend (React + Vite)
└── src/
    ├── components/
    │   └── auth/login/       ← Login & Auth UI
    ├── DataLayer/Services/   ← API service layer
    └── utils/                ← Validation utilities

Strapi-api/                   ← Backend (Strapi + PostgreSQL)
├── src/
│   ├── api/                  ← Content types & controllers
│   └── plugins/              ← Custom plugins
├── config/                   ← Server & DB config
└── docker-compose.yml        ← Docker setup
```

---

## What I Worked On

### 1. Local Environment Setup
- Set up full-stack development environment using **Docker Compose**
- Configured `.env` files for both frontend and backend
- Ran Strapi backend at `localhost:1337` and React frontend at `localhost:8080`

### 2. Bug Fix — Login Validation (DEV-15)
**Problem:** Frontend was making API requests to backend even when login form fields were empty.

**Root Cause:** The password validation error message was rendering below the email field instead of the password field, causing UI confusion.

**Fix:** Moved the error display block to render below the correct field (password), and added separate `emailError` and `passwordError` states for cleaner validation.

**Files Changed:**
- `src/components/auth/login/LoginForm.tsx`

### 3. Strapi CMS & RBAC
- Studied Strapi's Content Type Builder, Content Manager, and Media Library
- Understood REST API auto-generation from content types
- Learned Role-Based Access Control (RBAC):
  - **Public role** — unauthenticated access (browse programs, login, register)
  - **Authenticated role** — post-login access (enroll, view profile, track progress)

### 4. Git Workflow
- Followed company's **Plane + Git** workflow
- Created feature branches: `dev_PLANE-XX_short-description`
- Raised Pull Requests to staging branch first, then main
- Resolved merge conflicts in `.strapi-updater.json`

---

## Key Learnings

- How **Headless CMS** works vs traditional CMS
- **Strapi** architecture — content types, APIs, roles & permissions
- **Docker** for consistent local development environments
- **JWT authentication** flow in a full-stack app
- Professional **Git workflow** — branching, PRs, staging → production
- **RBAC** — controlling API access based on user roles

---

## Running Locally

### Prerequisites
- Docker Desktop
- Node.js v18+
- npm

### Backend (Strapi)
```bash
cd Strapi-api
cp .env.example .env
# Fill in secrets in .env
docker compose up
# Strapi runs at http://localhost:1337/admin
```

### Frontend (React)
```bash
cd mindmatrix-lovable-build
cp .env.example .env
npm install
npm run dev
# App runs at http://localhost:8080
```

---

## Internship Details

| | |
|---|---|
| **Company** | MindMatrix |
| **Role** | Frontend Developer Intern |
| **Duration** | June 2026 |
| **Tech Lead** | Vimal |
