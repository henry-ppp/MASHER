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

## ⚠️ Important Note About npm/npx Commands
**IMPORTANT**: All `npm` and `npx` commands must be run from the `src/` directory. Running these commands from the root directory will not work as expected.

To run npm/npx commands:
```bash
cd src
npm <command>
# or
npx <command>
```

## 🧪 Manual Pre-Push Checks

Before pushing your changes,or make a PR, it's recommended to run the following checks manually to ensure your code meets our quality standards:

```bash
cd src

# 1. Check code formatting
npm run format:check

# 2. Run linter
npm run lint

# 3. Check TypeScript types
npx tsc --noEmit

# 4. Run tests
npm test
```

Or run all checks at once:
```bash
cd src
npm run pre-push
```

If any check fails:
- `format:check` fails: Run `npm run format` to automatically fix formatting issues
- `lint` fails: Fix the linting errors shown in the output
- `tsc` fails: Fix any TypeScript type errors
- `test` fails: Fix any failing tests

> **Note:** These checks are also run in CI, so it's best to fix any issues locally before pushing.

