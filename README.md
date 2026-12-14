# Helpdesk Ticket Management

[![CI](https://github.com/ghizlane23boutaib-a11y/helpdesk-ticket-management/actions/workflows/ci.yml/badge.svg)](https://github.com/ghizlane23boutaib-a11y/helpdesk-ticket-management/actions/workflows/ci.yml)

A helpdesk app for a software team to create, assign, track and resolve support tickets.
It is built with a **Laravel 12 REST API** and a **React 19 + TypeScript** single-page application,
with session-based authentication (Laravel Sanctum) and two roles: **managers** and **developers**.

![Dashboard](docs/screenshots/dashboard.png)

## Contents

- [Features](#features)
- [Roles and permissions](#roles-and-permissions)
- [Screenshots](#screenshots)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Demo accounts](#demo-accounts)
- [API endpoints](#api-endpoints)
- [Testing and quality checks](#testing-and-quality-checks)
- [Demo data](#demo-data)
- [Design decisions](#design-decisions)
- [License](#license)

## Features

**Authentication and team**
- Login with email and password, "remember me", logout
- Session cookie authentication (HttpOnly cookie, CSRF protection, no token in `localStorage`)
- Login stays active after a page refresh; protected pages redirect to the login page
- No public registration: accounts are created by the team (demo accounts are seeded)
- Team page for managers with each developer's workload

**Dashboard**
- Ticket statistics (total, open, in progress, resolved) calculated by the API
- Ticket activity chart for the last 14 days and a status distribution chart
- Five most recent tickets

**Tickets**
- Create, view, edit and delete tickets
- Assign tickets to developers (managers)
- Search by title or requester, filter by status, priority and assignee ("Assigned to me", "Unassigned")
- Server-side pagination; filters are kept in the URL (shareable and refresh-safe)
- Ticket details with quick status, priority and assignment updates (depending on the role)

**Comments**
- Comment history on each ticket with author, role and date
- Comments written before user accounts existed are shown as "Unknown author"

**Kanban board**
- Open, In Progress and Resolved columns with the assigned developer on each card
- Change a ticket's status directly from its card (when the user is allowed to)

**User experience**
- Responsive layout (desktop, tablet and mobile with a slide-in menu)
- Loading skeletons, empty states and error messages with a retry button
- Client-side and server-side form validation, success and error notifications

## Roles and permissions

| Action | Manager | Developer |
| --- | --- | --- |
| View all team tickets, dashboard and Kanban board | Yes | Yes |
| Create tickets | Yes | Yes (always unassigned and open) |
| Add comments | Yes | Yes |
| Change the status of a ticket | Any ticket | Only tickets assigned to them |
| Change priority, edit or delete tickets | Yes | No |
| Assign and reassign tickets | Yes | No |
| View the team page | Yes | No |

All rules are enforced by the Laravel API (`app/Policies/TicketPolicy.php`, a `view-team` gate and Form Request
validation). The React app only hides the controls a user cannot use.

## Screenshots

| Login | Ticket details (manager) |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Ticket details](docs/screenshots/ticket-details.png) |

| Tickets list | Kanban board |
| --- | --- |
| ![Tickets](docs/screenshots/tickets.png) | ![Kanban board](docs/screenshots/kanban.png) |

| Team page | New ticket form |
| --- | --- |
| ![Team](docs/screenshots/team.png) | ![New ticket](docs/screenshots/new-ticket.png) |

| Mobile dashboard | Mobile Kanban |
| --- | --- |
| <img src="docs/screenshots/mobile-dashboard.png" alt="Mobile dashboard" width="300"> | <img src="docs/screenshots/mobile-kanban.png" alt="Mobile Kanban" width="300"> |

## Technology stack

| Layer | Technology |
| --- | --- |
| Backend | PHP 8.4, Laravel 12, Laravel Sanctum 4 (SPA authentication), Eloquent ORM, Policies, Form Requests, API Resources |
| Database | MySQL 8.4 LTS (InnoDB) |
| Frontend | React 19.2, TypeScript 5.9 (strict mode), Vite 7 |
| UI | Tailwind CSS 4, shadcn/ui (Radix UI), Lucide icons, Recharts 3, Sonner (notifications) |
| HTTP / routing | Axios 1, React Router 7 |
| Testing / quality | PHPUnit 11, Laravel Pint, Oxlint, TypeScript compiler |
| Runtime | Node.js 22 LTS |

## Architecture

The repository contains two applications that communicate over JSON:

```
React SPA (Vite, port 5173)  ──  /api/*, /sanctum/*  ──>  Laravel REST API (port 8000)  ──>  MySQL
```

During development, Vite forwards `/api` and `/sanctum` requests to Laravel, so the browser sees a single origin.

### Authentication flow (Laravel Sanctum, SPA mode)

1. The SPA calls `GET /sanctum/csrf-cookie`; Laravel sets an `XSRF-TOKEN` cookie.
2. `POST /api/login` with email and password. Axios sends the CSRF token back in the `X-XSRF-TOKEN` header.
3. Laravel checks the bcrypt password hash and starts a session: the browser receives an **HttpOnly** session cookie
   that JavaScript cannot read. Nothing is stored in `localStorage`.
4. Every API request sends the cookie automatically. On page load, `GET /api/user` restores the logged-in user.
5. `POST /api/logout` destroys the session and creates a new CSRF token.

Login attempts are rate-limited (6 per minute) and the error message is the same for an unknown email and a wrong password.

### Folder structure

```
helpdesk-ticket-management/
├── backend/                         Laravel 12 API
│   ├── app/
│   │   ├── Enums/                   UserRole, TicketStatus, TicketPriority, TicketCategory
│   │   ├── Http/
│   │   │   ├── Controllers/Api/     Auth, Ticket, Comment, TicketStats and Team controllers
│   │   │   ├── Requests/            Validation rules (Form Requests)
│   │   │   └── Resources/           JSON output format (API Resources)
│   │   ├── Models/                  User, Ticket, Comment
│   │   └── Policies/                TicketPolicy (who can do what)
│   ├── database/
│   │   ├── data/                    demo_tickets.php: the 42 demo tickets and their comments
│   │   ├── factories/               Test data for PHPUnit
│   │   ├── migrations/              users, tickets and comments tables
│   │   └── seeders/                 UserSeeder (demo team) and DemoTicketSeeder
│   ├── routes/api.php               API routes (public and protected)
│   └── tests/Feature/               API, authentication and permission tests
├── frontend/                        React + TypeScript SPA
│   └── src/
│       ├── components/              Reusable components (AuthProvider, ProtectedRoute, TicketTable, ...)
│       │   └── ui/                  shadcn/ui components
│       ├── hooks/                   useAuth, useTicket, useDevelopers
│       ├── layouts/                 AppLayout (sidebar + header)
│       ├── lib/                     Permissions, formatting, labels and error helpers
│       ├── pages/                   One component per screen (LoginPage, DashboardPage, ...)
│       ├── services/                Axios API calls
│       └── types/                   TypeScript interfaces matching the API
└── docs/screenshots/
```

### Database

| Table | Columns |
| --- | --- |
| `users` | `id`, `name`, `email` (unique), `role` (`manager` / `developer`, indexed), `password` (bcrypt hash), `remember_token`, timestamps |
| `tickets` | `id`, `title`, `description`, `requester_name`, `category`, `priority`, `status`, `assigned_to` (nullable foreign key to `users`, set to null if the user is deleted), timestamps. Indexes on `status`, `priority`, `created_at` and `assigned_to` |
| `comments` | `id`, `ticket_id` (foreign key, cascade on delete), `user_id` (nullable author, set to null if the user is deleted), `content`, timestamps |

A ticket has many comments and belongs to one assigned developer (optional). A comment belongs to one ticket and one author (optional).
Tickets and comments created before authentication was added keep working: they simply have no assignee or author.

## Getting started

### Prerequisites

- PHP 8.4 with the `pdo_mysql`, `pdo_sqlite`, `mbstring`, `openssl` and `fileinfo` extensions
- Composer 2
- MySQL 8.4 (or 8.0+)
- Node.js 22 LTS (22.12 or newer) and npm

### 1. Clone the repository

```bash
git clone https://github.com/ghizlane23boutaib-a11y/helpdesk-ticket-management.git
cd helpdesk-ticket-management
```

### 2. Configure MySQL

Create an empty database:

```sql
CREATE DATABASE helpdesk_tickets CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

The application always creates its tables with the **InnoDB** engine (needed for foreign keys),
even if your MySQL server uses MyISAM by default. You can change this with `DB_ENGINE` in `.env`.

### 3. Backend setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Check the database and frontend settings in `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=helpdesk_tickets
DB_USERNAME=root
DB_PASSWORD=

# Address of the React app, and the hosts allowed to use cookie authentication
FRONTEND_URL=http://localhost:5173
SANCTUM_STATEFUL_DOMAINS=localhost,localhost:5173,127.0.0.1,127.0.0.1:5173,127.0.0.1:8000,::1
```

If you run the frontend on another port, add `localhost:<port>` to `SANCTUM_STATEFUL_DOMAINS`.

Create the tables and load the demo data (the demo team and 42 tickets with their comments, see [Demo data](#demo-data)):

```bash
php artisan migrate --seed
```

**Upgrading an existing installation** (created before authentication was added): your tickets and comments are kept.

```bash
php artisan migrate                      # adds users.role, tickets.assigned_to and comments.user_id
php artisan db:seed --class=UserSeeder   # adds only the three demo accounts
```

Start the API on http://127.0.0.1:8000:

```bash
php artisan serve
```

> On Windows with several PHP versions installed (for example WAMP), run these commands with the PHP 8.4 executable,
> e.g. `C:\wamp64\bin\php\php8.4.15\php.exe artisan serve`.

### 4. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and sign in with a demo account.

If Laravel runs on another port, tell the Vite proxy where to find it:

```bash
API_PROXY_TARGET=http://127.0.0.1:8010 npm run dev
```

### Production build

```bash
cd frontend
VITE_API_URL=http://127.0.0.1:8000/api npm run build   # API address used by the built app
npm run preview                                         # serve the dist/ folder locally
```

When the frontend and the API are on different origins, set `FRONTEND_URL` and `SANCTUM_STATEFUL_DOMAINS`
in `backend/.env` to the frontend's address (CORS with credentials is already configured in `config/cors.php`).

## Demo accounts

Created by `database/seeders/UserSeeder.php` for **local development only**.
All accounts share the same development password: **`Helpdesk@2026`**.

| Name | Role | Email |
| --- | --- | --- |
| Sarah Martin | Manager | `sarah.manager@helpdesk.test` |
| Ahmed Benali | Developer | `ahmed.dev@helpdesk.test` |
| Youssef Karim | Developer | `youssef.dev@helpdesk.test` |

- Passwords are stored as bcrypt hashes, never in plain text.
- The seeder refuses to run when `APP_ENV=production`, and running it again never changes existing accounts.
- In development mode, the login page lists these accounts for quick access. This box is not included in production builds.

## API endpoints

All endpoints return JSON. Single resources are wrapped in `data`; lists also contain pagination `links` and `meta`.

**Public**

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/sanctum/csrf-cookie` | Sets the CSRF cookie (call before logging in) |
| POST | `/api/login` | Log in: `email`, `password`, optional `remember` → user. `422` on wrong credentials, `429` after 6 attempts per minute |
| GET | `/api/health` | Health check |

**Authenticated** (session cookie required, otherwise `401`)

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/logout` | Log out and destroy the session |
| GET | `/api/user` | The logged-in user (`id`, `name`, `email`, `role`) |
| GET | `/api/team` | Team members with their workload. **Managers only** (`403` for developers) |
| GET | `/api/tickets` | Paginated list. Query parameters: `search`, `status`, `priority`, `assignee` (`me` or `unassigned`), `page`, `per_page` (max 100) |
| POST | `/api/tickets` | Create a ticket → `201`. Only managers may send `assigned_to` |
| GET | `/api/tickets/{id}` | Ticket details with assignee and comments (with authors) |
| PUT/PATCH | `/api/tickets/{id}` | Update a ticket. Developers may only send `{"status": ...}` for tickets assigned to them (`403` otherwise) |
| DELETE | `/api/tickets/{id}` | Delete a ticket and its comments. **Managers only** |
| GET | `/api/tickets/stats` | Counts by status and tickets created per day (last 14 days) |
| GET | `/api/tickets/{id}/comments` | Comments of a ticket with their authors, oldest first |
| POST | `/api/tickets/{id}/comments` | Add a comment → `201`. The author is always the logged-in user |

Allowed values:

- `role`: `manager`, `developer`
- `status`: `open`, `in_progress`, `resolved`
- `priority`: `low`, `medium`, `high`
- `category`: `hardware`, `software`, `network`, `account`, `other`
- `assigned_to`: the `id` of a developer, or `null` to unassign

Example responses:

```jsonc
// PATCH /api/tickets/12 as a developer, ticket assigned to someone else → 403
{ "message": "You can only change the status of tickets assigned to you." }

// POST /api/tickets with an empty title → 422
{
  "message": "The title field is required.",
  "errors": { "title": ["The title field is required."] }
}
```

## Testing and quality checks

### Backend

```bash
cd backend
php artisan test              # 55 feature tests (in-memory SQLite, your MySQL data is not touched)
vendor/bin/pint --test        # code style (Laravel Pint)
composer audit                # known security vulnerabilities
```

The tests cover:

- **Authentication:** login success and failure, logout, remember me, rate limiting, the current user, `401` for guests, no public registration and hashed demo passwords.
- **Permissions:** manager and developer rights, assignment restrictions, status changes and the team page.
- **Comments:** comment authorship.
- **Existing data:** tickets and comments created before authentication are preserved, including when the migrations run on an existing database.
- **Ticket features:** CRUD, validation, search, filters, pagination and statistics.
- **Demo data:** the seeded tickets are consistent (assigned developers, authored comments, no future dates) and seeding twice creates no duplicates.

### Frontend

```bash
cd frontend
npm run lint                  # Oxlint
npm run typecheck             # TypeScript strict mode
npm run build                 # production build
npm audit                     # known security vulnerabilities
```

## Demo data

`php artisan migrate --seed` loads a realistic month of work for a small software team.
The 42 tickets are defined in [`backend/database/data/demo_tickets.php`](backend/database/data/demo_tickets.php):

- **Scenarios:** backend and API bugs, frontend issues, database problems, authentication and security fixes, deployments, plus hardware, network and account requests.
- **Each ticket:**
  - a specific title, and a description with the problem, expected behavior and actual behavior
  - a category and priority
  - a status: 19 resolved, 11 in progress, 12 open (6 not assigned yet)
  - a creation date within the last four weeks
- **Comments:** about 100, telling each ticket's story. Sarah (manager) triages and assigns the ticket; Ahmed or Youssef (developers) investigate and report their findings; resolved tickets end with a fix and a verification.

Dates are calculated relative to the day you run the seeder, so the dashboard always shows recent activity.

```bash
php artisan db:seed                              # demo team + demo tickets (skipped if they already exist)
php artisan db:seed --class=UserSeeder           # only the demo accounts
php artisan db:seed --class=DemoTicketSeeder     # only the demo tickets (needs the demo accounts)
```

## Design decisions

- **Sanctum SPA authentication instead of API tokens** – the session lives in an HttpOnly cookie, so a script
  injected in the page cannot steal it, and CSRF protection is handled by Laravel.
- **Authorization on the server** – `TicketPolicy` decides who can update, change status or delete a ticket; the
  controller picks the rule based on the fields sent (a status-only change is allowed for the assigned developer).
  The frontend uses the same rules (`src/lib/permissions.ts`) only to hide controls.
- **Two simple roles stored on the user** (`role` column + PHP enum) instead of a roles/permissions package.
- **Nullable assignee and author** – existing tickets and comments stay valid, and deleting a user never deletes
  tickets or comments (`ON DELETE SET NULL`).
- **Simple Laravel structure** – controllers, Form Requests, API Resources, policies and Eloquent models only.
- **No global state library** – the logged-in user is shared with a small React context (`AuthProvider` + `useAuth`);
  each page loads its own data with `useState` and `useEffect`.
- **Filters stored in the URL** (`/tickets?assignee=me&status=open`), shareable and linkable from the dashboard and team page.
- **Code splitting** – every page is loaded on demand with `React.lazy`, and the charts library is only downloaded
  when the dashboard is opened.

## License

Released under the [MIT License](LICENSE).
