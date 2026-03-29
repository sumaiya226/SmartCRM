# 🚀 SmartCRM Lite — Intelligent Lead Management System

A production-grade, full-stack CRM system built with Node.js, Express, MongoDB, React, and Tailwind CSS. Features AI-powered lead scoring, automated assignment, role-based access control, workflow automation, and a real-time analytics dashboard.

---

## ✨ Features

### Backend
- **JWT Authentication** — Secure signup/login with bcrypt password hashing
- **Role-Based Access Control** — Three roles: `admin`, `manager`, `sales` with granular permissions
- **Lead Scoring Engine** — Automatic score calculation based on company, email domain, status, source, and more
- **Auto Assignment Engine** — New leads are auto-assigned to a random active sales rep
- **Workflow Engine** — Rule-based automation: follow-up scheduling, high-value alerts, conversion notifications
- **Activity Tracking** — Full timeline of calls, notes, emails, meetings, and system events per lead
- **Dashboard API** — Role-aware aggregated stats: totals, conversion rates, trends, top leads
- **Pagination + Search** — Regex search across name/email/company with `skip/limit` pagination
- **Layered Architecture** — Clean separation: Routes → Controllers → Services → Models
- **Global Error Handler** — Consistent structured error responses
- **Structured Logging** — Action-level logging across all CRM events

### Frontend
- **Login / Signup** — Role selection, demo credentials panel
- **Dashboard** — KPI cards, 6-month area chart, status pie chart, top leads, activity feed
- **Leads Table** — Search, status filter, pagination, inline score bar
- **Lead Detail** — Full info view, activity timeline, add activity form
- **User Management** — Admin-only: change roles, activate/deactivate users
- **Responsive UI** — Mobile-first design with slide-out navigation
- **Dark Theme** — Professional dark UI built with Tailwind CSS

---

## 🏗️ Architecture

```
Client (React)
    ↓  Axios + JWT
API Gateway (Express)
    ↓
Routes       → /api/auth, /api/leads, /api/activities, /api/dashboard
    ↓
Controllers  → Handle req/res, delegate to services
    ↓
Services     → Business logic: scoring, assignment, workflow, CRUD
    ↓
Models       → Mongoose schemas: User, Lead, Activity
    ↓
Database     → MongoDB Atlas / Local
```

### Middleware Stack
```
Request → CORS → JSON parser → Morgan logger
       → authenticate (JWT verify)
       → authorize (role check)
       → Controller
       → errorHandler (global)
```

---

## 📁 Folder Structure

```
smartcrm/
├── backend/
│   └── src/
│       ├── config/
│       │   └── database.js          # MongoDB connection
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── leadController.js
│       │   ├── activityController.js
│       │   └── dashboardController.js
│       ├── services/
│       │   ├── authService.js       # Auth + user management
│       │   ├── leadService.js       # Scoring + assignment + workflow + CRUD
│       │   ├── activityService.js
│       │   └── dashboardService.js  # Aggregated analytics
│       ├── models/
│       │   ├── User.js
│       │   ├── Lead.js
│       │   └── Activity.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── leadRoutes.js
│       │   ├── activityRoutes.js
│       │   └── dashboardRoutes.js
│       ├── middleware/
│       │   ├── authMiddleware.js    # authenticate + authorize
│       │   └── errorMiddleware.js  # global error handler + 404
│       ├── utils/
│       │   ├── errorUtils.js
│       │   ├── responseUtils.js
│       │   └── logger.js
│       └── server.js
│
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── LoginPage.js
│       │   ├── SignupPage.js
│       │   ├── DashboardPage.js
│       │   ├── LeadsPage.js
│       │   ├── LeadDetailPage.js
│       │   └── UsersPage.js
│       ├── components/
│       │   ├── AuthContext.js       # React auth context + hooks
│       │   ├── Layout.js            # Sidebar + topbar shell
│       │   └── LeadFormModal.js     # Create/edit modal
│       ├── services/
│       │   └── api.js               # Axios instance + all API calls
│       ├── App.js                   # Routes + protected routes
│       └── index.css                # Tailwind + custom classes
│
└── README.md
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/signup` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, get JWT |
| GET | `/api/auth/me` | Auth | Get current user |
| GET | `/api/auth/users` | Admin | List all users |
| PATCH | `/api/auth/users/:id/role` | Admin | Update user role |
| PATCH | `/api/auth/users/:id/toggle` | Admin | Toggle user active status |

### Leads
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/leads` | Auth | Create lead (auto-score + auto-assign) |
| GET | `/api/leads?page=1&limit=10&search=abc&status=new` | Auth | List leads with pagination/search |
| GET | `/api/leads/:id` | Auth | Get single lead |
| PUT | `/api/leads/:id` | Auth | Update lead (rescores) |
| DELETE | `/api/leads/:id` | Admin/Manager | Delete lead + activities |

### Activities
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/activities` | Auth | Log activity for a lead |
| GET | `/api/activities/:leadId` | Auth | Get lead's activity timeline |

### Dashboard
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/dashboard` | Auth | Role-aware stats, trends, top leads |

---

## 🤖 Lead Scoring Rules

| Condition | Points |
|-----------|--------|
| Status = `new` | +20 |
| Status = `qualified` | +15 |
| Status = `lost` | -10 |
| Company provided | +10 |
| Source = `referral` | +10 |
| Phone provided | +5 |
| Email contains `gmail` | +5 |

Score is recalculated automatically on create and update.

---

## ⚡ Workflow Automation Rules

| Trigger | Action |
|---------|--------|
| Lead created/updated with status `new` | Log "Follow-up scheduled" + system activity |
| Lead status set to `converted` | Log "Conversion alert" + system activity |
| Lead score ≥ 30 | Log "High-value lead detected" notification |

---

## 🔐 Role Permissions

| Permission | Admin | Manager | Sales |
|-----------|-------|---------|-------|
| View all leads | ✅ | ✅ | ❌ (own only) |
| Create leads | ✅ | ✅ | ✅ |
| Update leads | ✅ | ✅ | ✅ (own only) |
| Delete leads | ✅ | ✅ | ❌ |
| Manage users | ✅ | ❌ | ❌ |
| View full dashboard | ✅ | ✅ | ❌ (own data) |

---

## 🛠️ How to Run

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env: set MONGODB_URI and JWT_SECRET
npm install
npm run dev     # or: npm start
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

The frontend proxies `/api` requests to `http://localhost:5000` automatically (via `"proxy"` in `package.json`).

### Demo Users (seed manually or create via /signup)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@smartcrm.com | admin123 |
| Manager | manager@smartcrm.com | manager123 |
| Sales | sales@smartcrm.com | sales123 |

### Quick Seed Script
Create users by hitting `/api/auth/signup` three times with the credentials above (role: admin/manager/sales).

---

## 🔧 Environment Variables

### Backend `.env`
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smartcrm
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

### Frontend `.env` (optional)
```
REACT_APP_API_URL=/api
```

---

## 📸 Screenshots

| Page | Description |
|------|-------------|
| `[Login]` | Dark login page with demo credentials panel and feature highlights |
| `[Dashboard]` | KPI cards + area chart + pie chart + top leads + activity feed |
| `[Leads Table]` | Searchable, filterable leads table with score bars and status badges |
| `[Lead Detail]` | Full lead info + activity timeline + log activity form |
| `[Users]` | Admin user management with inline role editor and status toggle |

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| API Framework | Express.js |
| Database | MongoDB + Mongoose |
| Authentication | JWT + bcryptjs |
| Frontend | React 18 |
| HTTP Client | Axios |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| Routing | React Router v6 |

---

## 🎯 Interview Highlights

- **Clean Architecture**: Every file has a single responsibility. Controllers only handle HTTP. Services contain all business logic. Models define schema only.
- **Scalable Patterns**: Services are injectable, middleware is composable, and the scoring/workflow engines are separate modules that can be swapped or extended.
- **Security Best Practices**: Passwords hashed with bcrypt (cost 12), JWT stored client-side, routes protected by middleware, role validation at service layer.
- **Production Readiness**: Structured error handling, centralized logging, environment config, MongoDB indexes for search performance.
