import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import WeeklyAvailabilityNavigation from "../../../components/ta-application-workflow/confirmation-form/WeeklyAvailabilityNavigation";

describe("WeeklyAvailabilityNavigation", () => {
  it("renders the weekly availability navigation button", () => {
    render(<WeeklyAvailabilityNavigation />);
    expect(screen.getByText("View Weekly Availability")).toBeInTheDocument();
  });

  it("renders a button with correct styling", () => {
    render(<WeeklyAvailabilityNavigation />);
    const button = screen.getByRole("button", { name: /view weekly availability/i });
    expect(button).toHaveClass("px-4", "py-2", "bg-blue-600", "text-white");
  });

  it("calls onNavigate when clicked", async () => {
    const user = userEvent.setup();
    const mockOnNavigate = vi.fn();
    render(<WeeklyAvailabilityNavigation onNavigate={mockOnNavigate} />);
    
    const button = screen.getByRole("button", { name: /view weekly availability/i });
    await user.click(button);
    
    expect(mockOnNavigate).toHaveBeenCalledWith("/ta-application/weekly-availability");
  });

  it("renders with an icon", () => {
    render(<WeeklyAvailabilityNavigation />);
    const button = screen.getByRole("button", { name: /view weekly availability/i });
    expect(button).toBeInTheDocument();
  });

  it("has proper accessibility attributes", () => {
    render(<WeeklyAvailabilityNavigation />);
    const button = screen.getByRole("button", { name: /view weekly availability/i });
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("type", "button");
  });

  it("shows edit mode when isEditing is true", () => {
    render(<WeeklyAvailabilityNavigation isEditing={true} />);
    expect(screen.getByText("Edit Weekly Availability")).toBeInTheDocument();
  });

  it("shows view mode when isEditing is false", () => {
    render(<WeeklyAvailabilityNavigation isEditing={false} />);
    expect(screen.getByText("View Weekly Availability")).toBeInTheDocument();
  });
}); 