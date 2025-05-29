## System Architecture Design
![Architecture diagram](https://github.com/UBCO-COSC499-S2025/team-12-capstone-masher/blob/architecture-design/docs/design/architecture-design-diagram.png)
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

Why here:  
This layer is responsible for everything the user sees and interacts with.

---

### Backend Layer

| Component             | Role |
|------------------------|------|
| **Next.js API Routes** | Handles server-side logic, validates data, and connects to the database. |
| **Prisma ORM**         | Interfaces with the database using type-safe queries. |

Why here:  
This layer contains core application logic and coordinates between frontend and database.

---

### Database Layer

| Component         | Role |
|-------------------|------|
| **PostgreSQL DB** | Stores persistent data such as users, TAs, courses, and assignments. |

Why here:  
Dedicated to long-term data storage, isolated from UI and logic layers.

---

### CI/CD and Deployment Layer

| Component         | Role |
|-------------------|------|
| **GitHub Actions**| Automates testing and deployment workflows. |
| **Docker**        | Packages the application for consistent deployment. |

Why here:  
Supports continuous integration, testing, and reliable deployment across environments.

---
