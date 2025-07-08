# Weekly Availability Tests Overview

This document describes the **UI and workflow tests** for the Weekly Availability step of the TA Application process. The relevant tests are located in `src/tests/application-workflow/weekly-availibility/`. These tests ensure that the weekly availability form renders correctly, allows users to input their available times, and integrates properly with the overall application workflow.

## What is tested here?

- **Form Rendering:**  
  The Weekly Availability form displays all required fields, headings, and time selection options.
- **Input Handling:**  
  Ensures that users can select or input their available times and that this data is captured correctly.
- **Validation:**  
  Verifies that the form enforces any required validation rules (e.g., at least one time slot must be selected).
- **Navigation:**  
  Checks that users can proceed to the next step only when the form is valid.
- **Edge Cases:**  
  Handles cases where no availability is selected, or data is missing or in an unexpected format.

## Test Files

- `WeeklyAvailabilityForm.test.tsx` — Tests the rendering, input handling, and validation of the Weekly Availability form.
- `WeeklyAvailabilityStep.test.tsx` — (If present) Tests the integration of the Weekly Availability step within the multi-step application workflow.

## Typical Test Structure

Each weekly availability test usually:
- Renders the Weekly Availability form or step using a test renderer.
- Mocks any required navigation or context providers.
- Simulates user input for available times and form submission.
- Asserts that validation errors appear for missing/invalid data.
- Checks that valid submissions update the application state and allow navigation to the next step.

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/application-workflow/weekly-availibility
```
or, for interactive mode:
```sh
npx vitest
```

---

