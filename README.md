# Helpdesk – Ticket Management System

A full-stack helpdesk application for creating, tracking and resolving support tickets.
It is built with a **Laravel 12 REST API** and a **React 19 + TypeScript** single-page application.

![Dashboard](docs/screenshots/dashboard.png)

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [API endpoints](#api-endpoints)
- [Testing and quality checks](#testing-and-quality-checks)
- [Design decisions](#design-decisions)

## Features

**Dashboard**
- Ticket statistics (total, open, in progress, resolved) calculated by the API
- Ticket activity chart for the last 14 days and a status distribution chart
- Five most recent tickets

**Tickets**
- Create, view, edit and delete tickets
- Search by title or requester, filter by status and priority
- Server-side pagination; filters are kept in the URL (shareable and refresh-safe)
- Ticket details page with quick status and priority updates
- Delete confirmation dialog

**Comments**
- Comment history on each ticket (oldest first) with creation dates
- Add comments with validation

**Kanban board**
- Open, In Progress and Resolved columns
- Change a ticket's status directly from its card; changes are saved through the API

**User experience**
- Responsive layout (desktop, tablet and mobile with a slide-in menu)
- Loading skeletons, empty states and error messages with a retry button
- Client-side and server-side form validation
- Success and error notifications

This is a personal portfolio project. Authentication, user roles and notifications are intentionally out of scope.

## Screenshots

| Tickets list | Ticket details |
| --- | --- |
| ![Tickets](docs/screenshots/tickets.png) | ![Ticket details](docs/screenshots/ticket-details.png) |

| Kanban board | New ticket form |
| --- | --- |
| ![Kanban board](docs/screenshots/kanban.png) | ![New ticket](docs/screenshots/new-ticket.png) |

| Mobile dashboard | Mobile Kanban |
| --- | --- |
| <img src="docs/screenshots/mobile-dashboard.png" alt="Mobile dashboard" width="300"> | <img src="docs/screenshots/mobile-kanban.png" alt="Mobile Kanban" width="300"> |

## Technology stack

| Layer | Technology |
| --- | --- |
| Backend | PHP 8.4, Laravel 12, Eloquent ORM, Form Requests, API Resources |
| Database | MySQL 8.4 LTS (InnoDB) |
| Frontend | React 19.2, TypeScript 5.9 (strict mode), Vite 7 |
| UI | Tailwind CSS 4, shadcn/ui (Radix UI), Lucide icons, Recharts 3, Sonner (notifications) |
| HTTP / routing | Axios 1, React Router 7 |
| Testing / quality | PHPUnit 11, Laravel Pint, Oxlint, TypeScript compiler |
| Runtime | Node.js 22 LTS |

## Architecture

The repository contains two independent applications that communicate over JSON:

```
React SPA (Vite, port 5173)  ──  /api/*  ──>  Laravel REST API (port 8000)  ──>  MySQL
```

During development, Vite forwards `/api` requests to Laravel, so no CORS configuration is needed.

### Folder structure

```
helpdesk-ticket-management/
├── backend/                         Laravel 12 API
│   ├── app/
│   │   ├── Enums/                   TicketStatus, TicketPriority, TicketCategory
│   │   ├── Http/
│   │   │   ├── Controllers/Api/     TicketController, CommentController, TicketStatsController
│   │   │   ├── Requests/            Validation rules (Form Requests)
│   │   │   └── Resources/           JSON output format (API Resources)
│   │   └── Models/                  Ticket, Comment
│   ├── database/
│   │   ├── factories/               Realistic demo data
│   │   ├── migrations/              tickets and comments tables
│   │   └── seeders/                 40 demo tickets with comments
│   ├── routes/api.php               API routes
│   └── tests/Feature/               API tests
├── frontend/                        React + TypeScript SPA
│   └── src/
│       ├── components/              Reusable components (TicketTable, TicketForm, KanbanColumn, ...)
│       │   └── ui/                  shadcn/ui components
│       ├── hooks/                   useTicket
│       ├── layouts/                 AppLayout (sidebar + header)
│       ├── lib/                     Formatting, labels and error helpers
│       ├── pages/                   One component per screen
│       ├── services/                Axios API calls
│       └── types/                   TypeScript interfaces matching the API
└── docs/screenshots/
```

### Database

| Table | Columns |
| --- | --- |
| `tickets` | `id`, `title`, `description`, `requester_name`, `category`, `priority`, `status`, timestamps. Indexes on `status`, `priority` and `created_at` |
| `comments` | `id`, `ticket_id` (foreign key, cascade on delete), `content`, timestamps |

A ticket has many comments; a comment belongs to one ticket.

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

Check the database settings in `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=helpdesk_tickets
DB_USERNAME=root
DB_PASSWORD=
```

Create the tables and load the demo data (40 tickets with comments, spread over the last 30 days):

```bash
php artisan migrate --seed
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

Open http://localhost:5173.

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

## API endpoints

All endpoints return JSON. Single resources are wrapped in `data`; lists also contain pagination `links` and `meta`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/tickets` | Paginated list. Query parameters: `search`, `status`, `priority`, `page`, `per_page` (max 100) |
| POST | `/api/tickets` | Create a ticket (status defaults to `open`) → `201` |
| GET | `/api/tickets/{id}` | Ticket details with its comments |
| PUT/PATCH | `/api/tickets/{id}` | Update a ticket. PATCH accepts partial data, e.g. `{"status": "resolved"}` |
| DELETE | `/api/tickets/{id}` | Delete a ticket and its comments |
| GET | `/api/tickets/stats` | Counts by status and tickets created per day (last 14 days) |
| GET | `/api/tickets/{id}/comments` | Comments of a ticket, oldest first |
| POST | `/api/tickets/{id}/comments` | Add a comment → `201` |
| GET | `/api/health` | Health check |

Allowed values:

- `status`: `open`, `in_progress`, `resolved`
- `priority`: `low`, `medium`, `high`
- `category`: `hardware`, `software`, `network`, `account`, `other`

Example:

```bash
curl -X POST http://127.0.0.1:8000/api/tickets \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"title":"Cannot connect to the VPN","description":"Authentication timeout since this morning.","requester_name":"Sara Bennani","category":"network","priority":"high"}'
```

Validation errors return `422` with the invalid fields:

```json
{
  "message": "The title field is required.",
  "errors": { "title": ["The title field is required."] }
}
```

## Testing and quality checks

### Backend

```bash
cd backend
php artisan test              # 22 feature tests (in-memory SQLite, your MySQL data is not touched)
vendor/bin/pint --test        # code style (Laravel Pint)
composer audit                # known security vulnerabilities
```

The tests cover CRUD, validation, search, filters, pagination, comments, statistics and 404 responses.

### Frontend

```bash
cd frontend
npm run lint                  # Oxlint
npm run typecheck             # TypeScript strict mode
npm run build                 # production build
npm audit                     # known security vulnerabilities
```

### Demo data

```bash
php artisan db:seed           # adds 40 more demo tickets with comments
```

## Design decisions

- **Simple Laravel structure** – controllers, Form Requests, API Resources and Eloquent models only.
  No repositories or service layers: the business logic is small enough to stay readable in the controllers.
- **PHP enums** for status, priority and category, used for both database casting and validation (`Rule::enum`).
- **Filtering and pagination on the server**, so the frontend never downloads the whole ticket list.
- **Filters stored in the URL** (`/tickets?status=open&page=2`), which makes them shareable and lets the
  dashboard cards link to a filtered list.
- **No global state library** – each page loads its own data with `useState` and `useEffect`, and the
  Axios calls live in `services/`.
- **Code splitting** – every page is loaded on demand with `React.lazy`, and the charts library is only
  downloaded when the dashboard is opened. The initial JavaScript bundle is about 151 kB gzipped.
