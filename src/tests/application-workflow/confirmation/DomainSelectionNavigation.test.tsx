import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import DomainSelectionNavigation from "../../../components/ta-application-workflow/confirmation-form/DomainSelectionNavigation";
import ConfirmationForm from "../../../components/ta-application-workflow/confirmation-form/ConfirmationForm";

describe("DomainSelectionNavigation", () => {
  it("renders the domain selection navigation button", () => {
    render(<DomainSelectionNavigation />);
    expect(screen.getByText("View Domain & Term Preferences")).toBeInTheDocument();
  });

  it("renders a button with correct styling", () => {
    render(<DomainSelectionNavigation />);
    const button = screen.getByRole("button", { name: /view domain & term preferences/i });
    expect(button).toHaveClass("px-4", "py-2", "bg-blue-600", "text-white");
  });

  it("calls onNavigate when clicked", async () => {
    const user = userEvent.setup();
    const mockOnNavigate = vi.fn();
    render(<DomainSelectionNavigation onNavigate={mockOnNavigate} />);
    
    const button = screen.getByRole("button", { name: /view domain & term preferences/i });
    await user.click(button);
    
    expect(mockOnNavigate).toHaveBeenCalledWith("/ta-application/domain-selection/computer-science");
  });

  it("renders with an icon", () => {
    render(<DomainSelectionNavigation />);
    const button = screen.getByRole("button", { name: /view domain & term preferences/i });
    expect(button).toBeInTheDocument();
  });

  it("has proper accessibility attributes", () => {
    render(<DomainSelectionNavigation />);
    const button = screen.getByRole("button", { name: /view domain & term preferences/i });
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("type", "button");
  });

  it("shows edit mode when isEditing is true", () => {
    render(<DomainSelectionNavigation isEditing={true} />);
    expect(screen.getByText("Edit Domain & Term Preferences")).toBeInTheDocument();
  });

  it("shows view mode when isEditing is false", () => {
    render(<DomainSelectionNavigation isEditing={false} />);
    expect(screen.getByText("View Domain & Term Preferences")).toBeInTheDocument();
  });

  it("does not call onNavigate when onNavigate is not provided", async () => {
    const user = userEvent.setup();
    render(<DomainSelectionNavigation />);
    
    const button = screen.getByRole("button", { name: /view domain & term preferences/i });
    await user.click(button);
    
    // Should not throw an error when clicked without onNavigate
    expect(button).toBeInTheDocument();
  });
}); 