# PawCare – Pet Care Management System

**PawCare** is a full-stack Software Engineering project designed to manage pet profiles, veterinary/grooming appointments, care services, and health records in a clean, modular web application.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | Angular (TypeScript) |
| **Backend** | Java Spring Boot (Maven) |
| **Database** | MySQL |
| **Communication** | RESTful APIs (JSON over HTTP) |

---

## Architecture Overview

PawCare follows a **decoupled client–server architecture**:

1. **Frontend (`frontend/`)**: An independent Angular Single-Page Application (SPA) written in TypeScript. It handles user interaction, routing, form validation, and UI state, communicating with the backend exclusively through JSON REST APIs.
2. **Backend (`backend/`)**: A standalone Java Spring Boot application managed with Maven. It exposes RESTful endpoints and follows a standard layered architecture:
   - **Controller Layer**: Handles HTTP requests, DTO validation, and JSON responses.
   - **Service Layer**: Implements core business logic and workflows.
   - **Repository Layer**: Manages database persistence using Spring Data JPA / Hibernate.
3. **Database (`database/`)**: A relational MySQL database storing structured domain data with foreign-key constraints and normalized tables.
4. **Documentation (`documentation/`)**: Software Engineering artifacts such as SRS, architecture diagrams, ER diagrams, and API specifications.

---

## Project Structure

```text
PawCare/
├── frontend/        # Angular + TypeScript client application
├── backend/         # Java Spring Boot + Maven REST API server
├── database/        # MySQL schema scripts, seed data, and DB documentation
├── documentation/   # SE project reports, diagrams, and API docs
└── README.md        # Project architecture and setup overview
```

---

## Prerequisites & Independent Deployment Setup

### Required Tools
- **Frontend**: Node.js (20+ LTS) and npm
- **Backend**: Java JDK 21 and Apache Maven (3.9+)
- **Database**: MySQL Server (8.x)

### Local Development
1. **Database**: Provision `pawcare_db` in MySQL (see `database/README.md`).
2. **Backend (`backend/`)**:
   ```zsh
   cd backend
   export DB_URL="jdbc:mysql://localhost:3306/pawcare_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
   export DB_USERNAME="pawcare_user"
   export DB_PASSWORD="your_mysql_password"
   export CORS_ALLOWED_ORIGINS="http://localhost:4200"
   mvn spring-boot:run
   ```
3. **Frontend (`frontend/`)**:
   ```zsh
   cd frontend
   npm install
   npm start
   ```
   Development builds use `src/environments/environment.development.ts` automatically.

### Independent Production Builds & Deployment
Frontend and backend live in one Git monorepo and build/deploy independently:
- **Frontend (`frontend/`)**:
  - Update `apiBaseUrl` in `frontend/src/environments/environment.ts` to point to your deployed backend URL.
  - Build static assets via `cd frontend && npm ci && npm run build` (outputs to `frontend/dist/pawcare-frontend/browser`) and deploy to any static host (Vercel, Netlify, Cloudflare Pages, or Nginx).
- **Backend (`backend/`)**:
  - Build executable JAR via `cd backend && mvn clean package` (outputs to `backend/target/pawcare-backend-0.0.1-SNAPSHOT.jar`).
  - Run with `SPRING_PROFILES_ACTIVE=prod` and inject `PORT`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `CORS_ALLOWED_ORIGINS` (matching the deployed frontend origin) via your hosting provider's environment variables (see `backend/.env.example`). Never commit real passwords or `.env` files.
