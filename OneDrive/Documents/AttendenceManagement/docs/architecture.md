# Employee Attendance System — Architecture Plan

## Goals
- Deliver a production-ready employee/manager attendance platform with realtime-feeling dashboards, CSV export, and analytical summaries.
- Ship a clean monorepo containing backend (`server/`) and frontend (`client/`) workspaces, shared documentation, and seed data.
- Optimize for clarity, role-based security, testability, and ease-of-demo for Tap Academy submission.

## High-Level Architecture
```
AttendenceManagement/
 ├── client/        # React + Vite + TypeScript + Redux Toolkit + Tailwind
 ├── server/        # Node.js + Express + MongoDB (Mongoose) + TypeScript
 ├── docs/          # Architecture notes, API maps, test evidence
 ├── README.md
 └── .env.example   # Root level aggregator pointing to sub-envs
```

### Backend (server/)
- **Runtime:** Node 20, Express 5, TypeScript.
- **Database:** MongoDB Atlas/local with Mongoose ODM.
- **Authentication:** JWT access tokens issued as HTTP-only cookies plus bcrypt password hashing.
- **Key Modules:**
   - `models/` → User + Attendance schemas with compound indexes on `(userId, date)` and `department`.
  - `routes/` → Auth, Attendance, Dashboard with service/controller split for readability.
  - `middleware/` → `requireAuth`, `requireRole`, error handler, request validator.
   - `services/attendanceService.ts` → Encapsulates business rules (late/half-day thresholds, total hour calc, status inference).
  - `utils/csv.ts` → Serializes attendance exports.
- **Testing:** Vitest or Jest for core services (attendance engine, summary aggregations).
- **Seed Data:** `npm run seed` populates a manager, six deterministic employees, and ~30 days of attendance snapshots for analytics.

- **Runtime:** Vite + React 19 + TypeScript.
- **State:** Redux Toolkit for global UI/auth data, React Query for server cache, plus a Zustand queue for offline check-ins.
- **UI Layer:** Tailwind CSS + Headless UI + Recharts for analytics visuals.
- **Routing:** React Router with guards for employee vs manager sections.
- **Pages/Routes:**
  - `/auth/login`, `/auth/register`
  - `/employee/dashboard`, `/employee/mark`, `/employee/history`, `/employee/profile`
   - `/manager/dashboard`, `/manager/attendance`, `/manager/calendar`, `/manager/reports`
- **Components:** Micro-stat cards, attendance calendar, charts (bar/line/pie), CSV export button, offline queue indicator via Zustand/localStorage.

### Shared Concerns
- **Env Management:** `.env.example` enumerates `MONGODB_URI`, `JWT_SECRET`, `CLIENT_BASE_URL`, `VITE_API_URL`, etc. Server + client each load their own `.env`.
- **Scripts:** Root `package.json` with convenience scripts (`dev`, `build`, `lint`, `test`, `seed`, `format`). Each workspace contains its own scripts as well.
- **CI-ready:** ESLint + Prettier configs for both stacks.
- **Documentation:** README covers setup, envs, seed accounts, API surface, and demo guidance; `docs/architecture.md` captures design rationale.

## Implementation Steps
1. **Bootstrap workspaces**
   - `npm create vite@latest client -- --template react-ts`
   - `npm init -y` within `server` + add TS/ts-node-dev config.
2. **Server build-out**
   - Configure TypeScript, aliases, ESLint.
   - Define User & Attendance schemas with indexes + virtuals.
   - Build auth routes (register/login/me) with JWT & cookie issuance.
   - Implement attendance flows (checkin/checkout, history, summary, exports, manager filters).
   - Implement dashboard aggregations (employee + manager) using Mongo aggregation pipelines.
   - Provide validation (Zod/Yup) and shared response helpers.
   - Write Jest/Vitest tests for attendance engine + summary calculators.
   - Add `seed.ts` script to populate demo data.
3. **Client build-out**
   - Configure Tailwind, React Router, Redux store, RTK Query `baseApi`.
   - Create auth forms with validation (React Hook Form + Zod).
   - Build dashboards with stat cards + Recharts visualizations.
   - Implement attendance calendar (react-big-calendar or custom grid) with color coding.
   - Add manager views with filters, report table, CSV download using server endpoint.
   - Implement offline queue + toast notifications.
4. **Polish & Docs**
   - Capture screenshots, document features, add `.env.example`, finalize README, mention sample creds & video instructions.
5. **Verification**
   - Run `npm run lint`, `npm run test`, server/client dev builds, and manual API smoke tests via Thunder Client or scripts.

## Key Business Rules
- **Late threshold:** `09:30 local`. `checkInTime > threshold` → status `late`.
- **Half-day threshold:** Working hours `< 4h` (with checkout) → `half-day`.
- **Absent:** No check-in recorded for a workday (manager summary infers). Employees cannot mark attendance twice per day.
- **Total hours:** `diff(checkOutTime, checkInTime)` rounded to 2 decimals.

## Risks & Mitigations
- **Deadline pressure:** Build backend first with Postman-tested endpoints, then front-end screens incrementally.
- **Complex analytics:** Use Mongo aggregations to avoid heavy JS loops; unit-test pipeline helpers.
- **Offline queue reliability:** Keep minimal—store pending actions with timestamp, replay when network restored.

This plan serves as the implementation blueprint for the remainder of the work session.
