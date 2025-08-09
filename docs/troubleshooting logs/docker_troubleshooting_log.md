# 🐳 Docker Troubleshooting Log

This document summarizes all major issues encountered during the Docker setup for the TA Allocation System and their respective resolutions.

---

## ❌ Issue 1: `Dockerfile` Not Found

**Error:**

```
failed to solve: failed to read dockerfile: open Dockerfile: no such file or directory
```

**Fix:**  
Ensure the Dockerfile is named exactly `Dockerfile` (case-sensitive). Previously it was mistakenly named `DockerFile`.

---

## ❌ Issue 2: Missing `package.json` During Build

**Error:**

```
failed to solve: failed to compute cache key: "/package.json": not found
```

**Fix:**  
Confirmed the backend `package.json` and `package-lock.json` were not in the same directory as the Docker build context. Ensured they exist in the right directory (`./app/backend`) and matched the Docker build context.

---

## ❌ Issue 3: Missing `"build"` Script

**Error:**

```
npm ERR! Missing script: "build"
```

**Fix:**  
Updated the backend `package.json` with:

```json
"scripts": {
  "start": "node index.js",
  "dev": "nodemon index.js",
  "lint": "eslint ."
}
```

Also removed the unused `RUN npm run build` command from the Dockerfile if not needed.

---

## ❌ Issue 4: Port 3001 Already in Use

**Error:**

```
Bind for 0.0.0.0:3001 failed: port is already allocated
```

**Fix:**  
Identified existing process using port 3001 via:

```bash
netstat -ano | findstr :3001   # on Windows
```

Killed the process or changed the port in the `.env` file.

---

## ❌ Issue 5: Backend Running JSX Code

**Error:**

```
SyntaxError: Unexpected token '<'
```

**Fix:**  
Accidentally used frontend JSX file as backend entry point. Corrected backend `index.js` to proper Express code.

---

## ❌ Issue 6: Postgres DB Crash Loop (`pg_filenode.map` missing)

**Symptoms:**
Postgres continuously restarting with logs indicating missing system files.

**Fix:**  
Deleted corrupted volume and restarted containers:

```bash
docker compose down -v
docker compose up --build
```

## ❌ Issue 7: NGINX Reverse Proxy Not Serving Frontend/Backend

**Symptoms:**

- `http://localhost/` showed default “Welcome to nginx!” page instead of frontend.
- `http://localhost/api/health` returned `404` or `502 Bad Gateway`.
- `nginx.conf` reverted to default despite template and entrypoint script setup.

**Suspected Cause:**  
NGINX did not apply the `nginx.conf.template` after `envsubst`. Entrypoint may have been overridden or build context misconfigured. Possible that `Dockerfile` ENTRYPOINT clashed with `docker-compose.yml` entrypoint.

**Status:**  
Fixed reverse proxy works fine

**Next Steps:**

- Isolate and validate NGINX image separately.
- Reconfirm template substitution and mount correctness.
- Reintroduce after fixing `nginx.conf` generation inside container.

---

## ❌ Issue 8: Drizzle ORM Failing to Connect to PostgreSQL

**Symptoms:**

- `npx drizzle-kit push` threw errors like `getaddrinfo ENOTFOUND db` or `The server does not support SSL connections`.
- Later, `ZodError` complaints about missing `dialect` and improperly set `driver`.
- CLI could not locate the correct `drizzle.config.ts` due to incorrect paths or missing env values.

**Root Causes:**

- Missing `dialect` field in `drizzle.config.ts` (`postgresql` required).
- `.env` file lacked explicit DB credentials (`DB_HOST`, `DB_USER`, etc.) needed when using individual fields instead of a single `DATABASE_URL`.
- Running Drizzle CLI from host instead of within Docker, so `db` hostname was undefined (`db` works inside Docker network, not from host machine).
- SSL default mismatch between Drizzle and local Postgres (Docker).

**Fixes Applied:**

- Added `dialect: 'postgresql'` to `drizzle.config.ts`.
- Introduced `.env` keys: `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`.
- Ran `drizzle-kit push` from inside the `drizzle` container to ensure Docker DNS resolves `db`.
- Updated `.env.example` to reflect new required values.
- Disabled SSL in local development to match Docker’s default Postgres config.

**Status:**  
✅ Confirmed working after applying schema and running migrations. CLI outputs `[✓] Pulling schema from database...` and `[i] No changes detected`.

**Notes:**

- Future migration plans should use Dockerized CLI or set `DB_HOST=localhost` for local runs.
- Use `DATABASE_URL_DOCKER` for internal container operations.

---

## 🔄 Resolved Issue 9: Dependency Mismatch & Fullstack Architecture Misalignment

**Symptoms:**

- Initial Docker setup included separate `frontend`, `backend`, and `drizzle` containers, but `frontend` only had Drizzle-related packages.
- Running `npm run build` in frontend failed with: `npm ERR! Missing script: "build"`
- Overall file structure did not align with the declared **Next.js fullstack** architecture in our tech stack.

**Root Causes:**

- Mislabeling: the supposed "frontend" was actually a standalone Drizzle setup with no UI logic.
- Project drifted from original design—Next.js API Routes intended to serve as backend were incorrectly split into separate containers.
- Tech stack documentation declared “fullstack Next.js app with API Routes” but implementation followed outdated FE/BE separation.

**Fixes Applied:**

- Reorganized project into a **true fullstack Next.js app** under `/app/fullstack`.
- Merged frontend and backend logic (API Routes) into one unified container.
- Rewrote Dockerfile to build and serve the unified Next.js app.
- Relocated Drizzle into `/app/drizzle` for isolated ORM logic and CLI usage.
- Removed obsolete backend directory and updated all Docker contexts and paths accordingly.
- Updated `docker-compose.yml`, `.env.example`, and `Docker-setup.md` to reflect the new structure.

**Status:**  
✅ Final structure aligned with our intended stack: Next.js (UI + API), PostgreSQL, Drizzle, and NGINX.  
Team members confirmed setup consistency and reproducibility via `docker compose up --build`.

**Notes:**

- Going forward, validate package.json contents against tech stack early.
- Avoid splitting Next.js backend unless planning microservices.

---

## ❌ Issue 10: Module Not Found even though it is in package.json

**Symptoms:**

- Application build fails with:
  ```
  ./lib/ta-workflow/useTAApplicationStore.ts:2:1
  Module not found: Can't resolve 'zustand'
  > 2 | import { create } from "zustand";
    | ^
  ```
- Error occurs even though `zustand` is listed in `package.json` dependencies.

**Root Causes:**

- `node_modules` folder inside the container did not contain `zustand`.
- Possible conflict due to multiple `node_modules` folders in project directories.
- Docker volume mount may have overwritten container's `node_modules` with an empty or outdated host folder.
- Docker image may have been built before `zustand` was added to `package.json`.

**Fixes Applied:**

- Deleted all `node_modules` folders inside project directories (especially in `/src`).
- Rebuilt Docker containers with:
  ```
  docker-compose down -v
  docker-compose build --no-cache
  docker-compose up
  ```
- Ensured only Docker-managed `node_modules` is used via volume in `docker-compose.yml`.

**Status:**  
✅ Application now resolves `zustand` correctly and builds without module errors.

**Notes:**

- Always remove local `node_modules` in source directories before using Docker volumes.
- Rebuild Docker images after adding new dependencies to `package.json`.

---
