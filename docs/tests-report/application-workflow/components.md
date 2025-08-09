# Application Workflow Component Tests Overview

This document describes the **UI and workflow tests** for shared components in the TA Application workflow, specifically the `ApplicationTimeline` and `StepHeader` components. The relevant tests are located in `src/tests/application-workflow/`. These tests ensure that the workflow navigation and progress indicators render correctly and behave as expected throughout the application process.

## What is tested here?

- **Component Rendering:**  
  The `ApplicationTimeline` and `StepHeader` components render with the correct headings, steps, and progress indicators.
- **Step Highlighting:**  
  Ensures that the current step is visually indicated and that completed steps are marked appropriately.
- **Navigation Display:**  
  Verifies that the workflow navigation reflects the user's progress through the application steps.
- **Edge Cases:**  
  Handles cases where the current step is the first, last, or an invalid step.

## Test Files

- `ApplicationTimeline.test.tsx` — Tests the rendering and step highlighting of the application workflow timeline component.
- `StepHeader.test.tsx` — Tests the rendering and content of the step header component.

## Typical Test Structure

Each workflow component test usually:
- Renders the component with various props or context to simulate different steps in the workflow.
- Asserts that the correct step is highlighted and that the component displays the appropriate headings or labels.
- Checks for the presence of navigation elements, progress indicators, or step labels.
- Tests edge cases such as the first or last step in the workflow.

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/application-workflow/ApplicationTimeline.test.tsx
npx vitest run tests/application-workflow/StepHeader.test.tsx
```
or, for interactive mode:
```sh
npx vitest
```

---
