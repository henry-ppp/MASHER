# Domain Selection Tests Overview

This document describes the **UI and workflow tests** for the Domain Selection step of the TA Application process. The relevant tests are located in `src/tests/application-workflow/domain-selection/`. These tests ensure that each domain selection page renders correctly, displays the appropriate options, and integrates properly with the overall application workflow.

## What is tested here?

- **Page Rendering:**  
  Each domain selection page (e.g., Computer Science, Mathematics, Physics, Statistics) displays the correct headings and options.
- **Option Selection:**  
  Ensures that users can select their preferred domains and that selections are captured correctly.
- **Navigation:**  
  Verifies that users can proceed to the next step only after making a valid selection.
- **Edge Cases:**  
  Handles cases where no selection is made or invalid data is present.

## Test Files

- `ComputerScienceDomainSelectionPage.test.tsx` — Tests the Computer Science domain selection page.
- `MathDomainSelectionPage.test.tsx` — Tests the Mathematics domain selection page.
- `PhysicsDomainSelectionPage.test.tsx` — Tests the Physics domain selection page.
- `StatisticsDomainSelectionPage.test.tsx` — Tests the Statistics domain selection page.
- `DomainPreferencesSection.test.tsx` — (If present) Tests the domain preferences section logic and UI.
- `ApplicationTypeSection.test.tsx` — (If present) Tests the application type selection logic and UI.
- `ApplicationPreferencesForm.test.tsx` — (If present) Tests the domain preferences form as a whole.

## Typical Test Structure

Each domain selection test usually:
- Renders the domain selection page or section using a test renderer.
- Mocks any required navigation or context providers.
- Asserts that the correct headings and options are displayed.
- Simulates user selection of domains and form submission.
- Checks that valid selections allow navigation to the next step and that invalid or missing selections are handled appropriately.

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/application-workflow/domain-selection
```
or, for interactive mode:
```sh
npx vitest
```

---
