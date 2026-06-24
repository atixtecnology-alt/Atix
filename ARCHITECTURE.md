# Axis Pathology Laboratory Management Software Architecture

## Overview
Axis is designed as a scalable SaaS-grade pathology laboratory management system with a clean separation between frontend, backend, and database layers. The architecture uses:
- React + TypeScript + TailwindCSS for the web UI
- Node.js + Express.js for the API
- PostgreSQL + Prisma ORM for data persistence
- JWT-based authentication and role-based authorization
- Modular feature-based architecture for extensibility
- API-first design with versioned routes and service/controller separation

---

## Folder Structure

```
/ (project root)
├── frontend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── src/
│       ├── api/               # REST/HTTP client layer
│       │   └── index.ts
│       ├── assets/
│       ├── components/        # UI components shared across pages
│       ├── features/          # Feature modules (patients, reports, inventory)
│       ├── hooks/             # Reusable React hooks
│       ├── layouts/           # App shell, dashboard layout, auth layout
│       ├── pages/             # Route-level pages
│       ├── state/             # Global state stores and contexts
│       ├── types/             # Shared client type definitions
│       ├── data/              # Mock data and dashboard fixtures
│       ├── App.tsx
│       ├── main.tsx
│       └── index.css
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── controllers/      # Request handlers and business workflow orchestration
│       ├── routes/           # Express route registration
│       ├── services/         # Domain service layer and data access logic
│       ├── middleware/       # Auth, validation, error handling
│       ├── prisma.ts         # Prisma client instantiation
│       ├── types/            # Shared backend types and interfaces
│       ├── utils/            # Reusable helpers and response utilities
│       └── index.ts          # Application bootstrap
├── README.md
└── ARCHITECTURE.md
```

> The existing workspace currently includes a working `frontend/src/components` structure and `backend/src/routes`. The architecture doc defines the planned enterprise upgrade.

---

## Database Architecture

### Core domains
- Users & Roles
- Patients & Lab Orders
- Doctors
- Reports
- Invoices & Billing
- Inventory & Supplies
- Alerts & Notifications

### Prisma schema highlights
- `User` with `role` enum and credential management
- `Patient` with report status, payments, doctor assignment
- `Doctor` relationship for clinical assignment and commission tracking
- `Invoice` for billing and reconciliation
- `InventoryItem` for consumables, reorder points, and stock status
- `Alert` for lab-critical notifications and escalations

### Entity relationships
- User -> Doctor (1:1 optional)
- Doctor -> Patient (1:N)
- Patient -> Invoice (1:N)

### Example model definitions
```prisma
enum Role {
  SUPER_ADMIN
  LAB_ADMIN
  PATHOLOGIST
  TECHNICIAN
  RECEPTIONIST
  DOCTOR
}

enum ReportStatus {
  REPORT_READY
  PENDING
  SAMPLE_COLLECTED
  CRITICAL
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  role      Role
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  doctor    Doctor?  @relation(fields: [doctorId], references: [id])
  doctorId  String?  @unique
}
```

---

## API Architecture

### Design principles
- RESTful resource modeling with versioned endpoints (`/api/v1/...`)
- Layered route -> controller -> service pattern
- Stateless JWT auth with refresh strategy built in
- Centralized error handling and schema validation
- Role-based permission guards at route middleware

### Versioned API example
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `GET /api/v1/patients`
- `POST /api/v1/patients`
- `GET /api/v1/reports`
- `POST /api/v1/reports`
- `GET /api/v1/inventory`
- `POST /api/v1/inventory`
- `GET /api/v1/dashboard/summary`

### Backend layer responsibilities
- `routes/` registers endpoints and attaches middleware
- `controllers/` orchestrates request/response mapping and validation
- `services/` implements domain rules, Prisma operations, external integrations
- `middleware/` handles auth, roles, logging, validation, and errors
- `prisma.ts` exports a single Prisma client instance

### Sample backend flow
1. Request enters `routes/patients.ts`
2. `authenticateToken` validates JWT
3. `authorizeRole` checks role
4. `patientController.getPatients` executes
5. `patientService.fetchActivePatients` uses Prisma
6. Response returns normalized payload

---

## Component Architecture

### UI layering
- `layouts/` define shell, authenticated dashboard, and guest screens
- `pages/` represent top-level routes like `LoginPage`, `DashboardPage`, `PatientDetailsPage`
- `features/` contain grouped feature UI with local subcomponents
- `components/` contain reusable, presentational building blocks
- `hooks/` support UI behavior and data logic

### Recommended feature modules
- `features/auth/`
- `features/patients/`
- `features/reports/`
- `features/inventory/`
- `features/billing/`
- `features/dashboard/`
- `features/settings/`

### Example component boundaries
- `PatientTable` displays a patient list
- `PatientFilters` composes search + filter controls
- `PatientDetailsCard` renders patient meta
- `ReportTimeline` displays sample/report lifecycle
- `InventoryCard` shows stock status and reorder alerts

---

## Route Architecture

### Frontend routing strategy
- `GET /login` -> `LoginPage`
- `GET /dashboard` -> `DashboardPage`
- `GET /patients` -> `PatientListPage`
- `GET /patients/:id` -> `PatientDetailsPage`
- `GET /reports` -> `ReportListPage`
- `GET /inventory` -> `InventoryPage`
- `GET /billing` -> `BillingPage`
- `GET /settings` -> `SettingsPage`

### Routing implementation
Use a router such as React Router or a lightweight router with:
- Public routes for auth pages
- Protected routes for authenticated users
- Role-aware route guards for restricted pages
- Layout switching between auth shell and dashboard shell

---

## State Management Architecture

### Recommended approach
- Global auth state via React Context or Zustand
- Server state via React Query / TanStack Query
- Local UI state in feature components
- Shared cross-cutting state in feature modules

### Example state layers
1. `authStore` / `AuthContext`
   - `user`, `token`, `isAuthenticated`
   - `login()`, `logout()`, `refreshToken()`
2. `patientStore` or query layer
   - `usePatientsQuery()` for list retrieval
   - `usePatientQuery(id)` for detail retrieval
   - `mutations` for create/update actions
3. `uiState` in `state/` for sidebar open/closed, theme, temporary filters

### State folder shape
```
frontend/src/state/
├── auth.ts
├── dashboard.ts
├── patients.ts
├── ui.ts
└── index.ts
```

---

## SaaS / Scalability Patterns

### Multi-tenant readiness
- Design tables with `tenantId` on scoped data when needed
- Keep user auth separate from tenant / lab account data
- Support segmented access for multiple lab locations

### Security
- JWT access tokens + refresh tokens
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization at the API boundary
- Separate config for environment, secrets, and DB connection

### Observability
- Health check endpoint `/api/v1/health`
- Centralized error middleware with structured JSON
- Request logging and metrics hooks in middleware
- DB query performance monitoring via Prisma logs

---

## Next Steps
- Convert the existing backend monolithic routes into `controllers/` and `services/`
- Add `frontend/src/pages/` and route definitions with protected guards
- Introduce `React Router` or `TanStack Router`
- Use `React Query` for API state and data caching
- Add value-driven domain features: patient intake, sample tracking, report delivery, billing, inventory and alerts
- Harden authentication with refresh tokens and session invalidation
- Add admin UX for user & role management and tenant configuration
