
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

## ⚠️ WIP Issue 7: NGINX Reverse Proxy Not Serving Frontend/Backend

**Symptoms:**  
- `http://localhost/` showed default “Welcome to nginx!” page instead of frontend.  
- `http://localhost/api/health` returned `404` or `502 Bad Gateway`.  
- `nginx.conf` reverted to default despite template and entrypoint script setup.

**Suspected Cause:**  
NGINX did not apply the `nginx.conf.template` after `envsubst`. Entrypoint may have been overridden or build context misconfigured. Possible that `Dockerfile` ENTRYPOINT clashed with `docker-compose.yml` entrypoint.

**Status:**  
🚧 Still being debugged. Temporary workaround: disabling reverse proxy and directly accessing frontend/backend on ports 3000/3001.

**Next Steps:**  
- Isolate and validate NGINX image separately.  
- Reconfirm template substitution and mount correctness.  
- Reintroduce after fixing `nginx.conf` generation inside container.


---

## ✅ Other Improvements Made

- Added `"type": "module"` to `package.json` to fix ESM warning
- Updated Dockerfiles to reflect correct build contexts and scripts
- Ensured `CMD ["npm", "start"]` is valid for both frontend and backend
- Standardized `.env` handling and port troubleshooting steps

---
