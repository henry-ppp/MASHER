# TA Application Domain Selection Pages Tests Overview

This document describes the **UI tests** for the domain selection step of the TA Application workflow, located in `src/tests/ui/pages/ta-application/domain-selection/`. These tests ensure that each domain selection page renders correctly, displays the appropriate options, and integrates properly with the overall application workflow.

## What is tested here?

- **Page Rendering:**  
  Each domain selection page (Computer Science, Mathematics, Physics, Statistics) renders without errors.
- **Unique Headings/Labels:**  
  The presence of unique headings, labels, or messages that identify each domain selection page.
- **Option Selection:**  
  Ensures that users can select their preferred domains and that selections are captured correctly.
- **Navigation Mocks:**  
  Proper mocking of Next.js navigation hooks (`usePathname`, `useRouter`, `useSearchParams`) to ensure tests run in isolation.
- **Edge Cases:**  
  Pages handle missing or default data gracefully.

## Test Files

- `ComputerScienceDomainSelectionPage.test.tsx` — Tests the Computer Science domain selection page.
- `MathDomainSelectionPage.test.tsx` — Tests the Mathematics domain selection page.
- `PhysicsDomainSelectionPage.test.tsx` — Tests the Physics domain selection page.
- `StatisticsDomainSelectionPage.test.tsx` — Tests the Statistics domain selection page.

## Typical Test Structure

Each domain selection page test usually:
- Renders the page/component using a test renderer (e.g., React Testing Library).
- Mocks Next.js navigation hooks as needed.
- Asserts that a unique heading, label, or element is present.
- Simulates user selection of domains and form submission.
- Handles edge cases (e.g., missing data, default states).

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/ui/pages/ta-application/domain-selection
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests do not require a backend or database connection. They rely on proper mocking of navigation and any required context providers.