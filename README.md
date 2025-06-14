# Team 12 Capstone Project

## 📁 Project Structure

```
.
├── src/                    # Main application directory
│   ├── app/                # Next.js App Router
│   ├── components/         # React components
│   ├── styles/             # CSS and styling files
│   ├── lib/                # Utility functions and shared code
│   ├── db/                 # Database related code
│   ├── drizzle/            # Database schema and migrations
│   ├── nginx/              # Nginx configuration
│   └── package.json        # Application dependencies
├── .github/                # GitHub Actions workflows
├── docs/                   # Project documentation
├── test/                   # Test files
└── tools/                  # Development and deployment tools
```

> **Note:** All application code lives in the `src/` directory. The root directory contains project-wide configuration and documentation.

## 🛡️ Local Pre-push CI Checks (Husky)

Husky hooks are automatically set up when you run `npm install` in the `src` directory. This will:
- Install and configure Husky
- Set up pre-push hooks that run formatting, lint, type-check, and tests
- Set up pre-commit hooks for code formatting

If any check fails, your push will be blocked until you fix the issues.

> **Note:** The hooks are automatically installed when you run `npm install` in the `src` directory. No manual setup is required.

## ⚠️ Important Note About npm/npx Commands
**IMPORTANT**: All `npm` and `npx` commands must be run from the `src/` directory. Running these commands from the root directory will not work as expected.

To run npm/npx commands:
```bash
cd src
npm <command>
# or
npx <command>
```

