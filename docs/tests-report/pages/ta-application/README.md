# TA Application Pages Tests Overview

This document describes the **UI tests** for the TA Application workflow pages located in `src/tests/ui/pages/ta-application/`, excluding the domain selection pages. These tests ensure that each step of the TA application process renders correctly and displays the expected UI elements.

## What is tested here?

- **Page Rendering:**  
  Each TA application workflow page (e.g., basic info, academic profile, previous experience, weekly availability, confirmation, success, view application) renders without errors.
- **Unique Headings/Labels:**  
  The presence of unique headings, labels, or messages that identify each workflow step.
- **Navigation Mocks:**  
  Proper mocking of Next.js navigation hooks (`usePathname`, `useRouter`, `useSearchParams`) to ensure tests run in isolation.
- **Edge Cases:**  
  Pages handle missing or default data gracefully.

## Test Files

- `BasicInfoPage.test.tsx` — Tests the Basic Info step.
- `AcademicProfilePage.test.tsx` — Tests the Academic Profile step.
- `PreviousExperiencePage.test.tsx` — Tests the Previous Experience step.
- `WeeklyAvailabilityPage.test.tsx` — Tests the Weekly Availability step.
- `ConfirmationPage.test.tsx` — Tests the Confirmation step.
- `SuccessPage.test.tsx` — Tests the Success/Submission confirmation page.
- `ViewApplicationPage.test.tsx` — Tests the View Application page.

## Typical Test Structure

Each TA application page test usually:
- Renders the page/component using a test renderer (e.g., React Testing Library).
- Mocks Next.js navigation hooks as needed.
- Asserts that a unique heading, label, or element is present.
- Optionally checks for the presence of forms, buttons, or other interactive elements.
- Handles edge cases (e.g., missing data, default states).

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/ui/pages/ta-application
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests do not require a backend or database connection. They rely on proper mocking of navigation and any required context providers.