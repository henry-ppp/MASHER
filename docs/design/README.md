## System Architecture Design
![Architecture diagram](image/architecture-design-diagram.png)
### Why We Chose This Architecture

We chose the **Layered Architecture Pattern** for the following reasons:

1. **Separation of Concerns**: Each layer has a specific role, making the system easy to maintain, test, and develop.
2. **Monolithic Yet Modular**: The use of Next.js allows for frontend and backend code to live in the same repo but in separate modules, increasing the modularity of the project.
3. **Scalability**: Each component is loosely coupled, which allows parts of the system to evolve independently or be scaled out later (e.g., convert API routes to microservices).
4. **CI/CD Compatibility**: The layered structure integrates naturally with GitHub Actions, Docker, and cloud platforms like Vercel for seamless deployment.
## Component Breakdown

### Frontend Layer

| Component       | Role |
|-----------------|------|
| **Next.js App** | Handles UI rendering (SSR/SSG), routing, and user interaction. |
| **API Calls**   | Communicates with backend API routes using HTTP. |

This layer is responsible for everything the user sees and interacts with.

---

### Reverse Proxy Layer

| Component | Role |
|-----------|------|
| **Nginx** | Acts as a reverse proxy to route incoming HTTP/HTTPS requests to the appropriate container (Frontend or Backend). Handles SSL termination, static asset caching, and request forwarding. |

This layer decouples external user access from internal service architecture. It provides a unified entry point to the system, improves performance via caching, and enhances security through request filtering and SSL termination. It also simplifies container-to-container communication by abstracting internal ports and hostnames from the public interface.

---

### Backend Layer

| Component             | Role |
|------------------------|------|
| **Next.js API Routes** | Handles server-side logic, processes requests, and implements application logic. |
| **Drizzle ORM**         | Provides type-safe access to the database. |
| **PostgreSQL DB**      | Stores persistent application data such as users, TAs, courses, and assignments. |

The backend layer includes both business logic and data management. The database is accessed exclusively through the backend and is tightly integrated via Prisma ORM.

---

### CI/CD and Deployment Layer

| Component         | Role |
|-------------------|------|
| **GitHub Actions**| Automates testing and deployment workflows. |
| **Docker**        | Packages the application for consistent deployment. |

Supports continuous integration, testing, and reliable deployment across environments.

---
