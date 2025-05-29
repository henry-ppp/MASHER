## System Architecture Design
![Architecture diagram](https://github.com/UBCO-COSC499-S2025/team-12-capstone-masher/blob/architecture-design/docs/design/architecture-design-diagram.png)
### Why We Chose This Architecture

We chose the **Layered Architecture Pattern** for the following reasons:

1. **Separation of Concerns**: Each layer has a specific role, making the system easy to maintain, test, and develop.
2. **Monolithic Yet Modular**: The use of Next.js allows for frontend and backend code to live in the same repo but in separate modules, increasing the modularity of the project.
3. **Scalability**: Each component is loosely coupled, which allows parts of the system to evolve independently or be scaled out later (e.g., convert API routes to microservices).
4. **CI/CD Compatibility**: The layered structure integrates naturally with GitHub Actions, Docker, and cloud platforms like Vercel for seamless deployment.
