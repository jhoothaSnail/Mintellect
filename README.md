# Mintellect

Full-stack personal finance management app with a Spring Boot backend, React/Tailwind frontend, and MySQL persistence.

## Structure

- `backend/` - Spring Boot REST API with JWT auth, JPA entities, DTOs, services, repositories, validation, and exception handling.
- `frontend/` - Vite React dashboard with Tailwind CSS, Axios API services, protected routing, charts, and responsive pages.
- `database/` - MySQL schema, seed data, procedure, and trigger scripts.

## Database

Create and seed the MySQL database:

```sql
SOURCE database/schema.sql;
SOURCE database/seed_data.sql;
SOURCE database/procedures.sql;
SOURCE database/triggers.sql;
```

Update `backend/src/main/resources/application.properties` or set environment variables if your local MySQL username or password differs from:

```properties
MYSQL_USER=root
MYSQL_PASSWORD=dps
```

## Backend

Run from `backend/`:

```bash
mvn spring-boot:run
```

The API runs at `http://localhost:8080`.

## Frontend

Run from `frontend/`:

```bash
npm install
npm run dev
```

The UI runs at `http://localhost:5173`.

Set `VITE_API_URL` if the backend is not on `http://localhost:8080`.
