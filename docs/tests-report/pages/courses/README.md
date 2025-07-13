# Courses Page Tests Overview

This document describes the **UI tests** for the course-related pages located in `src/tests/ui/pages/courses/`. These tests ensure that each course page renders correctly and displays the expected UI elements for its respective subject.

## What is tested here?

- **Page Rendering:**  
  Each course page (e.g., Computer Science, Mathematics, Physics, Statistics) renders without errors.
- **Unique Headings/Labels:**  
  The presence of unique headings, labels, or messages that identify each course page.
- **Navigation Mocks:**  
  Proper mocking of Next.js navigation hooks (`usePathname`, `useRouter`, `useSearchParams`) to ensure tests run in isolation.
- **Edge Cases:**  
  Pages handle missing or default data gracefully.

## Test Files

- `ComputerSciencePage.test.tsx` — Tests the Computer Science course page.
- `MathPage.test.tsx` — Tests the Mathematics course page.
- `PhysicsPage.test.tsx` — Tests the Physics course page.
- `StatisticsPage.test.tsx` — Tests the Statistics course page.

*(Add or remove files as appropriate for your project.)*

## Typical Test Structure

Each course page test usually:
- Renders the course page/component using a test renderer (e.g., React Testing Library).
- Mocks Next.js navigation hooks as needed.
- Asserts that a unique heading, label, or element is present.
- Optionally checks for the presence of course-specific content or interactive elements.
- Handles edge cases (e.g., missing data, default states).

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/ui/pages/courses
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests do not require a backend or database connection. They rely on proper mocking of navigation and any required context providers.