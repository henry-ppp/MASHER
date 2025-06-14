# TA Allocation System - Next.js Application

This directory contains the main Next.js application for the TA Allocation System. The application uses the App Router pattern and is containerized with Docker.

## 🚀 Quick Start

1. **Install Dependencies**

   ```bash
   # Make sure you're in the app directory
   cd app

   # Install all dependencies
   npm install
   ```

2. **Available Scripts**

   ```bash
   # Development server
   npm run dev

   # Build for production
   npm run build

   # Start production server
   npm run start

   # Lint code
   npm run lint

   # Database migrations
   npm run drizzle:generate  # Generate new migrations
   npm run drizzle:push     # Push schema changes to database
   ```

## 📁 Project Structure

```
app/
├── app/              # Next.js App Router
│   ├── page.tsx     # Home page
│   ├── layout.tsx   # Root layout
│   └── globals.css  # Global styles
├── public/          # Static assets
├── styles/          # Additional CSS
├── drizzle/         # Database schema and migrations
│   ├── schema.ts
│   ├── drizzle.config.ts
│   └── migrations/
└── package.json     # Project dependencies and scripts
```

## 🔧 Development

- **Environment Variables**: Copy `.env.example` to `.env` in the root directory
- **Database**: Uses PostgreSQL with Drizzle ORM
- **Styling**: Tailwind CSS for utility-first styling
- **TypeScript**: Strict mode enabled for better type safety

## 🐳 Docker

The application is containerized using Docker for consistent development and deployment environments. This setup includes:

### Components

- **Next.js Container**: Runs the web application
- **PostgreSQL Container**: Database server
- **Nginx Container**: Reverse proxy for routing and SSL

### Benefits

- **Consistent Environment**: Same setup across all development machines
- **Isolated Services**: Each component runs in its own container
- **Easy Setup**: No need to install PostgreSQL or Node.js locally
- **Production-like**: Development environment mirrors production

### Usage

```bash
# Start all services
docker compose up --build

# Start in detached mode
docker compose up -d

# View logs
docker compose logs -f

# Stop all services
docker compose down

# Rebuild specific service
docker compose up --build app
```

### Development Workflow

1. Make code changes in the `app` directory
2. Docker automatically rebuilds the Next.js container
3. Changes are reflected in the browser at `http://localhost`
4. Database persists between restarts (unless volumes are removed)

### Important Notes

- The application is accessible at `http://localhost`
- Database data persists in a Docker volume
- Environment variables are managed through `.env` files
- Nginx handles routing and SSL termination

## 📝 Notes

- All dependencies are managed in `package.json` at the app root
- Database migrations should be run using the npm scripts
- The application uses the App Router pattern (Next.js 13+)
- Server Components are used by default for better performance

## 🛡️ Local Pre-push CI Checks (Husky)

To make sure your code passes all checks before pushing, set up Husky hooks from the root of the project (where the .git folder is):

```sh
npx husky install
npx husky add .husky/pre-push "cd src && npm run pre-push"
```

This will:

- Set up Husky in the correct place
- Add a pre-push hook that runs formatting, lint, type-check, and tests before every push (from the src directory)

If any check fails, your push will be blocked until you fix the issues.

**All teammates should run this once after cloning the repo!**

> **Note:**
> The previous one-liner did not work because it installed Husky hooks in the wrong directory. Always run the above commands from the root of the repository.
