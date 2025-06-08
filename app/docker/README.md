# 🐳 Dockerized Setup – TA Allocation System

This document is a comprehensive guide to set up your Docker environment to containerize both the **Next.js full-stack application** and **PostgreSQL database**. The setup ensures consistent environments across all team members' machines.

---

## 📦 Tech Stack
- **Frontend + Backend**: Next.js (React, API Routes)
- **Database**: PostgreSQL
- **ORM**: Drizzle
- **DevOps**: Docker, Docker Compose

---

## ⚙️ Setup Instructions


### 1. Create a `.env` File

Make a copy of the `.env.example` file in the root directory and rename it to `.env`.

**Ensure that you add this file to .gitignore if its not already there.**

This file contains the port numbers and other environment variables for each service (frontend, backend, and database). Each service runs on a unique port on your local machine.  
If any port is unavailable, the respective service will fail to start. To fix this, increment the port number by one and try again.

```env
# If port 3000 is busy, change this to 3001 and try again.
FRONTEND_PORT=3000
```
 If port 3000 is already in use (e.g. by another app), Docker will fail to start.
 To check if any one port in use, run the following command on your terminal.
 - Windows
```
 netstat -ano | findstr :[PORT_NUMBER]
```
- macOS/Linux:
```
lsof -i :[PORT_NUMBER]
```

### 2. Start the Containers 
might need to change docker file name from DockerFile to Dockerfile before this

Run the following command on your terminal
```bash
docker-compose up --build
```
This command builds the Docker images (if needed) and starts the containers. You should see dependencies being installed and logs from each service (frontend, backend, database) in your terminal.

## 3. Test the Setup
### Frontend
Go to your local browser and search the following

```
http://localhost:3000
```
- You should see: "Hello from Dockerized Next.js!"

### Backend
```
http://localhost:3001
```
- You should see: "Hello from Dockerized backend!"

*If you changed the port number for any in your .env file then use that portnumber instead.*


### Database:
``` 
docker exec -it postgres_db psql -U postgres
```
- You should be able to access the postgres interactive shell

Sample commands to try:
    List databases
    ```
    \l
    ```
    , List all tables: 
    ```
    \dt
    ```

---

## 🧱 Prisma + Database Setup

1. Define models in `app/prisma/schema.prisma`
2. Apply migrations:

```bash
docker-compose exec app npx prisma migrate dev --name init
```

3. Optional: open Prisma Studio

```bash
docker-compose exec app npx prisma studio
```

---

## 🧼 Tear Down

To stop and clean up containers:

```bash
docker-compose down
```

Data is persisted in a Docker volume (`pgdata`) and won’t be lost.

---

## 💡 Tips

- If port `3000` is busy, just change `HOST_PORT` in `.env`
- Don’t commit your personal `.env`; only `.env.example` is versioned
- Use `docker-compose logs -f` to stream logs

---

For help, reach out to Saad

### File structure
```
.
├── docker-compose.yml
├── .env.example
├── app/
│   ├── backend/
│   │   ├── app/
│   │   │   └── index.js
│   │   ├── drizzle/
│   │   ├── package.json
│   │   ├── package-lock.json
│   │   └── public/
│   ├── frontend/
│   │   ├── pages/
│   │   ├── public/
│   │   ├── package.json
│   │   ├── package-lock.json
│   ├── docker/
│   │   ├── backend/Dockerfile
│   │   ├── frontend/Dockerfile
│   │   └── nginx/nginx.conf
│   └── db/
│       └── init.sql 

```