# Task Manager — REST API with Auth & CRUD

A full-stack task management app with JWT authentication, role-based access control, and a React frontend.

## Tech Stack

- **Backend:** Python, FastAPI, SQLAlchemy, SQLite
- **Frontend:** React (Vite), Axios
- **Auth:** JWT (python-jose), bcrypt (passlib)

## Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

API runs at `http://localhost:8000`
Swagger docs at `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

## API Endpoints

### Auth (`/api/v1/auth`)

| Method | Endpoint    | Description          | Auth Required |
|--------|-------------|----------------------|---------------|
| POST   | `/register` | Create new account   | No            |
| POST   | `/login`    | Get JWT token        | No            |
| GET    | `/me`       | Get current user     | Yes           |

### Tasks (`/api/v1/tasks`)

| Method | Endpoint      | Description           | Auth Required |
|--------|---------------|-----------------------|---------------|
| POST   | `/`           | Create task           | Yes           |
| GET    | `/`           | Get my tasks          | Yes           |
| GET    | `/{id}`       | Get single task       | Yes           |
| PUT    | `/{id}`       | Update task           | Yes           |
| DELETE | `/{id}`       | Delete task           | Yes           |
| GET    | `/admin/all`  | Get all tasks (admin) | Admin only    |

## Database Schema

### Users
| Column          | Type         | Constraints       |
|-----------------|--------------|-------------------|
| id              | Integer      | PK, auto-increment|
| username        | String(50)   | Unique, not null  |
| email           | String(100)  | Unique, not null  |
| hashed_password | String(200)  | Not null          |
| role            | String(10)   | Default: "user"   |
| created_at      | DateTime     | Auto-set          |

### Tasks
| Column      | Type         | Constraints       |
|-------------|--------------|-------------------|
| id          | Integer      | PK, auto-increment|
| title       | String(200)  | Not null          |
| description | String(500)  | Default: ""       |
| completed   | Boolean      | Default: false    |
| created_at  | DateTime     | Auto-set          |
| owner_id    | Integer      | FK -> users.id    |

## Security

- Passwords hashed with bcrypt (never stored as plain text)
- JWT tokens with 30-minute expiry
- Role-based access: regular users only see own tasks, admins see all
- Input validation via Pydantic schemas
- CORS configured for frontend origin only
- Generic login error messages (doesn't reveal if username exists)

## Scalability Notes

This project is structured to scale:

- **Database:** SQLite is used for development. Switch to PostgreSQL by changing the connection string in `database.py` — no code changes needed thanks to SQLAlchemy's ORM abstraction.
- **Modular routes:** Each resource (auth, tasks) has its own router file. Adding a new entity (e.g., projects, notes) means adding a new file in `routes/` and including it in `main.py`.
- **Caching:** For read-heavy endpoints, Redis can be added as a caching layer (e.g., cache task lists per user).
- **Containerization:** The app can be Dockerized with a simple Dockerfile for consistent deployments.
- **Load balancing:** FastAPI is async-ready. Running multiple uvicorn workers behind Nginx handles horizontal scaling.
- **API versioning:** Routes are prefixed with `/api/v1/`, allowing new API versions without breaking existing clients.
