# Previous Experience Tests Overview

This document describes the **UI and workflow tests** for the Previous Experience step of the TA Application process. The relevant tests are located in `src/tests/application-workflow/previous-experience/`. These tests ensure that the previous experience form renders correctly, validates user input, and integrates properly with the overall application workflow.

## What is tested here?

- **Form Rendering:**  
  The Previous Experience form displays all required fields and headings.
- **Input Validation:**  
  Ensures that required fields enforce validation rules (e.g., cannot submit with missing or invalid data).
- **Data Handling:**  
  Tests that user input is correctly captured and passed to the application state/store.
- **Navigation:**  
  Verifies that users can proceed to the next step only when the form is valid.
- **Edge Cases:**  
  Handles cases where data is missing, incomplete, or in an unexpected format.

## Test Files

- `PreviousExperienceForm.test.tsx` — Tests the rendering, validation, and submission of the Previous Experience form.
- `PreviousExperienceStep.test.tsx` — (If present) Tests the integration of the Previous Experience step within the multi-step application workflow.

## Typical Test Structure

Each previous experience test usually:
- Renders the Previous Experience form or step using a test renderer.
- Mocks any required navigation or context providers.
- Simulates user input and form submission.
- Asserts that validation errors appear for missing/invalid data.
- Checks that valid submissions update the application state and allow navigation to the next step.

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/application-workflow/previous-experience
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests are UI-focused and do not require a backend or database connection. They rely on proper mocking of navigation and any required context or state management.