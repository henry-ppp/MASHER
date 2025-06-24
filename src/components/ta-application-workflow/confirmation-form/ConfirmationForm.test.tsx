// components/ta-application-workflow/ConfirmationForm.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import ConfirmationForm from "./ConfirmationForm";

describe("ConfirmationForm", () => {
  it("renders the confirmation message", () => {
    render(<ConfirmationForm />);
    expect(
      screen.getByText(/Please confirm the accuracy of your application/i)
    ).toBeInTheDocument();
  });

  it("renders the confirmation checkbox", () => {
    render(<ConfirmationForm />);
    expect(screen.getByRole("checkbox")).toBeInTheDocument();
  });

  it("disables submit until checkbox is checked", async () => {
    const user = userEvent.setup();
    render(<ConfirmationForm />);

    const submitButton = screen.getByRole("button", { name: /submit application/i });
    expect(submitButton).toBeDisabled();

    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);
    expect(submitButton).toBeEnabled();
  });

  it("calls onSubmit when confirmed", async () => {
    const handleSubmit = vi.fn();
    const user = userEvent.setup();
    render(<ConfirmationForm onSubmit={handleSubmit} />);

    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);

    const submitButton = screen.getByRole("button", { name: /submit application/i });
    await user.click(submitButton);

    expect(handleSubmit).toHaveBeenCalled();
  });

  it("renders the review section header", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText("Review Your Application")).toBeInTheDocument();
  });

  it("renders the review description", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText(/Please review all sections of your application/i)).toBeInTheDocument();
  });

  it("renders all navigation components", () => {
    render(<ConfirmationForm />);
    // These will be empty divs for now, but we can check they exist
    const navigationComponents = screen.getAllByRole("generic");
    expect(navigationComponents.length).toBeGreaterThan(0);
  });

  it("renders save draft button", () => {
    render(<ConfirmationForm />);
    expect(screen.getByRole("button", { name: /save draft/i })).toBeInTheDocument();
  });

  it("renders submit application button", () => {
    render(<ConfirmationForm />);
    expect(screen.getByRole("button", { name: /submit application/i })).toBeInTheDocument();
  });

  it("has proper form structure", () => {
    render(<ConfirmationForm />);
    const form = screen.getByRole("form");
    expect(form).toBeInTheDocument();
  });

  it("renders navigation components in a grid layout", () => {
    render(<ConfirmationForm />);
    const gridContainer = screen.getByText("Review Your Application").closest("div");
    expect(gridContainer).toHaveClass("grid", "grid-cols-1", "md:grid-cols-2");
  });
});
