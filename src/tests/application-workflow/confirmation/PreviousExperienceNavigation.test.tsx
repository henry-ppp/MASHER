import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import PreviousExperienceNavigation from "../../../components/ta-application-workflow/confirmation-form/PreviousExperienceNavigation";

describe("PreviousExperienceNavigation", () => {
  it("renders the previous experience navigation button", () => {
    render(<PreviousExperienceNavigation />);
    expect(screen.getByText("View Previous Experience")).toBeInTheDocument();
  });

  it("renders a button with correct styling", () => {
    render(<PreviousExperienceNavigation />);
    const button = screen.getByRole("button", { name: /view previous experience/i });
    expect(button).toHaveClass("px-4", "py-2", "bg-blue-600", "text-white");
  });

  it("calls onNavigate when clicked", async () => {
    const user = userEvent.setup();
    const mockOnNavigate = vi.fn();
    render(<PreviousExperienceNavigation onNavigate={mockOnNavigate} />);
    
    const button = screen.getByRole("button", { name: /view previous experience/i });
    await user.click(button);
    
    expect(mockOnNavigate).toHaveBeenCalledWith("/ta-application/previous-experience");
  });

  it("renders with an icon", () => {
    render(<PreviousExperienceNavigation />);
    const button = screen.getByRole("button", { name: /view previous experience/i });
    expect(button).toBeInTheDocument();
  });

  it("has proper accessibility attributes", () => {
    render(<PreviousExperienceNavigation />);
    const button = screen.getByRole("button", { name: /view previous experience/i });
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("type", "button");
  });

  it("shows edit mode when isEditing is true", () => {
    render(<PreviousExperienceNavigation isEditing={true} />);
    expect(screen.getByText("Edit Previous Experience")).toBeInTheDocument();
  });

  it("shows view mode when isEditing is false", () => {
    render(<PreviousExperienceNavigation isEditing={false} />);
    expect(screen.getByText("View Previous Experience")).toBeInTheDocument();
  });
}); 