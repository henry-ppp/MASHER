// components/ta-application-workflow/ConfirmationForm.test.tsx
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import ConfirmationForm from "../../../components/ta-application-workflow/confirmation-form/ConfirmationForm";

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
    // Check for the navigation buttons
    expect(screen.getByText("Edit Basic Information")).toBeInTheDocument();
    expect(screen.getByText("Edit Academic Profile")).toBeInTheDocument();
    expect(screen.getByText("Edit Domain & Term Preferences")).toBeInTheDocument();
    expect(screen.getByText("Edit Previous Experience")).toBeInTheDocument();
    expect(screen.getByText("Edit Weekly Availability")).toBeInTheDocument();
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
    const form = screen.getByText("Submit Application").closest("form");
    expect(form).toBeInTheDocument();
  });

  it("renders navigation components in a grid layout", () => {
    render(<ConfirmationForm />);
    // Find the div that contains the navigation buttons (the grid container)
    const navigationButtons = screen.getAllByRole("button");
    const gridContainer = navigationButtons[0].closest("div");
    expect(gridContainer).toHaveClass("grid", "grid-cols-1", "md:grid-cols-2");
  });

  it("calls onNavigate when navigation buttons are clicked", async () => {
    const user = userEvent.setup();
    const mockOnNavigate = vi.fn();
    render(<ConfirmationForm onNavigate={mockOnNavigate} />);
    
    const basicInfoButton = screen.getByRole("button", { name: /edit basic information/i });
    await user.click(basicInfoButton);
    expect(mockOnNavigate).toHaveBeenCalledWith("/ta-application/basic-info");
  });
});
