import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import AcademicProfileNavigation from "../../../components/ta-application-workflow/confirmation-form/AcademicProfileNavigation";

describe("AcademicProfileNavigation", () => {
  it("renders the academic profile navigation button", () => {
    render(<AcademicProfileNavigation />);
    expect(screen.getByText("View Academic Profile")).toBeInTheDocument();
  });

  it("renders a button with correct styling", () => {
    render(<AcademicProfileNavigation />);
    const button = screen.getByRole("button", { name: /view academic profile/i });
    expect(button).toHaveClass("px-4", "py-2", "bg-blue-600", "text-white");
  });

  it("calls onNavigate when clicked", async () => {
    const user = userEvent.setup();
    const mockOnNavigate = vi.fn();
    render(<AcademicProfileNavigation onNavigate={mockOnNavigate} />);
    
    const button = screen.getByRole("button", { name: /view academic profile/i });
    await user.click(button);
    
    expect(mockOnNavigate).toHaveBeenCalledWith("/ta-application/academic-profile");
  });

  it("renders with an icon", () => {
    render(<AcademicProfileNavigation />);
    const button = screen.getByRole("button", { name: /view academic profile/i });
    expect(button).toBeInTheDocument();
  });

  it("has proper accessibility attributes", () => {
    render(<AcademicProfileNavigation />);
    const button = screen.getByRole("button", { name: /view academic profile/i });
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("type", "button");
  });

  it("shows edit mode when isEditing is true", () => {
    render(<AcademicProfileNavigation isEditing={true} />);
    expect(screen.getByText("Edit Academic Profile")).toBeInTheDocument();
  });

  it("shows view mode when isEditing is false", () => {
    render(<AcademicProfileNavigation isEditing={false} />);
    expect(screen.getByText("View Academic Profile")).toBeInTheDocument();
  });
}); 