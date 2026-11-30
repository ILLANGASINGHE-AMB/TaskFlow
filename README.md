# TaskFlow – Smart Task Management System

A modern, full-stack task management application designed to help users organise tasks, manage priorities, track progress, and stay productive.

TaskFlow combines a React frontend, Node.js backend, and PostgreSQL database to provide a persistent and secure task management experience.

## ✨ Features

- **User Authentication** – User registration, login, and session-based authentication.
- **Dashboard** – View and manage tasks from a central dashboard.
- **Task Management** – Create, update, track, and delete tasks.
- **Task Status Tracking** – Organise tasks by Pending, In Progress, and Completed.
- **Priority Management** – Categorise tasks by priority.
- **Search and Filtering** – Find tasks and filter them by status.
- **Persistent Storage** – Store user accounts and tasks in PostgreSQL.
- **Responsive Interface** – Clean, modern application interface.
- **Session Persistence** – Maintain authenticated sessions across page refreshes.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | CSS, Tailwind CSS |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | Express Session, bcrypt |
| Database Sessions | connect-pg-simple |
| Validation | Zod |
| Security | Helmet, Express Rate Limit |
| Containerisation | Docker, Docker Compose |
| Web Server | Nginx |
| Deployment | AWS EC2 |
| Domain | DuckDNS |
| HTTPS | Let's Encrypt / Certbot |

## 🏗️ Project Architecture

```text
TaskFlow/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── server.js
│   │
│   ├── Dockerfile
│   ├── package.json
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── Auth.jsx
│   │   ├── api.js
│   │   ├── App.css
│   │   ├── Auth.css
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
├── database/
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js and npm
- Docker
- Docker Compose
- Git

### 1. Clone the repository

```bash
git clone https://github.com/ILLANGASINGHE-AMB/TaskFlow.git
cd TaskFlow
```

### 2. Configure environment variables

Create the required environment files based on the configuration referenced in:

- `docker-compose.yml`
- `backend/src/config/database.js`
- `backend/src/middleware/sessionMiddleware.js`

Configure your PostgreSQL connection details and a strong session secret.

**Important:** Never commit `.env` files, database passwords, session secrets, or other credentials to GitHub.

### 3. Start the backend and database

From the project root:

```bash
docker compose up -d --build
```

Check the running containers:

```bash
docker compose ps
```

### 4. Start the frontend for development

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite will display the local development URL in your terminal.

## 🔌 API Overview

The backend exposes REST API endpoints under `/api`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | Retrieve current user |
| GET | `/api/tasks` | Retrieve tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| PATCH | `/api/tasks/:id/status` | Update task status |
| DELETE | `/api/tasks/:id` | Delete a task |

Authenticated task operations are associated with the logged-in user.

## 🗄️ Database

TaskFlow uses PostgreSQL for persistent data storage.

The application maintains data for:

- User accounts
- Task records
- User authentication sessions

Docker Compose manages the database service and its persistent storage.

## ☁️ Deployment

TaskFlow is deployed on an AWS EC2 Ubuntu server.

The production architecture uses:

- **AWS EC2** – Application hosting.
- **Docker Compose** – Backend and database services.
- **Nginx** – Web server and reverse proxy.
- **DuckDNS** – Domain name management.
- **Let's Encrypt** – HTTPS certificates.

Production frontend assets are served through Nginx, while API requests are forwarded to the Express backend.

### Live Application

https://ajntaskflow.duckdns.org

## 🔐 Security Considerations

- Passwords are hashed using bcrypt.
- Authentication uses server-side sessions.
- HTTP-only session cookies are configured.
- Helmet provides HTTP security headers.
- Express Rate Limit helps protect authentication endpoints.
- Database credentials and session secrets are stored outside the source code.
- Database and backend ports should not be exposed publicly.

## 🔄 Development Workflow

To contribute or update the project:

```bash
git pull origin main
```

After making changes:

```bash
git add .
git commit -m "Describe your changes"
git push origin main
```

## 👨‍💻 Author

**ILLANGASINGHE-AMB**

GitHub: [@ILLANGASINGHE-AMB](https://github.com/ILLANGASINGHE-AMB)

Project: [TaskFlow](https://github.com/ILLANGASINGHE-AMB/TaskFlow)

---

*TaskFlow – Organise your work. Track your progress. Stay productive.*
