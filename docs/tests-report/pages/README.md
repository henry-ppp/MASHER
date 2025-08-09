# UI Page Tests Overview

This document describes the **UI tests** for core application pages located directly in `src/tests/ui/pages/`. These tests ensure that each main page of the application renders correctly and displays the expected UI elements.

## What is tested here?

- **Page Rendering:**  
  Each main application page renders without errors.
- **Unique Headings/Labels:**  
  The presence of unique headings, labels, or messages that identify each page.
- **Navigation Mocks:**  
  Proper mocking of Next.js navigation hooks (`usePathname`, `useRouter`, `useSearchParams`) to ensure tests run in isolation.
- **Edge Cases:**  
  Pages handle missing or default data gracefully.

## Test Files

- `AdminPage.test.tsx` — Tests the admin page.
- `DashboardPage.test.tsx` — Tests the dashboard page.
- `ForgotPasswordPage.test.tsx` — Tests the forgot password page.
- `InstructorPage.test.tsx` — Tests the instructor page.
- `LoginPage.test.tsx` — Tests the login page.
- `ProfilePage.test.tsx` — Tests the profile page.
- `RegisterPage.test.tsx` — Tests the registration page.
- `SeedPage.test.tsx` — Tests the seed data page.
- `TASchedulerPage.spec.tsx` — Tests the TA scheduler dashboard page (spec file).
- `TASchedulerPage.test.tsx` — Tests the TA scheduler dashboard page (test file).

## Typical Test Structure

Each UI page test usually:
- Renders the page/component using a test renderer (e.g., React Testing Library).
- Mocks Next.js navigation hooks as needed.
- Asserts that a unique heading, label, or element is present.
- Optionally checks for the presence of buttons, forms, or other interactive elements.
- Handles edge cases (e.g., missing data, default states).

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/ui/pages
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests do not require a backend or database connection. They rely on proper mocking of navigation and any required context providers.