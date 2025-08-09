# Basic Info Tests Overview

This file documents contains **UI and workflow tests** for the Basic Info step of the TA Application process, located in `src/tests/application-workflow/basic-info/`. These tests ensure that the basic information form renders correctly, validates user input, and integrates properly with the overall application workflow.

## What is tested here?

- **Form Rendering:**  
  The Basic Info form displays all required fields and headings.
- **Input Validation:**  
  Ensures that required fields enforce validation rules (e.g., cannot submit with missing or invalid data).
- **Data Handling:**  
  Tests that user input is correctly captured and passed to the application state/store.
- **Navigation:**  
  Verifies that users can proceed to the next step only when the form is valid.
- **Edge Cases:**  
  Handles cases where data is missing, incomplete, or in an unexpected format.

## Test Files

- `BasicInfoForm.test.tsx` — Tests the rendering, validation, and submission of the Basic Info form.
- `BasicInfoStep.test.tsx` — (If present) Tests the integration of the Basic Info step within the multi-step application workflow.

## Typical Test Structure

Each basic info test usually:
- Renders the Basic Info form or step using a test renderer.
- Mocks any required navigation or context providers.
- Simulates user input and form submission.
- Asserts that validation errors appear for missing/invalid data.
- Checks that valid submissions update the application state and allow navigation to the next step.

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/application-workflow/basic-info
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests are UI-focused and do not require a backend or database connection. They rely on proper mocking of navigation and any required context or state management.
