# Academic Profile Tests Overview

This directory contains **UI and workflow tests** for the Academic Profile step of the TA Application process, located in `src/tests/application-workflow/academic-profile/`. These tests ensure that the academic profile form renders correctly, validates input, and integrates properly with the overall application workflow.

## What is tested here?

- **Form Rendering:**  
  The Academic Profile form displays all required fields and headings.
- **Input Validation:**  
  Ensures that required fields enforce validation rules (e.g., cannot submit with missing or invalid data).
- **Data Handling:**  
  Tests that user input is correctly captured and passed to the application state/store.
- **Navigation:**  
  Verifies that users can proceed to the next step only when the form is valid.
- **Edge Cases:**  
  Handles cases where data is missing, incomplete, or in an unexpected format.

## Test Files

- `AcademicProfileForm.test.tsx` — Tests the rendering, validation, and submission of the Academic Profile form.
- `AcademicProfileStep.test.tsx` — (If present) Tests the integration of the Academic Profile step within the multi-step application workflow.

## Typical Test Structure

Each academic profile test usually:
- Renders the Academic Profile form or step using a test renderer.
- Mocks any required navigation or context providers.
- Simulates user input and form submission.
- Asserts that validation errors appear for missing/invalid data.
- Checks that valid submissions update the application state and allow navigation to the next step.

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/application-workflow/academic-profile
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests are UI-focused and do not require a backend or database connection. They rely on proper mocking of navigation and any required context or state management.
