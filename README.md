# Axis Pathology Lab Management Suite

A modern enterprise-grade pathology laboratory management dashboard built with React, TypeScript, TailwindCSS, Framer Motion, Recharts, Express, Prisma, and PostgreSQL.

## Features
- Apple-inspired glassmorphism UI
- Responsive SaaS dashboard
- Patient management and lab workflow concept
- Analytics and AI assistant widgets
- React + TypeScript frontend
- Express backend with JWT auth and Prisma schema
- PostgreSQL-ready data model

## Quick Start

### For Development

**Option 1: Run Frontend + Backend Together (Recommended)**
```bash
npm install              # Install all dependencies for both frontend and backend
npm run dev              # Starts frontend on http://localhost:5173
npm run dev:server       # In another terminal, start backend on http://localhost:4000
```

**Option 2: Run Only Frontend (React/Vite App)**
```bash
npm run dev:client       # Frontend React app runs on http://localhost:5173
# Backend must be running separately in another terminal with: npm run dev:server
```

**Option 3: Run Only Backend (API Server)**
```bash
npm run dev:server       # Express API runs on http://localhost:4000
```

### ⚠️ Important: DO NOT Use VS Code Live Server
- **❌ DO NOT use Live Server** on the root folder - it serves outdated files
- **❌ DO NOT open** http://127.0.0.1:5500 - old static dashboard (deprecated)
- **✅ DO use** `npm run dev:client` instead - serves current React app on http://localhost:5173

### Accessing the Application
- **Frontend**: http://localhost:5173 (React/Vite app)
- **Backend API**: http://localhost:4000 (Express API)
- **API Proxy**: /api routes are proxied to backend automatically

## Supabase Database Setup

To sync the Prisma schema with your Supabase PostgreSQL database, follow these steps:
1. Open `backend/.env` and update the `DATABASE_URL` with your Supabase connection string.
2. In your terminal, run the following commands:
   ```bash
   # Generate Prisma client
   npm run prisma:generate

   # Push schema migrations to Supabase
   cd backend
   npx prisma db push
   ```

## Backend
- Express server in `backend/src`
- Prisma schema in `backend/prisma/schema.prisma`
- API, controllers, middleware, and services layered for enterprise extensibility

## Frontend
- Vite app in `frontend/src`
- TailwindCSS styles in `frontend/src/index.css`
- Component-driven UI with planned feature modules and centralized state

## Architecture
- See `ARCHITECTURE.md` for the full scalable Axis SaaS architecture plan.
