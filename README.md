# NexusPM — Enterprise Project Management Platform

A production-ready, full-stack project management platform built for enterprise teams. Manage projects, track tasks, coordinate teams, and gain insights through real-time analytics.

## Tech Stack

| Layer      | Technology                                     |
|------------|------------------------------------------------|
| Frontend   | Angular 17 · PrimeNG 17 · PrimeFlex · RxJS    |
| Backend    | NestJS 10 · TypeScript · Passport.js           |
| Database   | PostgreSQL 16 · TypeORM                        |
| Auth       | JWT (RS256) · Role-Based Access Control        |
| DevOps     | Docker · Docker Compose · Nginx                |
| Docs       | Swagger / OpenAPI 3.0                          |

## Features

- **Authentication & Authorization** — JWT-based auth with RBAC (Admin, Manager, Developer)
- **Project Portfolio** — Full project lifecycle from planning to completion with budget tracking
- **Task Management** — Kanban board with drag-and-drop, priority levels, and time logging
- **Team Management** — User provisioning, role assignment, and workload visibility
- **Analytics Dashboard** — KPI cards, burn-down charts, velocity metrics, and status breakdowns
- **API Documentation** — Interactive Swagger UI at `/api/docs`
- **Containerized** — One-command deployment with Docker Compose

## Architecture

```
nexuspm/
├── backend/          # NestJS REST API
│   └── src/
│       ├── auth/     # JWT auth, Passport strategies, RBAC guards
│       ├── users/    # User entity, CRUD, role management
│       ├── projects/ # Project entity, lifecycle management
│       ├── tasks/    # Task entity, Kanban logic
│       └── common/   # Interceptors, filters, decorators, enums
└── frontend/         # Angular 17 SPA
    └── src/app/
        ├── core/     # Models, services, guards, interceptors
        ├── layout/   # Shell: sidebar, topbar, main layout
        ├── features/ # Dashboard, projects, tasks, users (lazy-loaded)
        └── shared/   # Reusable components and pipes
```

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 16 (or use Docker)

### With Docker (Recommended)

```bash
git clone https://github.com/YOUR_USERNAME/nexuspm.git
cd nexuspm
cp .env.example .env          # Edit JWT_SECRET
docker compose up -d
```

App available at:
- **Frontend**: http://localhost
- **API**: http://localhost:3000/api/v1
- **Swagger**: http://localhost:3000/api/docs

### Local Development

**Backend:**

```bash
cd backend
cp .env.example .env          # Configure database credentials
npm install
npm run start:dev
```

**Frontend:**

```bash
cd frontend
npm install
npm start
```

### Seed Data

```bash
cd backend
npm run seed
```

Default admin credentials:
- Email: `admin@nexuspm.io`
- Password: `Admin@12345`

## API Reference

Full OpenAPI documentation is available at `http://localhost:3000/api/docs` when the backend is running.

Key endpoints:

| Method | Endpoint                  | Description              | Auth    |
|--------|---------------------------|--------------------------|---------|
| POST   | /api/v1/auth/login        | Obtain JWT token         | Public  |
| POST   | /api/v1/auth/register     | Create account           | Public  |
| GET    | /api/v1/projects          | List all projects        | JWT     |
| POST   | /api/v1/projects          | Create project           | Manager |
| GET    | /api/v1/tasks             | List tasks               | JWT     |
| PATCH  | /api/v1/tasks/:id/status  | Update task status       | JWT     |
| GET    | /api/v1/users             | List users               | Admin   |

## Environment Variables

```env
# Backend .env
NODE_ENV=development
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=nexuspm
DB_USER=nexuspm_user
DB_PASS=nexuspm_pass

JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:4200
```

## License

MIT — see [LICENSE](LICENSE) for details.
