# TA-Assigning Page Tests Overview

This document describes the **UI tests** for the TA-Assigning pages located in `src/tests/ui/pages/TA-assigning/`. These tests ensure that the TA assignment workflow pages render correctly, display the expected UI elements, and support the assignment process for TAs to courses.

## What is tested here?

- **Page Rendering:**  
  Each TA-Assigning page renders without errors.
- **Unique Headings/Labels:**  
  The presence of unique headings, labels, or messages that identify each TA-Assigning page.
- **Assignment Workflow:**  
  Ensures that assignment-related UI elements (e.g., course lists, TA lists, assignment buttons) are present and function as expected.
- **Navigation Mocks:**  
  Proper mocking of Next.js navigation hooks (`usePathname`, `useRouter`, `useSearchParams`) to ensure tests run in isolation.
- **Edge Cases:**  
  Pages handle missing or default data gracefully.

## Test Files

- `TAAssigningPage.test.tsx` — Tests the main TA-Assigning dashboard or overview page.
- `[courseId]/TAAssigningCoursePage.test.tsx` — Tests the TA-Assigning page for a specific course (if present).
- *(Add or remove files as appropriate for your project.)*

## Typical Test Structure

Each TA-Assigning page test usually:
- Renders the page/component using a test renderer (e.g., React Testing Library).
- Mocks Next.js navigation hooks as needed.
- Asserts that unique headings, labels, or assignment-related elements are present.
- Optionally simulates user actions such as assigning a TA to a course.
- Handles edge cases (e.g., no TAs available, no courses listed).

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/ui/pages/TA-assigning
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests do not require a backend or database connection. They rely on proper mocking of navigation and any required context providers.