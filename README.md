# DeskPilot: IT Helpdesk Frontend

React + Axios dashboard for the Spring Boot helpdesk backend (`assignmentbackend`, port **8099**).
Role-aware (Employee / Agent / Manager), SLA-first, dark UI.

## 1. Prerequisites
- Node.js 18 or newer (`node -v`)
- The backend running on `http://localhost:8099` (MySQL up, `application.properties` password set)

## 2. Run it
```bash
# terminal 1: backend (from the assignmentbackend folder)
mvn spring-boot:run

# terminal 2: frontend (from this folder)
npm install
npm run dev
```
Open **http://localhost:5173**.

Production build: `npm run build`, then `npm run preview` (also proxies `/api` to 8099).

## 3. First login (the backend has no seed data)
On the login page click **"First run? Create the demo accounts"** once. It registers:

| Role     | Email                    | Password   |
|----------|--------------------------|------------|
| Employee | employee@deskpilot.dev   | Demo@123   |
| Agent    | agent@deskpilot.dev      | Demo@123   |
| Agent    | agent2@deskpilot.dev     | Demo@123   |
| Manager  | manager@deskpilot.dev    | Demo@123   |

Then use the **Employee / Agent / Manager** chips to fill the form. Two agents exist so you can see
least-loaded auto-assignment working. You can also use the *Create account* tab to register anyone.

Suggested demo flow: sign in as Employee, create a ticket (auto-assigned), sign out. Sign in as the
assigned Agent: Start progress, comment (try an internal note), Resolve. Sign in as Employee again: Close
or Reopen. Sign in as Manager: dashboard, filters, Assign/Reassign, Team workload.

## 4. How it talks to the backend
- One Axios instance: `src/api/http.js`. It adds `Authorization: Bearer <jwt>` and turns every
  failure into `{ status, message }`.
- `VITE_API_URL=/api` (in `.env`). Vite proxies `/api` to `http://localhost:8099` (`vite.config.js`),
  so **no CORS change is needed in the backend**.
- To call the backend directly instead, set `VITE_API_URL=http://localhost:8099/api` and drop
  `optional-backend-cors/CorsConfig.java` into the backend's `security` package.
- Data flow: Page -> `useFetch` hook -> `api/*.api.js` -> Axios instance -> Spring Boot.

## 5. What each role sees
| | Employee | Agent | Manager |
|---|---|---|---|
| Dashboard | global counts | counts for own tickets | global + agent workload |
| Ticket list | own tickets | assigned to them | all, with server-side filters |
| New ticket | yes | hidden | yes |
| Assign / reassign | no | no | yes |
| Start / Resolve | no | assigned agent | any |
| Close / Reopen | creator | no | any |
| Internal notes | cannot see or write | yes | yes |
| Team page | no | no | yes |

Only valid status moves are rendered as buttons (`src/lib/stateMachine.js` mirrors the backend).

**Reopen rule:** a RESOLVED ticket can go back to IN_PROGRESS, only by the employee who created it
(or a manager). The reopen is written to the audit trail and the SLA deadline is not reset.

## 6. Features
- Login + registration with inline validation, button state machine, server-error banner
- Dashboard: animated KPI counts, priority donut, category bars, agent workload, "needs attention" list
- Ticket list: debounced search, status chips, priority and assignee filters, pagination, URL-synced filters,
  live SLA pills, mobile card layout
- New ticket: enum-safe category chips, priority cards showing SLA hours, live SLA due-time preview, success screen
  showing who it was assigned to
- Ticket detail: status stepper, live SLA ring (ticks every second), role-aware action panel with optional
  reason, manager assign/reassign, comments with internal notes, audit timeline
- Loading skeletons, empty states (role-specific copy), validation errors and API error states with Retry
- Auto-refresh every 30s (paused when the tab is hidden), toasts, keyboard-visible focus,
  reduced-motion support, responsive (sidebar, icon rail, bottom tab bar)

## 7. Project structure
```
src/
  api/         http.js (Axios + interceptors), auth / tickets / dashboard modules
  context/     AuthContext, ToastContext
  hooks/       useFetch, useDebounce, useNow
  lib/         stateMachine.js, sla.js, format.js, constants.js
  components/  layout/ (AppShell, ProtectedRoute), ui/, dashboard/, tickets/
  pages/       Login, Dashboard, Tickets, NewTicket, TicketDetail, Team, NotFound, Forbidden
  styles/      index.css (design tokens as CSS variables)
```
Change the product name in one place: `src/config.js` (`APP_NAME`) and the `<title>` in `index.html`.

## 8. Assumptions and known limitations
- The ticket response has names, not ids, so "is this my ticket?" is checked by **name**. Two users with the
  same name would be confused. Fix: add `createdById` and `assignedAgentId` to `TicketResponseDTO`.
- The backend ignores status / priority / search filters for Employee and Agent. For them the UI loads up to
  200 of their tickets and filters/paginates in the browser.
- The backend returns 400 for "access denied" and "not found"; the UI recognises them by message.
- The SLA breach flag is set by a scheduler every 30 minutes, so the UI also compares the clock itself.
- Timestamps carry no timezone (server local time); fine while browser and server are in the same zone.
- Dashboard SLA-breached count is global for every role (backend behaviour).
- Not included: WebSockets (polling is used instead), Redis / RabbitMQ (backend bonuses), light theme,
  automated UI tests, screenshots and ER diagram (take the 3 screenshots from the running app).
