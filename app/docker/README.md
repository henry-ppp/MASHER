# 🐳 Dockerized Setup – TA Allocation System

This project uses Docker to containerize both the **Next.js full-stack application** and **PostgreSQL database**. The setup ensures consistent environments across all team members' machines.

---

## 📦 Tech Stack
- **Frontend + Backend**: Next.js (React, API Routes)
- **Database**: PostgreSQL
- **ORM**: Drizzle
- **DevOps**: Docker, Docker Compose

---

## ⚙️ Setup Instructions

### Assumptions

- Repository is cloned

---

### 1. Create a `.env` File

Create a `.env` file in the root (next to `docker-compose.yml`) with:


```env
# If port 3000 is busy, change this to 3001, 3002, etc.
HOST_PORT=3000
```
 If port 3000 is already in use (e.g. by another app), Docker will fail to start.
 To check if it's in use:
```
- Windows: run `netstat -ano | findstr :3000`
```
```
- macOS/Linux: run `lsof -i :3000` 
```

# If it is, change HOST_PORT to 3001, 3002, etc.
HOST_PORT=3000


> ✅ Refer to `.env.example` for the template.

---

### 2. Start the Containers

```bash
docker-compose up --build
```

The app will be available at:
```
http://localhost:<HOST_PORT>
```

---

## 🧪 Test the Setup

- ✅ Open the browser → `http://localhost:<HOST_PORT>`
- ✅ You should see: `"Hello from Dockerized Next.js!"`

To test DB:
```bash
docker exec -it team-12-capstone-masher-db-1 psql -U postgres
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