# OrthoCare Clinic

Dockerized full-stack orthopedic case intake project built with:

- React + Vite frontend
- Node.js + Express backend
- SQL Server database
- JWT authentication

## Features

- Multi-page frontend with:
  - Home page
  - Registration page
  - Login page
  - Orthopedic cases cards page
  - Case details page
  - Create/edit case form page
- SQL Server-backed data flow
- Full REST API for orthopedic cases:
  - `GET /api/cases`
  - `GET /api/cases/:id`
  - `POST /api/cases`
  - `PUT /api/cases/:id`
  - `DELETE /api/cases/:id`
- JWT authentication:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- Protected case routes
- Seeded demo user and demo orthopedic cases

## Docker Run

From the project root:

```bash
docker compose up --build
```

Then open:

- Frontend: `http://localhost:5173`
- Backend health check: `http://localhost:5000/api/health`

## Demo Login

- Email: `demo@orthocare.local`
- Password: `OrthoPass123!`

## Notes

- The backend automatically creates the `OrthoClinicDB` database and required tables on startup.
- SQL Server data is stored in the Docker volume `sqlserver_data`.
- All orthopedic cases shown in the cards page come from the backend and SQL Server, not hardcoded frontend data.
