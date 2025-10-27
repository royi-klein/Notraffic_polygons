# Notraffic - Polygon Manager

A full-stack web application for drawing and managing polygons on a 1920x1080 canvas with persistent storage.

## Technology Stack

### Backend
- **Node.js + TypeScript + Express** - Chosen for superior async handling with the 5-second database delay. Node's event loop handles multiple concurrent requests efficiently without blocking, unlike Python's GIL which complicates async operations.
- **MySQL** - Relational database for polygon storage
- **Jest + Supertest** - API testing (20 tests)

### Frontend
- **React + TypeScript + Vite** - Modern, fast development
- **Canvas API** - Native polygon drawing and rendering
- **Axios** - HTTP client with request mocking for tests
- **Vitest + React Testing Library** - UI testing (21 tests)

### Infrastructure
- **Docker Compose** - Containerized services for consistent development and testing environments

## Quick Start

### Run Application
```bash
docker compose up --build
```
- Frontend: http://localhost:4173
- Backend: http://localhost:5000

### Run Tests
```bash
# All tests (backend + frontend)
docker compose -f docker-compose.test.yml up --build --abort-on-container-exit

# Backend only
docker compose -f docker-compose.test.yml up --build backend-test --abort-on-container-exit

# Frontend only
docker compose -f docker-compose.test.yml up --build frontend-test --abort-on-container-exit
```

## Features

- ✅ Draw polygons by clicking points on canvas (minimum 3 points)
- ✅ Real-time polygon rendering with background image
- ✅ Persistent storage with MySQL
- ✅ Delete polygons with confirmation
- ✅ 5-second simulated database delay (non-blocking)
- ✅ Toast notifications for user feedback
- ✅ Comprehensive test coverage (41 total tests)

## Project Structure

```
notraffic-assignment/
├── backend/              # Node.js API
│   ├── src/
│   └── tests/           # 20 API tests
├── frontend/            # React UI
│   ├── src/
│   │   ├── components/
│   │   └── tests/       # 21 UI tests
├── db/                  # MySQL init
├── docker-compose.yml   # Main services
└── docker-compose.test.yml  # Test services
```

## API Endpoints

- `GET /api/polygons` - Fetch all polygons (5s delay)
- `POST /api/polygons` - Create polygon (5s delay)
- `DELETE /api/polygons/:id` - Delete polygon (5s delay)

## Database Schema

```sql
CREATE TABLE polygons (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  points JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Development Notes

- **5-second delay** simulates slow database operations
- **Async handling** allows multiple concurrent requests without blocking
- **Docker** ensures consistent environments across dev/test/prod
- All services reset between test runs for test isolation

---
