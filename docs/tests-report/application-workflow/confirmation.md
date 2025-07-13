# Confirmation Tests Overview

This file documents **UI and workflow tests** for the Confirmation step of the TA Application process, located in `src/tests/application-workflow/confirmation/`. These tests ensure that the confirmation page renders correctly, displays a summary of the application, and allows users to submit or review their application before final submission.

## What is tested here?

- **Page Rendering:**  
  The Confirmation page displays all relevant application data and headings.
- **Summary Display:**  
  Ensures that user-entered data from previous steps is summarized accurately.
- **Submission Handling:**  
  Tests that the application can be submitted from this step and that submission triggers the correct actions.
- **Navigation:**  
  Verifies that users can go back to previous steps or proceed to submission as appropriate.
- **Edge Cases:**  
  Handles cases where data is missing, incomplete, or in an unexpected format.

## Test Files

- `ConfirmationPage.test.tsx` — Tests the rendering, summary display, and submission of the Confirmation page.
- `ConfirmationStep.test.tsx` — (If present) Tests the integration of the Confirmation step within the multi-step application workflow.

## Typical Test Structure

Each confirmation test usually:
- Renders the Confirmation page or step using a test renderer.
- Mocks any required navigation or context providers.
- Asserts that a summary of user data is displayed.
- Simulates user actions such as submitting the application or navigating back.
- Checks that submission triggers the correct state changes or API calls.

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/application-workflow/confirmation
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests are UI-focused and do not require a backend or database connection. They rely on proper mocking of navigation and any required context or state management.
