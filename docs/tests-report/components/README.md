# UI Component Tests Overview

This document describes the **unit and integration tests** for the reusable UI components of the project, located in `src/tests/ui/components`. These tests help ensure that each user interface component works correctly in isolation and, where relevant, when integrated with other components.

## What is tested here?

- **UI Rendering:**  
  Verifies that each component renders as expected with different props and states.
- **User Interactions:**  
  Simulates user actions (clicks, typing, etc.) and checks that the component responds appropriately.
- **Component Logic:**  
  Ensures that internal logic (such as validation, state changes, and event handling) works as intended.
- **Accessibility:**  
  Some tests may check for accessibility features, such as correct ARIA attributes or keyboard navigation.

## Typical Test File Structure

Each test file usually:
- Imports the component and necessary test utilities (e.g., React Testing Library, Vitest).
- Sets up mock data or props.
- Renders the component in a test environment.
- Asserts that the output matches expectations (using `expect`, `screen`, etc.).
- Simulates user events and checks the results.

## Example Test Files

- `ProfileButton.test.tsx` — Tests the profile button's rendering and click behavior.
- `NotificationsButton.test.tsx` — Ensures the notifications icon displays and routes correctly.
- `TARequestForm.test.tsx` — Validates the TA request form's fields, validation, and submission logic.
- `SchedulerTable.test.tsx` — Checks the scheduler table's rendering and data display.
- `ValidationErrorDisplay.test.tsx` — Ensures error messages are shown correctly.

## How to run these tests

From `src` directory, run:
```sh
npx vitest run tests/ui/components
```
or, for interactive mode:
```sh
npx vitest
```

---
